import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import API from "../service/api";
import LogoutButton from "../components/LogoutButton";
import CallOverlay from "../components/CALLOverlay";

import {
  getLocalMedia,
  createCallPeerConnection
} from "../service/webrtc";

import messagingSocket, {
  connectMessagingSocket
} from "../service/socket";

import {
  MessageCircle,
  Search,
  Paperclip,
  Send,
  Phone,
  Video,
  MoreHorizontal,
  Reply,
  Pencil,
  Trash2,
  X,
  Check,
  CheckCheck,
  FileText,
  Image as ImageIcon,
  Film,
  Music,
  ArrowLeft,
  Users,
  Compass,
  MessageSquare,
  LoaderCircle,
  Plus,
  ShieldCheck,
  ArrowUpRight
} from "lucide-react";

/* =====================================
   CONFIGURATION
===================================== */

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_FILES = 5;

const ACCEPTED_FILES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/webm",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "text/csv"
];

/* =====================================
   CHATSPHERE COLOR IDENTITY
   Sage Green + Warm Ivory + Lavender
===================================== */

const COLORS = {
  // Main backgrounds
  page: "#EDEFE8",
  sidebar: "#E2E8DF",
  surface: "#F5F6F1",

  // Cards
  card: "#FFFFFF",
  cardAlt: "#EDF1EB",
  border: "#D1DACE",

  // Lavender
  accent: "#A99BC5",
  accentDark: "#75628F",
  accentSoft: "#EAE3F2",

  // Sage green
  teal: "#477D68",
  tealSoft: "#DCEBE2",

  // Message bubbles
  mine: "#D5E9DC",
  mineBorder: "#B8D6C3",

  theirs: "#FFFFFF",
  theirsBorder: "#D9E0D8",

  // Text
  text: "#26352D",
  muted: "#69766D",
  dark: "#24372D",

  // Status
  danger: "#B94F4B",
  dangerSoft: "#F8E6E3",

  online: "#3E9866",
  offline: "#A5ADA5"
};

/* =====================================
   HELPERS
===================================== */

const getStoredUser = () => {
  try {
    return JSON.parse(
      sessionStorage.getItem("user") ||
      localStorage.getItem("user") ||
      "{}"
    );
  } catch {
    return {};
  }
};

const getId = (value) => {
  if (!value) return "";

  if (typeof value === "object") {
    return (value._id || value.id || "").toString();
  }

  return value.toString();
};

const formatTime = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
};

const formatLastSeen = (lastSeen) => {
  if (!lastSeen) return "Offline";

  const date = new Date(lastSeen);

  if (Number.isNaN(date.getTime())) return "Offline";

  return `Last seen ${date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short"
  })}`;
};

const formatFileSize = (bytes) => {
  if (!bytes) return "0 KB";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getAvatarFallback = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(
    name || "User"
  )}&background=DCEBE2&color=24372D&bold=true`;

/* =====================================
   AVATAR
===================================== */

function Avatar({
  src,
  name,
  size = "w-12 h-12",
  online = null
}) {
  const fallback = getAvatarFallback(name);

  return (
    <div className="relative shrink-0">
      <img
        src={src || fallback}
        alt={name || "User"}
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = fallback;
        }}
        className={`${size} rounded-full object-cover border`}
        style={{ borderColor: COLORS.border }}
      />

      {online !== null && (
        <span
          className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2"
          style={{
            background: online ? COLORS.online : COLORS.offline,
            borderColor: COLORS.card
          }}
        />
      )}
    </div>
  );
}

/* =====================================
   MAIN COMPONENT
===================================== */

function Messages() {
  const location = useLocation();
  const navigate = useNavigate();

  const initialConversation = location.state?.conversation;

  const currentUser = getStoredUser();
  const currentUserId = getId(currentUser);

  const token =
    sessionStorage.getItem("token") ||
    localStorage.getItem("token");

  /* =====================================
     STATE
  ===================================== */

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] =
    useState(null);

  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [onlineUsers, setOnlineUsers] = useState({});
  const [typingUsers, setTypingUsers] = useState([]);

  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  /* =====================================
     CALL STATE
  ===================================== */

  const [call, setCall] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [callStatus, setCallStatus] = useState("");
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  /* =====================================
     REFS
  ===================================== */

  const selectedConversationRef = useRef(null);
  const messageRequestRef = useRef(0);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const callRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const conversationsRef = useRef([]);
  const callStartedAtRef = useRef(null);

  useEffect(() => {
    selectedConversationRef.current = selectedConversation;
  }, [selectedConversation]);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  /* =====================================
     AUTHENTICATION
  ===================================== */

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    API.defaults.headers.common.Authorization = `Bearer ${token}`;
  }, [token, navigate]);

  /* =====================================
     CONVERSATION HELPERS
  ===================================== */

  const getOtherParticipant = (conversation) => {
    return conversation?.participants?.find(
      (participant) => getId(participant) !== currentUserId
    );
  };

  const getConversationName = (conversation) => {
    if (conversation?.isGroup) {
      return conversation.groupName || "Group Chat";
    }

    const participant = getOtherParticipant(conversation);

    return (
      participant?.name ||
      participant?.username ||
      "Unknown User"
    );
  };

  const getConversationImage = (conversation) => {
    if (conversation?.isGroup) {
      return conversation.groupAvatar || null;
    }

    return getOtherParticipant(conversation)?.profilePicture || null;
  };

  const getUserStatus = (conversation) => {
    const participant = getOtherParticipant(conversation);
    const participantId = getId(participant);

    return onlineUsers[participantId] || {
      isOnline: participant?.isOnline || false,
      lastSeen: participant?.lastSeen || null
    };
  };

  const getLastMessage = (conversation) => {
    const lastMessage = conversation?.lastMessage;

    if (!lastMessage) return "Start a conversation";

    if (lastMessage.isDeletedForEveryone) {
      return "This message was deleted";
    }

    if (lastMessage.text) return lastMessage.text;

    if (lastMessage.attachments?.length) {
      return "Attachment";
    }

    return "Message";
  };

  const getReplyText = (message) => {
    if (!message) return "";

    if (message.isDeletedForEveryone) {
      return "This message was deleted";
    }

    return (
      message.text ||
      message.attachments?.[0]?.fileName ||
      "Attachment"
    );
  };

  const showError = (message) => {
    setError(message || "Something went wrong.");
  };

  /* =====================================
     FILE HELPERS
  ===================================== */

  const getFileCategory = (mimeType) => {
    if (mimeType.startsWith("image/")) return "image";
    if (mimeType.startsWith("video/")) return "video";
    if (mimeType.startsWith("audio/")) return "audio";

    return "document";
  };

  const handleFileSelection = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    if (files.length > MAX_FILES) {
      showError(`Maximum ${MAX_FILES} files can be uploaded.`);
      event.target.value = "";
      return;
    }

    for (const file of files) {
      if (!ACCEPTED_FILES.includes(file.type)) {
        showError(`${file.name} has an unsupported format.`);
        event.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        showError(`${file.name} exceeds the 25 MB limit.`);
        event.target.value = "";
        return;
      }

      if (file.size === 0) {
        showError(`${file.name} is empty.`);
        event.target.value = "";
        return;
      }
    }

    const categories = [
      ...new Set(files.map((file) => getFileCategory(file.type)))
    ];

    if (categories.length !== 1) {
      showError("Select files of the same type together.");
      event.target.value = "";
      return;
    }

    setSelectedFiles((previous) =>
      [...previous, ...files].slice(0, MAX_FILES)
    );

    setError("");
    event.target.value = "";
  };

  const removeSelectedFile = (index) => {
    setSelectedFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const clearSelectedFiles = () => {
    setSelectedFiles([]);
    setUploadProgress(0);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadSelectedFiles = async () => {
    if (!selectedFiles.length) return [];

    const formData = new FormData();

    selectedFiles.forEach((file) => {
      formData.append("files", file);
    });

    setUploading(true);
    setUploadProgress(0);

    try {
      const response = await API.post("/uploads", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        },
        onUploadProgress: (event) => {
          if (!event.total) return;

          setUploadProgress(
            Math.round((event.loaded * 100) / event.total)
          );
        }
      });

      if (!response.data?.attachments?.length) {
        throw new Error("Upload did not return any attachments.");
      }

      return response.data.attachments;
    } catch (error) {
      console.error("Upload failed:", error);

      throw new Error(
        error.response?.data?.message ||
        error.message ||
        "File upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  /* =====================================
     ATTACHMENT RENDERING
  ===================================== */

  const renderAttachments = (attachments = [], isMine = false) => {
    return attachments.map((attachment, index) => {
      const mimeType = attachment.mimeType || "";
      const fileName = attachment.fileName || "Attachment";
      const key = `${attachment.url}-${index}`;

      if (mimeType.startsWith("image/")) {
        return (
          <a
            key={key}
            href={attachment.url}
            target="_blank"
            rel="noreferrer"
            className="block mt-3"
          >
            <img
              src={attachment.url}
              alt={fileName}
              loading="lazy"
              className="max-h-80 max-w-full rounded-2xl object-contain"
            />

            <p className="text-xs opacity-70 mt-2 break-all">
              {fileName}
            </p>
          </a>
        );
      }

      if (mimeType.startsWith("video/")) {
        return (
          <div key={key} className="mt-3">
            <video
              src={attachment.url}
              controls
              preload="metadata"
              className="max-h-80 max-w-full rounded-2xl"
            />

            <p className="text-xs opacity-70 mt-2 break-all">
              {fileName}
            </p>
          </div>
        );
      }

      if (mimeType.startsWith("audio/")) {
        return (
          <div
            key={key}
            className="mt-3 p-3 rounded-xl"
            style={{
              background: isMine
                ? COLORS.mineBorder
                : COLORS.cardAlt
            }}
          >
            <div className="flex items-center gap-2 mb-2 text-sm">
              <Music size={16} />
              <span className="truncate">{fileName}</span>
            </div>

            <audio
              src={attachment.url}
              controls
              preload="metadata"
              className="max-w-full w-full"
            />
          </div>
        );
      }

      return (
        <a
          key={key}
          href={attachment.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 mt-3 p-3 rounded-xl"
          style={{
            background: isMine
              ? COLORS.mineBorder
              : COLORS.cardAlt
          }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: COLORS.card }}
          >
            <FileText size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium break-all">
              {fileName}
            </p>

            <p
              className="text-xs mt-1"
              style={{ color: COLORS.muted }}
            >
              {formatFileSize(attachment.size)} · Open document
            </p>
          </div>
        </a>
      );
    });
  };

  /* =====================================
     TYPING INDICATOR
  ===================================== */

  const stopTyping = (conversationId) => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (isTypingRef.current && conversationId) {
      messagingSocket.emit("typing_stop", {
        conversationId
      });
    }

    isTypingRef.current = false;
  };

  const handleMessageChange = (event) => {
    const value = event.target.value;

    setMessageText(value);

    const conversationId =
      selectedConversationRef.current?._id;

    if (!conversationId || !messagingSocket.connected) return;

    if (!value.trim()) {
      stopTyping(conversationId);
      return;
    }

    if (!isTypingRef.current) {
      isTypingRef.current = true;

      messagingSocket.emit("typing_start", {
        conversationId
      });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping(conversationId);
    }, 1200);
  };

  /* =====================================
     DELIVERY AND READ RECEIPTS
  ===================================== */

  const markMessageDelivered = (messageId) => {
    if (!messageId || !messagingSocket.connected) return;

    messagingSocket.emit("message_delivered", {
      messageId: messageId.toString()
    });
  };

  const markConversationRead = (conversationId) => {
    if (
      !conversationId ||
      !messagingSocket.connected ||
      document.visibilityState !== "visible"
    ) {
      return;
    }

    messagingSocket.emit(
      "messages_read",
      {
        conversationId: conversationId.toString()
      },
      (result) => {
        if (result && !result.success) {
          console.error("Read receipt failed:", result.message);
        }
      }
    );
  };

  /* =====================================
     LOAD CONVERSATIONS
  ===================================== */

  const loadConversations = async () => {
    try {
      const response = await API.get("/conversations");
      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : data?.conversations || [];

      setConversations(list);

      if (initialConversation?._id) {
        const matched = list.find(
          (conversation) =>
            getId(conversation) === getId(initialConversation)
        );

        setSelectedConversation(matched || initialConversation);
      } else if (list.length > 0) {
        setSelectedConversation((previous) => {
          if (previous) {
            const existing = list.find(
              (conversation) =>
                getId(conversation) === getId(previous)
            );

            if (existing) return existing;
          }

          return list[0];
        });
      } else {
        setSelectedConversation(null);
      }
    } catch (error) {
      console.error("Conversation loading failed:", error);

      showError(
        error.response?.data?.message ||
        "Unable to load conversations."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =====================================
     LOAD MESSAGES
  ===================================== */

  const loadMessages = async (conversationId) => {
    const requestId = ++messageRequestRef.current;

    try {
      setLoadingMessages(true);
      setMessages([]);
      setError("");

      const response = await API.get(
        `/conversations/${conversationId}/messages`
      );

      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : data?.messages || [];

      if (requestId !== messageRequestRef.current) return;

      setMessages(list);

      list.forEach((message) => {
        if (getId(message.sender) !== currentUserId) {
          markMessageDelivered(message._id);
        }
      });

      markConversationRead(conversationId);
    } catch (error) {
      if (requestId === messageRequestRef.current) {
        console.error("Message loading failed:", error);

        showError(
          error.response?.data?.message ||
          "Unable to load messages."
        );
      }
    } finally {
      if (requestId === messageRequestRef.current) {
        setLoadingMessages(false);
      }
    }
  };

  /* =====================================
     CALL HELPERS
  ===================================== */

  const updateCall = (newCall) => {
    callRef.current = newCall;
    setCall(newCall);
  };

  const cleanupCall = () => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    if (localStreamRef.current) {
      localStreamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      localStreamRef.current = null;
    }

    callStartedAtRef.current = null;

    setLocalStream(null);
    setRemoteStream(null);
    setCallDuration(0);

    callRef.current = null;
    setCall(null);

    setCallStatus("");
    setIsMuted(false);
    setIsCameraOff(false);
  };

  const createPeerConnection = (callId, stream) => {
    const peer = createCallPeerConnection({
      socket: messagingSocket,
      callId,

      onRemoteStream: (incomingStream) => {
        setRemoteStream(incomingStream);
      },

      onConnectionStateChange: (state) => {
        if (state === "connected") {
          if (!callStartedAtRef.current) {
            callStartedAtRef.current = Date.now();
            setCallDuration(0);
          }

          setCallStatus("Connected");
        } else if (state === "connecting") {
          setCallStatus("Connecting...");
        } else if (state === "failed") {
          setCallStatus("Connection failed");
        } else if (state === "disconnected") {
          setCallStatus("Connection interrupted");
        } else if (state === "closed") {
          setCallStatus("");
        }
      }
    });

    peer.addLocalStream(stream);
    peerConnectionRef.current = peer;

    return peer;
  };

  const startLocalMedia = async (callType) => {
    const stream = await getLocalMedia(callType);

    localStreamRef.current = stream;
    setLocalStream(stream);

    return stream;
  };

  /* =====================================
     CALL DURATION
  ===================================== */

  useEffect(() => {
    if (
      callStatus !== "Connected" ||
      !callStartedAtRef.current
    ) {
      return;
    }

    const updateDuration = () => {
      if (!callStartedAtRef.current) return;

      setCallDuration(
        Math.floor(
          (Date.now() - callStartedAtRef.current) / 1000
        )
      );
    };

    updateDuration();

    const interval = setInterval(updateDuration, 1000);

    return () => clearInterval(interval);
  }, [callStatus]);

  /* =====================================
     START CALL
  ===================================== */

  const startCall = (callType) => {
    if (!selectedConversation) {
      showError("Select a conversation first.");
      return;
    }

    if (selectedConversation.isGroup) {
      showError("Calling is currently available for private chats only.");
      return;
    }

    if (callRef.current) {
      showError("You already have an active call.");
      return;
    }

    if (!messagingSocket.connected) {
      showError("Messaging server is disconnected.");
      return;
    }

    messagingSocket.emit(
      "call:initiate",
      {
        conversationId: selectedConversation._id,
        callType
      },
      (result) => {
        if (!result?.success) {
          showError(result?.message || "Unable to start call.");
          return;
        }

        updateCall({
          callId: result.callId,
          conversationId: selectedConversation._id,
          callType,
          direction: "outgoing",
          otherUser: getOtherParticipant(selectedConversation),
          status: "ringing"
        });

        setCallStatus("Calling...");
      }
    );
  };

  /* =====================================
     ACCEPT CALL
  ===================================== */

  const acceptCall = async () => {
    const currentCall = callRef.current;

    if (!currentCall || peerConnectionRef.current) return;

    try {
      const stream = await startLocalMedia(currentCall.callType);

      if (callRef.current?.callId !== currentCall.callId) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      createPeerConnection(currentCall.callId, stream);

      messagingSocket.emit(
        "call:accept",
        {
          callId: currentCall.callId
        },
        (result) => {
          if (!result?.success) {
            showError(result?.message || "Unable to accept call.");
            cleanupCall();
            return;
          }

          updateCall({
            ...currentCall,
            direction: "active",
            status: "connecting"
          });

          setCallStatus("Connecting...");
        }
      );
    } catch (error) {
      console.error("Accept call error:", error);

      showError(
        error.message ||
        "Unable to access microphone or camera."
      );

      messagingSocket.emit("call:reject", {
        callId: currentCall.callId
      });

      cleanupCall();
    }
  };

  /* =====================================
     REJECT / END CALL
  ===================================== */

  const rejectCall = () => {
    const currentCall = callRef.current;

    if (!currentCall) return;

    messagingSocket.emit("call:reject", {
      callId: currentCall.callId
    });

    cleanupCall();
  };

  const endCall = () => {
    const currentCall = callRef.current;

    if (!currentCall) return;

    messagingSocket.emit("call:end", {
      callId: currentCall.callId
    });

    cleanupCall();
  };

  /* =====================================
     CALL CONTROLS
  ===================================== */

  const toggleMute = () => {
    const stream = localStreamRef.current;

    if (!stream) return;

    const next = !isMuted;

    stream.getAudioTracks().forEach((track) => {
      track.enabled = !next;
    });

    setIsMuted(next);
  };

  const toggleCamera = () => {
    const stream = localStreamRef.current;

    if (!stream) return;

    const next = !isCameraOff;

    stream.getVideoTracks().forEach((track) => {
      track.enabled = !next;
    });

    setIsCameraOff(next);
  };

  /* =====================================
     CALL SOCKET EVENTS
  ===================================== */

  useEffect(() => {
    const handleIncomingCall = (data) => {
      if (!data?.callId) return;

      if (callRef.current) {
        messagingSocket.emit("call:reject", {
          callId: data.callId
        });

        return;
      }

      const matched = conversationsRef.current.find(
        (conversation) =>
          getId(conversation) === data.conversationId?.toString()
      );

      if (matched) {
        setSelectedConversation(matched);
      }

      updateCall({
        callId: data.callId,
        conversationId: data.conversationId,
        callType: data.callType,
        direction: "incoming",
        caller: data.caller,
        otherUser: data.caller,
        status: "ringing"
      });

      setCallStatus("Incoming call");
    };

    const handleCallAccepted = async (data) => {
      const currentCall = callRef.current;

      if (
        !currentCall ||
        currentCall.callId !== data?.callId ||
        currentCall.direction !== "outgoing"
      ) {
        return;
      }

      try {
        setCallStatus("Connecting...");

        updateCall({
          ...currentCall,
          direction: "active",
          status: "connecting"
        });

        const stream = await startLocalMedia(currentCall.callType);

        if (callRef.current?.callId !== currentCall.callId) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        const peer = createPeerConnection(
          currentCall.callId,
          stream
        );

        await peer.createOffer();
      } catch (error) {
        console.error("Call connection error:", error);

        showError(error.message || "Unable to start the call.");

        messagingSocket.emit("call:end", {
          callId: currentCall.callId
        });

        cleanupCall();
      }
    };

    const handleCallOffer = async (data) => {
      if (
        !data?.callId ||
        callRef.current?.callId !== data.callId ||
        !peerConnectionRef.current
      ) {
        return;
      }

      try {
        setCallStatus("Connecting...");
        await peerConnectionRef.current.handleOffer(data.offer);
      } catch (error) {
        console.error("WebRTC offer error:", error);
        showError("Unable to establish the call.");
      }
    };

    const handleCallAnswer = async (data) => {
      if (
        !data?.callId ||
        callRef.current?.callId !== data.callId ||
        !peerConnectionRef.current
      ) {
        return;
      }

      try {
        await peerConnectionRef.current.handleAnswer(data.answer);
      } catch (error) {
        console.error("WebRTC answer error:", error);
        showError("Unable to process the call answer.");
      }
    };

    const handleIceCandidate = async (data) => {
      if (
        !data?.callId ||
        callRef.current?.callId !== data.callId ||
        !peerConnectionRef.current
      ) {
        return;
      }

      try {
        await peerConnectionRef.current.addIceCandidate(data.candidate);
      } catch (error) {
        console.error("ICE candidate error:", error);
      }
    };

    const handleCallEnded = (data) => {
      if (
        !data?.callId ||
        callRef.current?.callId !== data.callId
      ) {
        return;
      }

      const currentCall = callRef.current;

      if (data.reason === "rejected") {
        showError("The other user declined your call.");
      } else if (data.reason === "disconnected") {
        showError("The other user disconnected.");
      } else if (
        data.reason === "timeout" &&
        currentCall.direction === "outgoing"
      ) {
        showError("No answer. The call was not answered.");
      } else if (data.reason === "ended") {
        showError("The other user ended the call.");
      }

      cleanupCall();
    };

    const handleMissedCall = (data) => {
      if (!data?.callId) return;
      showError(data.message || "You missed a call.");
    };

    messagingSocket.on("call:incoming", handleIncomingCall);
    messagingSocket.on("call:accepted", handleCallAccepted);
    messagingSocket.on("call:offer", handleCallOffer);
    messagingSocket.on("call:answer", handleCallAnswer);
    messagingSocket.on("call:ice-candidate", handleIceCandidate);
    messagingSocket.on("call:ended", handleCallEnded);
    messagingSocket.on("call:missed", handleMissedCall);

    return () => {
      messagingSocket.off("call:incoming", handleIncomingCall);
      messagingSocket.off("call:accepted", handleCallAccepted);
      messagingSocket.off("call:offer", handleCallOffer);
      messagingSocket.off("call:answer", handleCallAnswer);
      messagingSocket.off("call:ice-candidate", handleIceCandidate);
      messagingSocket.off("call:ended", handleCallEnded);
      messagingSocket.off("call:missed", handleMissedCall);
    };
  }, []);

  /* =====================================
     PRESENCE LISTENERS
  ===================================== */

  useEffect(() => {
    const handleUserStatus = (data) => {
      if (!data?.userId) return;

      setOnlineUsers((previous) => ({
        ...previous,
        [data.userId.toString()]: {
          isOnline: data.isOnline,
          lastSeen: data.lastSeen
        }
      }));
    };

    const handlePresenceList = (list) => {
      if (!Array.isArray(list)) return;

      setOnlineUsers((previous) => {
        const updated = { ...previous };

        list.forEach((user) => {
          if (!user?.userId) return;

          updated[user.userId.toString()] = {
            isOnline: user.isOnline,
            lastSeen: user.lastSeen
          };
        });

        return updated;
      });
    };

    messagingSocket.on("user_status", handleUserStatus);
    messagingSocket.on("presence_list", handlePresenceList);

    return () => {
      messagingSocket.off("user_status", handleUserStatus);
      messagingSocket.off("presence_list", handlePresenceList);
    };
  }, []);

  /* =====================================
     TYPING LISTENER
  ===================================== */

  useEffect(() => {
    const handleUserTyping = (data) => {
      if (!data?.conversationId || !data?.userId) return;

      const selectedId =
        selectedConversationRef.current?._id?.toString();

      if (
        data.conversationId.toString() !== selectedId ||
        data.userId.toString() === currentUserId
      ) {
        return;
      }

      const typingId = data.userId.toString();

      setTypingUsers((previous) => {
        if (data.isTyping) {
          return previous.includes(typingId)
            ? previous
            : [...previous, typingId];
        }

        return previous.filter((id) => id !== typingId);
      });
    };

    messagingSocket.on("user_typing", handleUserTyping);

    return () => {
      messagingSocket.off("user_typing", handleUserTyping);
    };
  }, [currentUserId]);

  /* =====================================
     SOCKET CONNECTION
  ===================================== */

  useEffect(() => {
    if (!token) {
      setError("Please log in first.");
      setLoading(false);
      return;
    }

    const requestPresence = () => {
      messagingSocket.emit("get_presence", (result) => {
        if (!result?.success) {
          console.error("Presence synchronization failed.");
        }
      });
    };

    const handleConnect = () => {
      requestPresence();

      const conversation = selectedConversationRef.current;

      if (conversation?._id) {
        messagingSocket.emit("join_conversation", {
          conversationId: conversation._id
        });

        markConversationRead(conversation._id);
      }

      setError("");
    };

    const handleConnectError = (socketError) => {
      console.error("Messaging connection error:", socketError.message);

      setError(
        "Messaging connection failed. Please check the server."
      );
    };

    messagingSocket.on("connect", handleConnect);
    messagingSocket.on("connect_error", handleConnectError);

    connectMessagingSocket(token);

    if (messagingSocket.connected) {
      requestPresence();
    }

    loadConversations();

    return () => {
      messagingSocket.off("connect", handleConnect);
      messagingSocket.off("connect_error", handleConnectError);
    };
  }, []);

  /* =====================================
     SELECTED CONVERSATION
  ===================================== */

  useEffect(() => {
    if (!selectedConversation?._id) {
      messageRequestRef.current += 1;
      setMessages([]);
      setTypingUsers([]);
      setLoadingMessages(false);
      return;
    }

    const conversationId = selectedConversation._id.toString();

    setTypingUsers([]);
    setReplyingTo(null);
    setEditingMessage(null);
    setMessageText("");
    setOpenMenu(null);
    clearSelectedFiles();

    if (messagingSocket.connected) {
      messagingSocket.emit("join_conversation", {
        conversationId
      });
    }

    loadMessages(conversationId);
  }, [selectedConversation?._id]);

  /* =====================================
     VISIBILITY CHANGE
  ===================================== */

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const conversationId =
          selectedConversationRef.current?._id;

        if (conversationId) {
          markConversationRead(conversationId);
        }
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  /* =====================================
     CLEANUP
  ===================================== */

  useEffect(() => {
    return () => {
      stopTyping(
        selectedConversationRef.current?._id?.toString()
      );

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      messageRequestRef.current += 1;

      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
        peerConnectionRef.current = null;
      }

      if (localStreamRef.current) {
        localStreamRef.current
          .getTracks()
          .forEach((track) => track.stop());

        localStreamRef.current = null;
      }

      callStartedAtRef.current = null;
    };
  }, []);

  /* =====================================
     INCOMING MESSAGES
  ===================================== */

  useEffect(() => {
    const handleNewMessage = (newMessage) => {
      const conversationId = getId(newMessage.conversation);

      const selectedId =
        selectedConversationRef.current?._id?.toString();

      const senderId = getId(newMessage.sender);
      const isIncoming = senderId !== currentUserId;
      const isCurrentConversation = conversationId === selectedId;

      setConversations((previous) => {
        const updated = previous.map((conversation) => {
          if (getId(conversation) !== conversationId) {
            return conversation;
          }

          return {
            ...conversation,
            lastMessage: newMessage,
            lastMessageAt: newMessage.createdAt
          };
        });

        return updated.sort(
          (a, b) =>
            new Date(b.lastMessageAt || b.updatedAt || 0) -
            new Date(a.lastMessageAt || a.updatedAt || 0)
        );
      });

      if (isCurrentConversation) {
        setMessages((previous) => {
          const exists = previous.some(
            (message) => getId(message) === getId(newMessage)
          );

          if (exists) return previous;

          return [...previous, newMessage];
        });

        if (isIncoming) {
          markMessageDelivered(newMessage._id);

          if (document.visibilityState === "visible") {
            markConversationRead(conversationId);
          }
        }
      } else if (isIncoming) {
        markMessageDelivered(newMessage._id);
      }
    };

    messagingSocket.on("new_message", handleNewMessage);

    return () => {
      messagingSocket.off("new_message", handleNewMessage);
    };
  }, [currentUserId]);

  /* =====================================
     MESSAGE UPDATED
  ===================================== */

  useEffect(() => {
    const handleMessageUpdated = (updatedMessage) => {
      setMessages((previous) =>
        previous.map((message) =>
          getId(message) === getId(updatedMessage)
            ? { ...message, ...updatedMessage }
            : message
        )
      );

      setConversations((previous) =>
        previous.map((conversation) =>
          getId(conversation.lastMessage) === getId(updatedMessage)
            ? {
                ...conversation,
                lastMessage: updatedMessage
              }
            : conversation
        )
      );
    };

    messagingSocket.on("message_updated", handleMessageUpdated);

    return () => {
      messagingSocket.off("message_updated", handleMessageUpdated);
    };
  }, []);

  /* =====================================
     MESSAGE DELETED
  ===================================== */

  useEffect(() => {
    const handleMessageDeleted = (data) => {
      if (!data?.messageId) return;

      if (data.mode === "me") {
        setMessages((previous) =>
          previous.filter(
            (message) => getId(message) !== data.messageId.toString()
          )
        );
      } else if (data.mode === "everyone") {
        setMessages((previous) =>
          previous.map((message) =>
            getId(message) === data.messageId.toString()
              ? {
                  ...message,
                  text: "",
                  attachments: [],
                  isDeletedForEveryone: true
                }
              : message
          )
        );
      }
    };

    messagingSocket.on("message_deleted", handleMessageDeleted);

    return () => {
      messagingSocket.off("message_deleted", handleMessageDeleted);
    };
  }, []);

  /* =====================================
     SELECT CONVERSATION
  ===================================== */

  const selectConversation = (conversation) => {
    stopTyping(
      selectedConversationRef.current?._id?.toString()
    );

    setTypingUsers([]);
    setSelectedConversation(conversation);
    setReplyingTo(null);
    setEditingMessage(null);
    setMessageText("");
    setOpenMenu(null);
    clearSelectedFiles();
    setError("");
  };

  /* =====================================
     REPLY
  ===================================== */

  const startReply = (message) => {
    if (message.isDeletedForEveryone) return;

    setEditingMessage(null);
    setReplyingTo(message);
    setMessageText("");
    clearSelectedFiles();
    setOpenMenu(null);
    setError("");
  };

  const cancelReply = () => {
    setReplyingTo(null);
  };

  /* =====================================
     EDIT
  ===================================== */

  const startEdit = (message) => {
    if (
      getId(message.sender) !== currentUserId ||
      message.isDeletedForEveryone ||
      message.type !== "text"
    ) {
      return;
    }

    setReplyingTo(null);
    setEditingMessage(message);
    setMessageText(message.text || "");
    clearSelectedFiles();
    setOpenMenu(null);
    setError("");
  };

  const cancelEdit = () => {
    setEditingMessage(null);
    setMessageText("");
  };

  /* =====================================
     DELETE
  ===================================== */

  const deleteMessage = (message, mode) => {
    const question =
      mode === "everyone"
        ? "Delete this message for everyone?"
        : "Delete this message only for you?";

    if (!window.confirm(question)) return;

    setOpenMenu(null);

    messagingSocket.emit(
      "delete_message",
      {
        messageId: message._id,
        mode
      },
      (result) => {
        if (!result?.success) {
          showError(result?.message || "Unable to delete message.");
        }
      }
    );
  };

  /* =====================================
     SEND MESSAGE
  ===================================== */

  const sendMessage = async (event) => {
    event.preventDefault();

    const trimmedMessage = messageText.trim();

    if (
      (!trimmedMessage && selectedFiles.length === 0) ||
      !selectedConversation ||
      sending ||
      uploading
    ) {
      return;
    }

    if (editingMessage && selectedFiles.length > 0) {
      showError("Attachments cannot be added while editing.");
      return;
    }

    if (!messagingSocket.connected) {
      showError("Messaging server is disconnected.");
      return;
    }

    stopTyping(selectedConversation._id.toString());

    setSending(true);
    setError("");

    if (editingMessage) {
      messagingSocket.emit(
        "edit_message",
        {
          messageId: editingMessage._id,
          text: trimmedMessage
        },
        (result) => {
          setSending(false);

          if (result?.success) {
            setEditingMessage(null);
            setMessageText("");
          } else {
            showError(
              result?.message || "Message could not be edited."
            );
          }
        }
      );

      return;
    }

    try {
      let attachments = [];

      if (selectedFiles.length > 0) {
        attachments = await uploadSelectedFiles();
      }

      messagingSocket.emit(
        "send_message",
        {
          conversationId: selectedConversation._id,
          text: trimmedMessage,
          replyTo: replyingTo?._id || null,
          attachments
        },
        (result) => {
          setSending(false);

          if (result?.success) {
            setMessageText("");
            setReplyingTo(null);
            clearSelectedFiles();
            setUploadProgress(0);
          } else {
            showError(
              result?.message || "Message could not be sent."
            );
          }
        }
      );
    } catch (error) {
      setSending(false);
      showError(error.message);
    }
  };

  /* =====================================
     MESSAGE STATUS
  ===================================== */

  const getMessageStatus = (message) => {
    if ((message.readBy || []).length > 0) return "read";
    if ((message.deliveredTo || []).length > 0) return "delivered";

    return "sent";
  };

  /* =====================================
     SEARCH CONVERSATIONS
  ===================================== */

  const filteredConversations = conversations.filter((conversation) =>
    getConversationName(conversation)
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  const otherParticipant = getOtherParticipant(selectedConversation);
  const otherParticipantId = getId(otherParticipant);

  const isOtherUserTyping = typingUsers.includes(otherParticipantId);
  const selectedStatus = getUserStatus(selectedConversation);

  /* =====================================
     AUTO SCROLL
  ===================================== */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loadingMessages]);

  /* =====================================
     UI
  ===================================== */

  return (
    <div
      className="min-h-screen p-2 sm:p-4 md:p-6"
      style={{
        background: COLORS.page,
        color: COLORS.text
      }}
    >
      <div
        className="max-w-[1600px] mx-auto h-[calc(100vh-16px)] sm:h-[calc(100vh-32px)] md:h-[calc(100vh-48px)] min-h-[550px] flex overflow-hidden rounded-[28px] border shadow-[0_18px_60px_rgba(36,55,45,0.12)]"
        style={{
          background: COLORS.surface,
          borderColor: COLORS.border
        }}
      >
        {/* =====================================
            SIDEBAR
        ===================================== */}

        <aside
          className={`w-full sm:w-[290px] md:w-[320px] lg:w-[350px] shrink-0 flex flex-col border-r ${
            selectedConversation ? "hidden sm:flex" : "flex"
          }`}
          style={{
            background: COLORS.sidebar,
            borderColor: COLORS.border
          }}
        >
          {/* SIDEBAR HEADER */}

          <div
            className="p-4 md:p-6 border-b"
            style={{ borderColor: COLORS.border }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center"
                  style={{ background: COLORS.dark }}
                >
                  <MessageCircle size={21} color="#F1EFE9" />
                </div>

                <div>
                  <h1 className="text-xl font-bold tracking-tight">
                    ChatSphere
                  </h1>

                  <p
                    className="text-[11px] mt-0.5"
                    style={{ color: COLORS.muted }}
                  >
                    Conversations that connect.
                  </p>
                </div>
              </div>

              <LogoutButton />
            </div>

            {/* NAVIGATION */}

            <div className="grid grid-cols-2 gap-2 mt-6">
              <Link
                to="/discover"
                className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition"
                style={{ color: COLORS.muted }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.background = COLORS.card;
                  event.currentTarget.style.color = COLORS.dark;
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.background = "transparent";
                  event.currentTarget.style.color = COLORS.muted;
                }}
              >
                <Compass size={15} />
                Discover
              </Link>

              <Link
                to="/connections"
                className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition"
                style={{ color: COLORS.muted }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.background = COLORS.card;
                  event.currentTarget.style.color = COLORS.dark;
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.background = "transparent";
                  event.currentTarget.style.color = COLORS.muted;
                }}
              >
                <Users size={15} />
                My Network
              </Link>
            </div>

            {/* SEARCH */}

            <div className="relative mt-5">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2"
                color={COLORS.muted}
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find a conversation..."
                className="w-full rounded-xl pl-11 pr-4 py-3 text-sm outline-none border transition focus:ring-2"
                style={{
                  background: COLORS.card,
                  borderColor: COLORS.border,
                  color: COLORS.text,
                  "--tw-ring-color": COLORS.accent
                }}
              />
            </div>

            <div className="flex items-center justify-between mt-5">
              <h2 className="font-bold text-sm">
                Conversations
              </h2>

              <span
                className="text-xs px-2.5 py-1 rounded-full font-semibold"
                style={{
                  background: COLORS.accentSoft,
                  color: COLORS.accentDark
                }}
              >
                {conversations.length}
              </span>
            </div>
          </div>

          {/* CONVERSATION LIST */}

          <div className="flex-1 overflow-y-auto p-3">
            {loading && (
              <div className="flex justify-center py-12">
                <LoaderCircle
                  className="animate-spin"
                  color={COLORS.accentDark}
                />
              </div>
            )}

            {!loading && filteredConversations.length === 0 && (
              <div className="text-center py-12 px-4">
                <div
                  className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4"
                  style={{ background: COLORS.accentSoft }}
                >
                  <MessageSquare
                    size={24}
                    color={COLORS.accentDark}
                  />
                </div>

                <h3 className="font-semibold text-sm">
                  {search
                    ? "No results found"
                    : "No conversations yet"}
                </h3>

                <p
                  className="text-xs mt-2 leading-relaxed"
                  style={{ color: COLORS.muted }}
                >
                  {search
                    ? "Try searching with another name."
                    : "Connect with people to start a conversation."}
                </p>

                {!search && (
                  <Link
                    to="/discover"
                    className="inline-flex items-center gap-2 mt-4 px-4 py-2.5 rounded-xl text-xs font-semibold transition hover:opacity-90"
                    style={{
                      background: COLORS.dark,
                      color: "#FFFFFF"
                    }}
                  >
                    <Plus size={14} />
                    Find people
                  </Link>
                )}
              </div>
            )}

            {!loading &&
              filteredConversations.map((conversation) => {
                const status = getUserStatus(conversation);

                const active =
                  getId(selectedConversation) === getId(conversation);

                return (
                  <button
                    key={getId(conversation)}
                    onClick={() => selectConversation(conversation)}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl text-left mb-2 transition-all duration-200 hover:translate-x-0.5"
                    style={{
                      background: active
                        ? COLORS.accentSoft
                        : "transparent",

                      border: active
                        ? `1px solid ${COLORS.accent}`
                        : "1px solid transparent"
                    }}
                    onMouseEnter={(event) => {
                      if (!active) {
                        event.currentTarget.style.background = COLORS.cardAlt;
                      }
                    }}
                    onMouseLeave={(event) => {
                      if (!active) {
                        event.currentTarget.style.background = "transparent";
                      }
                    }}
                  >
                    <Avatar
                      src={getConversationImage(conversation)}
                      name={getConversationName(conversation)}
                      online={
                        conversation.isGroup
                          ? null
                          : status.isOnline
                      }
                      size="w-12 h-12"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-sm truncate">
                          {getConversationName(conversation)}
                        </h3>

                        <span
                          className="text-[10px] shrink-0"
                          style={{ color: COLORS.muted }}
                        >
                          {formatTime(
                            conversation.lastMessageAt ||
                            conversation.updatedAt
                          )}
                        </span>
                      </div>

                      <p
                        className="text-xs truncate mt-1"
                        style={{ color: COLORS.muted }}
                      >
                        {getLastMessage(conversation)}
                      </p>

                      {!conversation.isGroup && (
                        <p
                          className="text-[10px] mt-1 font-medium"
                          style={{
                            color: status.isOnline
                              ? COLORS.online
                              : COLORS.muted
                          }}
                        >
                          {status.isOnline
                            ? "● Available"
                            : "Offline"}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
          </div>

          {/* USER PROFILE FOOTER */}

          <div
            className="p-4 border-t"
            style={{ borderColor: COLORS.border }}
          >
            <div
              className="flex items-center gap-3 p-3 rounded-2xl border"
              style={{
                background: COLORS.card,
                borderColor: COLORS.border
              }}
            >
              <Avatar
                src={currentUser.profilePicture}
                name={currentUser.name || currentUser.username || "You"}
                online={null}
                size="w-10 h-10"
              />

              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">
                  {currentUser.name ||
                    currentUser.username ||
                    "Your profile"}
                </p>

                <p
                  className="text-xs truncate"
                  style={{ color: COLORS.muted }}
                >
                  {currentUser.username
                    ? `@${currentUser.username}`
                    : "ChatSphere member"}
                </p>
              </div>

              <ShieldCheck
                size={17}
                className="ml-auto shrink-0"
                color={COLORS.teal}
              />
            </div>
          </div>
        </aside>

        {/* =====================================
            MAIN CHAT
        ===================================== */}

        <main
          className={`flex-1 min-w-0 flex flex-col ${
            selectedConversation ? "flex" : "hidden sm:flex"
          }`}
        >
          {!selectedConversation ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div
                className="w-24 h-24 rounded-[30px] flex items-center justify-center mb-6"
                style={{ background: COLORS.accentSoft }}
              >
                <MessageCircle
                  size={42}
                  color={COLORS.accentDark}
                />
              </div>

              <p
                className="text-xs font-semibold tracking-[0.2em] uppercase mb-3"
                style={{ color: COLORS.teal }}
              >
                A space to connect
              </p>

              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
                Good conversations begin here.
              </h2>

              <p
                className="text-sm mt-3 max-w-sm leading-relaxed"
                style={{ color: COLORS.muted }}
              >
                Select someone from your network and make your next conversation meaningful.
              </p>

              <Link
                to="/discover"
                className="mt-6 px-6 py-3 rounded-xl text-sm font-semibold transition hover:scale-[1.02] inline-flex items-center gap-2"
                style={{
                  background: COLORS.dark,
                  color: "#FFFFFF"
                }}
              >
                Discover people
                <ArrowUpRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              {/* CHAT HEADER */}

              <header
                className="px-4 md:px-7 py-4 flex items-center gap-3 border-b"
                style={{
                  background: COLORS.card,
                  borderColor: COLORS.border
                }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedConversation(null)}
                  className="sm:hidden w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{
                    background: COLORS.accentSoft,
                    color: COLORS.accentDark
                  }}
                >
                  <ArrowLeft size={18} />
                </button>

                <Avatar
                  src={getConversationImage(selectedConversation)}
                  name={getConversationName(selectedConversation)}
                  online={
                    selectedConversation.isGroup
                      ? null
                      : selectedStatus.isOnline
                  }
                  size="w-11 h-11"
                />

                <div className="min-w-0">
                  <h2 className="font-bold text-sm md:text-base truncate">
                    {getConversationName(selectedConversation)}
                  </h2>

                  {isOtherUserTyping ? (
                    <p
                      className="text-xs mt-1 font-medium"
                      style={{ color: COLORS.teal }}
                    >
                      Typing...
                    </p>
                  ) : selectedConversation.isGroup ? (
                    <p
                      className="text-xs mt-1"
                      style={{ color: COLORS.muted }}
                    >
                      Group conversation
                    </p>
                  ) : (
                    <p
                      className="text-xs mt-1"
                      style={{
                        color: selectedStatus.isOnline
                          ? COLORS.online
                          : COLORS.muted
                      }}
                    >
                      {selectedStatus.isOnline
                        ? "● Available now"
                        : formatLastSeen(selectedStatus.lastSeen)}
                    </p>
                  )}
                </div>

                {!selectedConversation.isGroup && (
                  <div className="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startCall("audio")}
                      disabled={Boolean(call)}
                      title="Voice call"
                      className="w-10 h-10 rounded-xl flex items-center justify-center transition hover:scale-105 disabled:opacity-40"
                      style={{
                        background: COLORS.tealSoft,
                        color: COLORS.teal
                      }}
                    >
                      <Phone size={18} />
                    </button>

                    <button
                      type="button"
                      onClick={() => startCall("video")}
                      disabled={Boolean(call)}
                      title="Video call"
                      className="w-10 h-10 rounded-xl flex items-center justify-center transition hover:scale-105 disabled:opacity-40"
                      style={{
                        background: COLORS.accentSoft,
                        color: COLORS.accentDark
                      }}
                    >
                      <Video size={18} />
                    </button>
                  </div>
                )}
              </header>

              {/* CHAT BODY */}

              <div
                className="flex-1 overflow-y-auto px-3 md:px-7 py-5 md:py-7"
                style={{
                  background: COLORS.surface
                }}
              >
                <div className="max-w-4xl mx-auto">
                  {loadingMessages && (
                    <div className="flex justify-center py-16">
                      <div
                        className="flex items-center gap-2 text-sm"
                        style={{ color: COLORS.muted }}
                      >
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />
                        Loading messages...
                      </div>
                    </div>
                  )}

                  {!loadingMessages && messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <div
                        className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4"
                        style={{ background: COLORS.accentSoft }}
                      >
                        <MessageCircle
                          size={27}
                          color={COLORS.accentDark}
                        />
                      </div>

                      <h3 className="font-bold text-base">
                        A new conversation
                      </h3>

                      <p
                        className="text-xs mt-2"
                        style={{ color: COLORS.muted }}
                      >
                        Send a message to get things started.
                      </p>
                    </div>
                  )}

                  {/* MESSAGES */}

                  {!loadingMessages &&
                    messages.map((message) => {
                      const isMine =
                        getId(message.sender) === currentUserId;

                      const status = isMine
                        ? getMessageStatus(message)
                        : null;

                      const reply = message.replyTo;
                      const deleted = message.isDeletedForEveryone;
                      const menuOpen = openMenu === getId(message);

                      return (
                        <div
                          key={getId(message)}
                          className={`flex mb-4 ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`relative max-w-[90%] md:max-w-[75%] min-w-[110px] group ${
                              isMine ? "items-end" : "items-start"
                            }`}
                          >
                            {/* MESSAGE BUBBLE */}

                            <div
                              className={`relative px-4 py-3 rounded-2xl shadow-[0_3px_10px_rgba(36,55,45,0.07)] ${
                                isMine
                                  ? "rounded-br-md"
                                  : "rounded-bl-md"
                              }`}
                              style={{
                                background: isMine
                                  ? COLORS.mine
                                  : COLORS.theirs,

                                color: COLORS.text,

                                border: `1px solid ${
                                  isMine
                                    ? COLORS.mineBorder
                                    : COLORS.theirsBorder
                                }`
                              }}
                            >
                              {/* REPLY PREVIEW */}

                              {reply && (
                                <div
                                  className="mb-3 p-2.5 rounded-xl border-l-[3px]"
                                  style={{
                                    background: isMine
                                      ? COLORS.accentSoft
                                      : COLORS.tealSoft,

                                    borderColor: isMine
                                      ? COLORS.accentDark
                                      : COLORS.teal
                                  }}
                                >
                                  <p className="text-[11px] font-bold">
                                    {reply.sender?.name ||
                                      reply.sender?.username ||
                                      "Original sender"}
                                  </p>

                                  <p
                                    className="text-xs truncate mt-1"
                                    style={{ color: COLORS.muted }}
                                  >
                                    {getReplyText(reply)}
                                  </p>
                                </div>
                              )}

                              {/* MESSAGE CONTENT */}

                              {deleted ? (
                                <p
                                  className="text-sm italic"
                                  style={{ color: COLORS.muted }}
                                >
                                  This message was deleted
                                </p>
                              ) : (
                                <>
                                  {message.text && (
                                    <p className="text-sm md:text-[15px] whitespace-pre-wrap break-words leading-relaxed">
                                      {message.text}
                                    </p>
                                  )}

                                  {message.attachments?.length > 0 &&
                                    renderAttachments(
                                      message.attachments,
                                      isMine
                                    )}
                                </>
                              )}

                              {/* EDITED LABEL */}

                              {message.isEdited && !deleted && (
                                <p
                                  className="text-[10px] italic mt-1"
                                  style={{ color: COLORS.muted }}
                                >
                                  Edited
                                </p>
                              )}

                              {/* TIME AND RECEIPTS */}

                              <div className="flex items-center justify-end gap-1.5 mt-2">
                                <span
                                  className="text-[10px]"
                                  style={{ color: COLORS.muted }}
                                >
                                  {formatTime(message.createdAt)}
                                </span>

                                {isMine && (
                                  <span
                                    title={
                                      status === "read"
                                        ? "Seen"
                                        : status === "delivered"
                                        ? "Delivered"
                                        : "Sent"
                                    }
                                  >
                                    {status === "read" ? (
                                      <CheckCheck
                                        size={16}
                                        strokeWidth={2.5}
                                        color={COLORS.accentDark}
                                      />
                                    ) : status === "delivered" ? (
                                      <CheckCheck
                                        size={16}
                                        strokeWidth={2.5}
                                        color={COLORS.online}
                                      />
                                    ) : (
                                      <Check
                                        size={16}
                                        strokeWidth={2.5}
                                        color={COLORS.muted}
                                      />
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* MESSAGE ACTIONS */}

                            {!deleted && (
                              <div className="relative flex items-center gap-1 mt-1 px-1">
                                <button
                                  type="button"
                                  onClick={() => startReply(message)}
                                  title="Reply"
                                  className="p-1.5 rounded-lg transition"
                                  style={{ color: COLORS.muted }}
                                  onMouseEnter={(event) => {
                                    event.currentTarget.style.background = COLORS.accentSoft;
                                    event.currentTarget.style.color = COLORS.accentDark;
                                  }}
                                  onMouseLeave={(event) => {
                                    event.currentTarget.style.background = "transparent";
                                    event.currentTarget.style.color = COLORS.muted;
                                  }}
                                >
                                  <Reply size={14} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenMenu(
                                      menuOpen ? null : getId(message)
                                    )
                                  }
                                  title="More options"
                                  className="p-1.5 rounded-lg transition"
                                  style={{ color: COLORS.muted }}
                                  onMouseEnter={(event) => {
                                    event.currentTarget.style.background = COLORS.accentSoft;
                                    event.currentTarget.style.color = COLORS.accentDark;
                                  }}
                                  onMouseLeave={(event) => {
                                    event.currentTarget.style.background = "transparent";
                                    event.currentTarget.style.color = COLORS.muted;
                                  }}
                                >
                                  <MoreHorizontal size={16} />
                                </button>

                                {menuOpen && (
                                  <div
                                    className={`absolute top-8 z-20 w-48 rounded-xl shadow-xl border p-1 ${
                                      isMine ? "right-0" : "left-0"
                                    }`}
                                    style={{
                                      background: COLORS.card,
                                      borderColor: COLORS.border
                                    }}
                                  >
                                    {isMine &&
                                      message.type === "text" && (
                                        <button
                                          type="button"
                                          onClick={() => startEdit(message)}
                                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition"
                                          onMouseEnter={(event) => {
                                            event.currentTarget.style.background = COLORS.accentSoft;
                                          }}
                                          onMouseLeave={(event) => {
                                            event.currentTarget.style.background = "transparent";
                                          }}
                                        >
                                          <Pencil
                                            size={14}
                                            color={COLORS.accentDark}
                                          />
                                          Edit message
                                        </button>
                                      )}

                                    <button
                                      type="button"
                                      onClick={() =>
                                        deleteMessage(message, "me")
                                      }
                                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition"
                                      onMouseEnter={(event) => {
                                        event.currentTarget.style.background = COLORS.cardAlt;
                                      }}
                                      onMouseLeave={(event) => {
                                        event.currentTarget.style.background = "transparent";
                                      }}
                                    >
                                      <Trash2 size={14} />
                                      Delete for me
                                    </button>

                                    {isMine && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          deleteMessage(message, "everyone")
                                        }
                                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition"
                                        style={{ color: COLORS.danger }}
                                        onMouseEnter={(event) => {
                                          event.currentTarget.style.background = COLORS.dangerSoft;
                                        }}
                                        onMouseLeave={(event) => {
                                          event.currentTarget.style.background = "transparent";
                                        }}
                                      >
                                        <X size={14} />
                                        Delete for everyone
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                  {/* TYPING INDICATOR */}

                  {isOtherUserTyping && (
                    <div className="flex items-center gap-2 mb-4">
                      <div
                        className="px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1 items-center border"
                        style={{
                          background: COLORS.card,
                          borderColor: COLORS.border
                        }}
                      >
                        {[0, 1, 2].map((item) => (
                          <span
                            key={item}
                            className="w-1.5 h-1.5 rounded-full animate-bounce"
                            style={{
                              background: COLORS.accentDark,
                              animationDelay: `${item * 150}ms`
                            }}
                          />
                        ))}
                      </div>

                      <span
                        className="text-xs"
                        style={{ color: COLORS.muted }}
                      >
                        {getConversationName(selectedConversation)} is typing
                      </span>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* ERROR MESSAGE */}

              {error && (
                <div
                  className="mx-3 md:mx-6 mt-2 px-4 py-2 rounded-xl text-xs flex items-center justify-between gap-3"
                  style={{
                    background: COLORS.dangerSoft,
                    color: COLORS.danger,
                    border: `1px solid ${COLORS.danger}30`
                  }}
                >
                  <span>{error}</span>

                  <button
                    type="button"
                    onClick={() => setError("")}
                    className="shrink-0"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              {/* REPLY / EDIT PREVIEW */}

              {(replyingTo || editingMessage) && (
                <div
                  className="mx-3 md:mx-6 mt-3 px-4 py-3 rounded-xl flex items-center gap-3 border"
                  style={{
                    background: COLORS.accentSoft,
                    borderColor: COLORS.accent,
                    borderLeft: `4px solid ${COLORS.accentDark}`
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-xs font-bold"
                      style={{ color: COLORS.accentDark }}
                    >
                      {editingMessage
                        ? "Editing message"
                        : "Replying to"}
                    </p>

                    <p className="text-sm truncate mt-1">
                      {editingMessage
                        ? editingMessage.text
                        : getReplyText(replyingTo)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (editingMessage) {
                        cancelEdit();
                      } else {
                        cancelReply();
                      }
                    }}
                    className="p-2 rounded-lg transition hover:bg-white/60"
                    style={{ color: COLORS.accentDark }}
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {/* SELECTED FILES */}

              {selectedFiles.length > 0 && (
                <div
                  className="mx-3 md:mx-6 mt-3 p-3 rounded-xl border"
                  style={{
                    background: COLORS.card,
                    borderColor: COLORS.border
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold">
                      Attachments ({selectedFiles.length})
                    </p>

                    <button
                      type="button"
                      onClick={clearSelectedFiles}
                      disabled={sending || uploading}
                      className="text-xs font-semibold disabled:opacity-40"
                      style={{ color: COLORS.danger }}
                    >
                      Remove all
                    </button>
                  </div>

                  <div className="space-y-2">
                    {selectedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${file.size}-${index}`}
                        className="flex items-center gap-3 p-2 rounded-xl"
                        style={{ background: COLORS.cardAlt }}
                      >
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center"
                          style={{
                            background: COLORS.accentSoft,
                            color: COLORS.accentDark
                          }}
                        >
                          {file.type.startsWith("image/") ? (
                            <ImageIcon size={17} />
                          ) : file.type.startsWith("video/") ? (
                            <Film size={17} />
                          ) : file.type.startsWith("audio/") ? (
                            <Music size={17} />
                          ) : (
                            <FileText size={17} />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">
                            {file.name}
                          </p>

                          <p
                            className="text-[10px] mt-1"
                            style={{ color: COLORS.muted }}
                          >
                            {formatFileSize(file.size)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeSelectedFile(index)}
                          disabled={sending || uploading}
                          className="p-1.5 rounded-lg transition disabled:opacity-40"
                          style={{ color: COLORS.danger }}
                          onMouseEnter={(event) => {
                            event.currentTarget.style.background = COLORS.dangerSoft;
                          }}
                          onMouseLeave={(event) => {
                            event.currentTarget.style.background = "transparent";
                          }}
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {uploading && (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs mb-2">
                        <span>Uploading attachments</span>
                        <span>{uploadProgress}%</span>
                      </div>

                      <div
                        className="h-2 rounded-full overflow-hidden"
                        style={{ background: COLORS.border }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${uploadProgress}%`,
                            background: COLORS.teal
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* MESSAGE COMPOSER */}

              <form
                onSubmit={sendMessage}
                className="px-3 md:px-6 py-4 border-t"
                style={{
                  background: COLORS.card,
                  borderColor: COLORS.border
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept={ACCEPTED_FILES.join(",")}
                  onChange={handleFileSelection}
                  className="hidden"
                  disabled={
                    sending ||
                    uploading ||
                    Boolean(editingMessage)
                  }
                />

                <div className="flex items-center gap-2 md:gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={
                      sending ||
                      uploading ||
                      Boolean(editingMessage) ||
                      selectedFiles.length >= MAX_FILES
                    }
                    title="Attach files"
                    className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition hover:scale-105 disabled:opacity-40"
                    style={{
                      background: COLORS.tealSoft,
                      color: COLORS.teal
                    }}
                  >
                    <Paperclip size={19} />
                  </button>

                  <div
                    className="flex-1 min-w-0 flex items-center rounded-xl border px-4 transition focus-within:ring-2"
                    style={{
                      background: COLORS.surface,
                      borderColor: COLORS.border,
                      "--tw-ring-color": COLORS.accent
                    }}
                  >
                    <input
                      type="text"
                      value={messageText}
                      onChange={handleMessageChange}
                      placeholder={
                        editingMessage
                          ? "Edit your message..."
                          : replyingTo
                          ? "Write your reply..."
                          : "Write something..."
                      }
                      maxLength={10000}
                      className="w-full min-w-0 bg-transparent py-3.5 text-sm outline-none"
                      style={{ color: COLORS.text }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={
                      sending ||
                      uploading ||
                      (!messageText.trim() && selectedFiles.length === 0)
                    }
                    className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      background: COLORS.dark,
                      color: "#FFFFFF"
                    }}
                    title={
                      editingMessage
                        ? "Save message"
                        : "Send message"
                    }
                  >
                    {sending || uploading ? (
                      <LoaderCircle
                        size={19}
                        className="animate-spin"
                      />
                    ) : editingMessage ? (
                      <Check size={19} />
                    ) : (
                      <Send size={18} />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between mt-2 px-1">
                  <p
                    className="text-[10px]"
                    style={{ color: COLORS.muted }}
                  >
                    {editingMessage
                      ? "Save your changes"
                      : "Share a thought with your connection"}
                  </p>

                  <p
                    className="text-[10px]"
                    style={{ color: COLORS.muted }}
                  >
                    {messageText.length}/10000
                  </p>
                </div>
              </form>
            </>
          )}
        </main>
      </div>

      {/* CALL OVERLAY */}

      <CallOverlay
        call={call}
        localStream={localStream}
        remoteStream={remoteStream}
        callStatus={callStatus}
        callDuration={callDuration}
        isMuted={isMuted}
        isCameraOff={isCameraOff}
        onAccept={acceptCall}
        onReject={rejectCall}
        onEnd={endCall}
        onToggleMute={toggleMute}
        onToggleCamera={toggleCamera}
      />
    </div>
  );
}

export default Messages;