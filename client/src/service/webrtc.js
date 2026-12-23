
const ICE_SERVERS = {
  iceServers: [
    {
      urls: "stun:stun.l.google.com:19302"
    },
    {
      urls: "stun:stun1.l.google.com:19302"
    }
  ]
};

// =====================================
// GET MICROPHONE / CAMERA
// =====================================

export const getLocalMedia = async (callType) => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: callType === "video"
    });

    return stream;
  } catch (error) {
    console.error("Media access error:", error);

    if (error.name === "NotAllowedError") {
      throw new Error(
        "Please allow microphone and camera permissions."
      );
    }

    if (error.name === "NotFoundError") {
      throw new Error(
        "Microphone or camera was not found."
      );
    }

    throw new Error("Unable to access microphone or camera.");
  }
};

// =====================================
// CREATE WEBRTC CONNECTION
// =====================================

export const createCallPeerConnection = ({
  socket,
  callId,
  onRemoteStream,
  onConnectionStateChange
}) => {
  const peerConnection = new RTCPeerConnection(
    ICE_SERVERS
  );

  let remoteStream = new MediaStream();
  let pendingCandidates = [];

  // =====================================
  // RECEIVE REMOTE MEDIA
  // =====================================

  peerConnection.ontrack = (event) => {
    const incomingStream = event.streams[0];

    if (incomingStream) {
      onRemoteStream?.(incomingStream);
      return;
    }

    // Fallback when the browser does not provide streams.
    const track = event.track;

    const existingTrack = remoteStream
      .getTracks()
      .find((item) => item.id === track.id);

    if (!existingTrack) {
      remoteStream.addTrack(track);
    }

    onRemoteStream?.(remoteStream);
  };

  // =====================================
  // SEND ICE CANDIDATES
  // =====================================

  peerConnection.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit("call:ice-candidate", {
        callId,
        candidate: event.candidate.toJSON()
      });
    }
  };

  // =====================================
  // CONNECTION STATUS
  // =====================================

  peerConnection.onconnectionstatechange = () => {
    onConnectionStateChange?.(
      peerConnection.connectionState
    );
  };

  // =====================================
  // ADD LOCAL MEDIA TRACKS
  // =====================================

  const addLocalStream = (stream) => {
    stream.getTracks().forEach((track) => {
      peerConnection.addTrack(track, stream);
    });
  };

  // =====================================
  // CREATE OFFER
  // =====================================

  const createOffer = async () => {
    const offer = await peerConnection.createOffer();

    await peerConnection.setLocalDescription(offer);

    socket.emit("call:offer", {
      callId,
      offer: peerConnection.localDescription
    });
  };

  // =====================================
  // HANDLE INCOMING OFFER
  // =====================================

  const handleOffer = async (offer) => {
    await peerConnection.setRemoteDescription(
      new RTCSessionDescription(offer)
    );

    // Process candidates received before the offer.
    for (const candidate of pendingCandidates) {
      await peerConnection.addIceCandidate(
        new RTCIceCandidate(candidate)
      );
    }

    pendingCandidates = [];

    const answer = await peerConnection.createAnswer();

    await peerConnection.setLocalDescription(answer);

    socket.emit("call:answer", {
      callId,
      answer: peerConnection.localDescription
    });
  };

  // =====================================
  // HANDLE INCOMING ANSWER
  // =====================================

  const handleAnswer = async (answer) => {
    await peerConnection.setRemoteDescription(
      new RTCSessionDescription(answer)
    );

    // Process candidates received before the answer.
    for (const candidate of pendingCandidates) {
      await peerConnection.addIceCandidate(
        new RTCIceCandidate(candidate)
      );
    }

    pendingCandidates = [];
  };

  // =====================================
  // HANDLE ICE CANDIDATE
  // =====================================

  const addIceCandidate = async (candidate) => {
    try {
      if (!peerConnection.remoteDescription) {
        pendingCandidates.push(candidate);
        return;
      }

      await peerConnection.addIceCandidate(
        new RTCIceCandidate(candidate)
      );
    } catch (error) {
      console.error("ICE candidate error:", error);
    }
  };

  // =====================================
  // CLOSE CONNECTION
  // =====================================

  const close = () => {
    peerConnection.ontrack = null;
    peerConnection.onicecandidate = null;
    peerConnection.onconnectionstatechange = null;

    if (peerConnection.signalingState !== "closed") {
      peerConnection.close();
    }

    remoteStream.getTracks().forEach((track) => {
      track.stop();
    });

    pendingCandidates = [];
  };

  return {
    peerConnection,
    addLocalStream,
    createOffer,
    handleOffer,
    handleAnswer,
    addIceCandidate,
    close
  };
};
