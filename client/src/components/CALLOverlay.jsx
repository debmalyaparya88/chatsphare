
import { useEffect, useRef, useState } from "react";

export default function CallOverlay({
  call,
  localStream,
  remoteStream,
  callStatus,
  isMuted,
  isCameraOff,
  onAccept,
  onReject,
  onEnd,
  onToggleMute,
  onToggleCamera
}) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);

  const [duration, setDuration] = useState(0);
  const callStartedAtRef = useRef(null);

  // Reset duration whenever a new call starts.
  useEffect(() => {
    callStartedAtRef.current = null;
    setDuration(0);
  }, [call?.callId]);

  // Start the timer when the connection is established.
  useEffect(() => {
    if (!call || callStatus !== "Connected") return;

    if (!callStartedAtRef.current) {
      callStartedAtRef.current = Date.now();
    }

    const updateDuration = () => {
      const elapsed = Math.floor(
        (Date.now() - callStartedAtRef.current) / 1000
      );

      setDuration(elapsed);
    };

    updateDuration();

    const timer = setInterval(updateDuration, 1000);

    return () => clearInterval(timer);
  }, [call?.callId, callStatus]);

  // Format call duration as MM:SS or HH:MM:SS.
  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(
        minutes
      ).padStart(2, "0")}:${String(remainingSeconds).padStart(
        2,
        "0"
      )}`;
    }

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  // Attach local video stream.
  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream || null;
    }
  }, [localStream]);

  // Attach remote audio/video stream.
  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream || null;
    }

    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = remoteStream || null;
    }
  }, [remoteStream]);

  if (!call) return null;

  const person = call.otherUser || call.caller || {};

  const name =
    person.name ||
    person.username ||
    "ChatSphere User";

  const avatar =
    person.profilePicture ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      name
    )}&background=1e293b&color=fff`;

  const isIncoming = call.direction === "incoming";
  const isVideo = call.callType === "video";
  const isActive = call.direction === "active";

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">

      {/* Remote video */}
      {isVideo && isActive && remoteStream && (
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Remote audio */}
      {!isVideo && (
        <audio
          ref={remoteAudioRef}
          autoPlay
        />
      )}

      {/* User information */}
      {(!isVideo || !isActive || !remoteStream) && (
        <div className="flex flex-col items-center text-center">
          <img
            src={avatar}
            alt={name}
            className="w-28 h-28 rounded-full object-cover border-4 border-white/20 shadow-2xl"
          />

          <h2 className="text-2xl font-bold mt-5">
            {name}
          </h2>

          <p className="text-gray-300 mt-2">
            {isIncoming
              ? `Incoming ${call.callType} call`
              : callStatus || "Calling..."}
          </p>

          {isVideo && isActive && !remoteStream && (
            <p className="text-gray-400 text-sm mt-3">
              Waiting for video...
            </p>
          )}
        </div>
      )}

      {/* Local camera preview */}
      {isVideo && isActive && localStream && (
        <div className="absolute top-5 right-5 w-32 sm:w-44 aspect-[3/4] rounded-xl overflow-hidden border-2 border-white/30 shadow-xl bg-slate-800">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />

          {isCameraOff && (
            <div className="absolute inset-0 bg-slate-900 flex items-center justify-center text-sm text-gray-300">
              Camera off
            </div>
          )}

          <p className="absolute bottom-2 left-2 text-xs bg-black/60 px-2 py-1 rounded">
            You
          </p>
        </div>
      )}

      {/* Call duration and status */}
      {isActive && (
        <div className="absolute top-6 left-6 text-sm text-white bg-black/40 px-3 py-2 rounded-lg">
          {callStatus === "Connected"
            ? `● ${formatDuration(duration)}`
            : callStatus || "Connecting..."}
        </div>
      )}

      {/* Call controls */}
      <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-5">

        {/* Incoming call controls */}
        {isIncoming && (
          <>
            <button
              type="button"
              onClick={onReject}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white text-2xl transition"
              title="Decline call"
            >
              ✕
            </button>

            <button
              type="button"
              onClick={onAccept}
              className="w-16 h-16 rounded-full bg-green-600 hover:bg-green-700 text-white text-2xl transition"
              title="Accept call"
            >
              📞
            </button>
          </>
        )}

        {/* Outgoing and active call controls */}
        {!isIncoming && (
          <>
            {isActive && (
              <>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`w-14 h-14 rounded-full text-white text-xl transition ${
                    isMuted
                      ? "bg-yellow-600"
                      : "bg-white/15 hover:bg-white/25"
                  }`}
                  title={isMuted ? "Unmute microphone" : "Mute microphone"}
                >
                  {isMuted ? "🔇" : "🎙️"}
                </button>

                {isVideo && (
                  <button
                    type="button"
                    onClick={onToggleCamera}
                    className={`w-14 h-14 rounded-full text-white text-xl transition ${
                      isCameraOff
                        ? "bg-yellow-600"
                        : "bg-white/15 hover:bg-white/25"
                    }`}
                    title={isCameraOff ? "Turn camera on" : "Turn camera off"}
                  >
                    {isCameraOff ? "📷" : "🎥"}
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={onEnd}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white text-2xl transition"
              title="End call"
            >
              ☎
            </button>
          </>
        )}
      </div>
    </div>
  );
}
