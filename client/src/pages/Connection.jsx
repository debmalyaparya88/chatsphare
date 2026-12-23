
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Users,
  UserPlus,
  MessageCircle,
  Check,
  X,
  Trash2,
  ArrowUpRight,
  Sparkles,
  UserRound,
  Compass,
  LoaderCircle,
  Inbox,
  Send,
  Leaf
} from "lucide-react";

import API from "../service/api";
import LogoutButton from "../components/LogoutButton";

const COLORS = {
  page: "#DCE2DC",
  surface: "#E8EDE7",
  card: "#F0F3EE",
  cardHover: "#E5EBE3",
  green: "#B8F28B",
  greenDark: "#8DBD72",
  greenSoft: "#D8E9CD",
  text: "#29372F",
  muted: "#68766B",
  border: "#CBD5CA",
  darkGreen: "#405747"
};

function Connections() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("discover");
  const [query, setQuery] = useState("");

  const [currentUser, setCurrentUser] = useState(null);

  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [connections, setConnections] = useState([]);

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD CURRENT LOGGED-IN USER
  const loadCurrentUser = () => {
    const storedUser =
      sessionStorage.getItem("user") ||
      localStorage.getItem("user");

    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Unable to load current user:", err);
      }
    }
  };

  // LOAD INCOMING REQUESTS
  const loadRequests = async () => {
    try {
      const response = await API.get("/connections/requests");
      setRequests(response.data.requests || []);
    } catch (err) {
      console.error("Failed to load requests:", err);
      setError(
        err.response?.data?.message || "Unable to load requests."
      );
    }
  };

  // LOAD CONNECTED USERS
  const loadConnections = async () => {
    try {
      const response = await API.get("/connections");

      setConnections(
        Array.isArray(response.data.connections)
          ? response.data.connections
          : []
      );
    } catch (err) {
      console.error("Failed to load connections:", err);
      setError(
        err.response?.data?.message || "Unable to load your network."
      );
    }
  };

  // INITIAL PAGE LOAD
  useEffect(() => {
    const token =
      sessionStorage.getItem("token") ||
      localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    loadCurrentUser();

    const loadPage = async () => {
      await Promise.all([
        loadRequests(),
        loadConnections()
      ]);
    };

    loadPage();
  }, [navigate]);

  // SEARCH PEOPLE
  const searchUsers = async (value) => {
    setQuery(value);
    setError("");
    setSuccess("");

    if (value.trim().length < 2) {
      setUsers([]);
      return;
    }

    try {
      setLoading(true);

      const response = await API.get(
        `/users/search?q=${encodeURIComponent(value.trim())}`
      );

      setUsers(response.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to search people."
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // SEND CONNECTION REQUEST
  const sendRequest = async (receiverId) => {
    try {
      setActionLoading(receiverId);
      setError("");
      setSuccess("");

      await API.post("/connections/send", { receiverId });

      setUsers((previous) =>
        previous.filter((user) => user._id !== receiverId)
      );

      setSuccess("Connection request sent successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send connection request."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ACCEPT REQUEST
  const acceptRequest = async (requestId) => {
    try {
      setActionLoading(requestId);
      setError("");
      setSuccess("");

      await API.put(`/connections/accept/${requestId}`, {});

      await Promise.all([
        loadRequests(),
        loadConnections()
      ]);

      setSuccess("Connection request accepted.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to accept request."
      );
    } finally {
      setActionLoading("");
    }
  };

  // REJECT REQUEST
  const rejectRequest = async (requestId) => {
    try {
      setActionLoading(requestId);
      setError("");
      setSuccess("");

      await API.put(`/connections/reject/${requestId}`, {});

      await loadRequests();

      setSuccess("Connection request declined.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to decline request."
      );
    } finally {
      setActionLoading("");
    }
  };

  // REMOVE CONNECTION
  const removeConnection = async (userId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this connection?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(userId);
      setError("");
      setSuccess("");

      await API.delete(`/connections/${userId}`);

      await loadConnections();

      setSuccess("Connection removed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to remove connection."
      );
    } finally {
      setActionLoading("");
    }
  };

  // OPEN CHAT
  const startChat = async (user) => {
    if (!user?._id) {
      setError("Unable to identify this user.");
      return;
    }

    try {
      setActionLoading(user._id);
      setError("");

      const response = await API.post("/conversations", {
        receiverId: user._id
      });

      const conversation = response.data.conversation;

      if (!conversation?._id) {
        throw new Error("Conversation could not be created.");
      }

      navigate("/messages", {
        state: { conversation }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to open conversation."
      );
    } finally {
      setActionLoading("");
    }
  };

  const tabs = [
    {
      id: "discover",
      label: "Discover",
      icon: Compass
    },
    {
      id: "requests",
      label: "Requests",
      icon: UserPlus,
      count: requests.length
    },
    {
      id: "network",
      label: "My Network",
      icon: Users,
      count: connections.length
    }
  ];

  // COMMON USER CARD
  const UserCard = ({ user, tag, children }) => (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5"
      style={{
        background: COLORS.card,
        borderColor: COLORS.border
      }}
    >
      <div className="flex items-center gap-4 min-w-0">
        <div
          className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 flex items-center justify-center"
          style={{ background: COLORS.greenSoft }}
        >
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={user.username || user.name || "User"}
              className="w-full h-full object-cover"
            />
          ) : (
            <UserRound size={25} color={COLORS.darkGreen} />
          )}
        </div>

        <div className="min-w-0">
          <h3
            className="font-bold text-base truncate"
            style={{ color: COLORS.text }}
          >
            {user?.username || user?.name || "ChatSphere Member"}
          </h3>

          <p
            className="text-sm mt-1 line-clamp-2"
            style={{ color: COLORS.muted }}
          >
            {user?.bio || "Ready to connect and have a conversation."}
          </p>

          {tag && (
            <span
              className="inline-flex mt-2 text-xs px-3 py-1 rounded-full font-medium"
              style={{
                background: COLORS.greenSoft,
                color: COLORS.darkGreen
              }}
            >
              {tag}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {children}
      </div>
    </motion.div>
  );

  // COMMON BUTTON
  const ActionButton = ({
    children,
    onClick,
    disabled,
    secondary = false
  }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 hover:brightness-95"
      style={
        secondary
          ? {
              background: "#E0E6DF",
              color: COLORS.text,
              border: `1px solid ${COLORS.border}`
            }
          : {
              background: COLORS.green,
              color: "#263328"
            }
      }
    >
      {children}
    </button>
  );

  // EMPTY STATE
  const EmptyState = ({ icon: Icon, title, description }) => (
    <div
      className="rounded-3xl border border-dashed p-10 text-center"
      style={{
        background: COLORS.surface,
        borderColor: COLORS.border
      }}
    >
      <div
        className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4"
        style={{ background: COLORS.greenSoft }}
      >
        <Icon size={27} color={COLORS.darkGreen} />
      </div>

      <h3
        className="text-lg font-bold"
        style={{ color: COLORS.text }}
      >
        {title}
      </h3>

      <p
        className="text-sm mt-2 max-w-sm mx-auto"
        style={{ color: COLORS.muted }}
      >
        {description}
      </p>
    </div>
  );

  return (
    <div
      className="min-h-screen"
      style={{
        background: COLORS.page,
        color: COLORS.text
      }}
    >
      {/* TOP HEADER */}

      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{
          background: "rgba(232,237,231,0.95)",
          borderColor: COLORS.border
        }}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="h-[76px] flex items-center justify-between gap-5">

            {/* LOGGED-IN USER PROFILE */}

            <div className="flex items-center gap-3 min-w-0">
              <div className="relative flex-shrink-0">
                <div
                  className="w-12 h-12 rounded-2xl overflow-hidden flex items-center justify-center border"
                  style={{
                    background: COLORS.greenSoft,
                    borderColor: COLORS.border
                  }}
                >
                  {currentUser?.profilePicture ? (
                    <img
                      src={currentUser.profilePicture}
                      alt="My profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserRound
                      size={25}
                      color={COLORS.darkGreen}
                    />
                  )}
                </div>

                <span
                  className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2"
                  style={{
                    background: "#65B879",
                    borderColor: COLORS.surface
                  }}
                />
              </div>

              <div className="min-w-0">
                <h1
                  className="font-bold text-base sm:text-lg truncate"
                  style={{ color: COLORS.text }}
                >
                  {currentUser?.username ||
                    currentUser?.name ||
                    "My Profile"}
                </h1>

                <p
                  className="text-xs mt-0.5"
                  style={{ color: COLORS.muted }}
                >
                  My account
                </p>
              </div>
            </div>

            {/* DESKTOP NAVIGATION */}

            <nav className="hidden md:flex items-center gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setError("");
                      setSuccess("");
                    }}
                    className="relative flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all"
                    style={{
                      background: selected
                        ? COLORS.greenSoft
                        : "transparent",
                      color: selected
                        ? COLORS.darkGreen
                        : COLORS.muted
                    }}
                  >
                    <Icon size={17} />
                    {tab.label}

                    {tab.count > 0 && (
                      <span
                        className="text-xs min-w-5 h-5 px-1 rounded-full flex items-center justify-center"
                        style={{
                          background: selected
                            ? COLORS.green
                            : "#D6DED4",
                          color: COLORS.darkGreen
                        }}
                      >
                        {tab.count}
                      </span>
                    )}

                    {selected && (
                      <motion.div
                        layoutId="navigationIndicator"
                        className="absolute bottom-0 left-4 right-4 h-[3px] rounded-full"
                        style={{ background: COLORS.greenDark }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/messages")}
                className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-transform hover:scale-[1.03]"
                style={{
                  background: COLORS.green,
                  color: "#263328"
                }}
              >
                <MessageCircle size={17} />
                Messages
              </button>

              <LogoutButton />
            </div>
          </div>

          {/* MOBILE NAVIGATION */}

          <div className="md:hidden flex gap-2 pb-3 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setError("");
                    setSuccess("");
                  }}
                  className="flex items-center gap-2 whitespace-nowrap px-4 py-2.5 rounded-xl text-sm font-semibold"
                  style={{
                    background: selected
                      ? COLORS.greenSoft
                      : "#DDE4DC",
                    color: selected
                      ? COLORS.darkGreen
                      : COLORS.muted
                  }}
                >
                  <Icon size={16} />
                  {tab.label}

                  {tab.count > 0 && (
                    <span
                      className="text-xs rounded-full px-2 py-0.5"
                      style={{
                        background: COLORS.green,
                        color: COLORS.darkGreen
                      }}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 lg:px-8 py-8 lg:py-10">

        {/* DISCOVER SEARCH */}

        {activeTab === "discover" && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto mb-10"
          >
            <div className="text-center mb-7">
              <div
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-4"
                style={{
                  background: COLORS.greenSoft,
                  color: COLORS.darkGreen
                }}
              >
                <Sparkles size={14} />
                Discover people
              </div>

              <h2
                className="text-3xl sm:text-4xl font-bold tracking-tight"
                style={{ color: COLORS.text }}
              >
                Find your next connection.
              </h2>

              <p
                className="mt-3 text-sm sm:text-base"
                style={{ color: COLORS.muted }}
              >
                Search for people and grow your ChatSphere network.
              </p>
            </div>

            <div
              className="flex items-center gap-3 p-2 pl-5 rounded-2xl border shadow-sm"
              style={{
                background: COLORS.card,
                borderColor: COLORS.border
              }}
            >
              <Search size={21} color={COLORS.darkGreen} />

              <input
                type="text"
                value={query}
                onChange={(e) => searchUsers(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    searchUsers(query);
                  }
                }}
                placeholder="Search people by username..."
                className="flex-1 min-w-0 bg-transparent outline-none py-3 text-sm"
                style={{ color: COLORS.text }}
              />

              {loading ? (
                <LoaderCircle
                  size={21}
                  className="animate-spin mr-3"
                  color={COLORS.darkGreen}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => searchUsers(query)}
                  className="px-5 py-3 rounded-xl text-sm font-semibold"
                  style={{
                    background: COLORS.green,
                    color: "#263328"
                  }}
                >
                  Search
                </button>
              )}
            </div>

            <p
              className="text-xs mt-3 text-center"
              style={{ color: COLORS.muted }}
            >
              Enter at least 2 characters to search.
            </p>
          </motion.section>
        )}

        {/* MESSAGES FEATURE */}

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-12"
        >
          <div
            className="relative overflow-hidden rounded-[30px] border p-7 sm:p-10 lg:p-12"
            style={{
              background: "#D0DCCF",
              borderColor: "#BCCDB9"
            }}
          >
            <div
              className="absolute -right-20 -top-28 w-80 h-80 rounded-full blur-3xl opacity-40"
              style={{ background: "#B8D5A8" }}
            />

            <div className="relative z-10 grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
              <div>
                <div
                  className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold mb-5"
                  style={{
                    background: "#E4EEDF",
                    color: COLORS.darkGreen
                  }}
                >
                  <MessageCircle size={14} />
                  Your conversations
                </div>

                <h2
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight max-w-xl"
                  style={{ color: COLORS.text }}
                >
                  Every connection starts with a{" "}
                  <span style={{ color: "#648653" }}>
                    conversation.
                  </span>
                </h2>

                <p
                  className="mt-5 text-sm sm:text-base leading-7 max-w-lg"
                  style={{ color: "#59695C" }}
                >
                  Open your messages, continue conversations,
                  and stay connected with the people in your network.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/messages")}
                  className="mt-8 inline-flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-transform hover:scale-[1.03]"
                  style={{
                    background: COLORS.darkGreen,
                    color: "#F0F3EE"
                  }}
                >
                  <MessageCircle size={19} />
                  Open Messages
                  <ArrowUpRight size={18} />
                </button>
              </div>

              {/* DECORATIVE MESSAGE PREVIEW */}

              <div className="hidden sm:block">
                <div
                  className="max-w-sm ml-auto rounded-3xl border p-5 shadow-lg"
                  style={{
                    background: "#E9EFE6",
                    borderColor: "#C2D0BE",
                    transform: "rotate(2deg)"
                  }}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ background: COLORS.greenSoft }}
                      >
                        <UserRound
                          size={19}
                          color={COLORS.darkGreen}
                        />
                      </div>

                      <div>
                        <p
                          className="text-sm font-semibold"
                          style={{ color: COLORS.text }}
                        >
                          Your conversations
                        </p>

                        <p
                          className="text-xs mt-0.5"
                          style={{ color: COLORS.muted }}
                        >
                          ChatSphere Messages
                        </p>
                      </div>
                    </div>

                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: COLORS.greenDark }}
                    />
                  </div>

                  <div className="space-y-4">
                    <div
                      className="rounded-2xl rounded-tl-sm p-4 max-w-[85%]"
                      style={{ background: "#DDE7D8" }}
                    >
                      <p
                        className="text-sm"
                        style={{ color: COLORS.text }}
                      >
                        A new connection is just the beginning.
                      </p>
                    </div>

                    <div
                      className="rounded-2xl rounded-tr-sm p-4 max-w-[85%] ml-auto"
                      style={{
                        background: COLORS.green,
                        color: "#263328"
                      }}
                    >
                      <p className="text-sm font-medium">
                        Let's start a conversation!
                      </p>
                    </div>

                    <div
                      className="rounded-2xl rounded-tl-sm p-4 max-w-[70%]"
                      style={{ background: "#DDE7D8" }}
                    >
                      <div className="flex gap-1.5">
                        {[0, 1, 2].map((item) => (
                          <motion.span
                            key={item}
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{
                              duration: 1.2,
                              repeat: Infinity,
                              delay: item * 0.2
                            }}
                            className="w-2 h-2 rounded-full"
                            style={{ background: COLORS.darkGreen }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className="mt-5 flex items-center gap-3 rounded-xl px-4 py-3"
                    style={{ background: "#DDE5DA" }}
                  >
                    <span
                      className="text-xs flex-1"
                      style={{ color: COLORS.muted }}
                    >
                      Your next conversation...
                    </span>
                    <Send size={16} color={COLORS.darkGreen} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* SUCCESS AND ERROR MESSAGES */}

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-5 rounded-xl px-4 py-3 text-sm"
              style={{
                background: "#F5DFDA",
                color: "#984D40",
                border: "1px solid #E8C5BD"
              }}
            >
              {error}
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-5 rounded-xl px-4 py-3 text-sm"
              style={{
                background: "#E0EDD9",
                color: COLORS.darkGreen,
                border: "1px solid #C5DDBB"
              }}
            >
              {success}
            </motion.div>
          )}
        </AnimatePresence>

        {/* NETWORK SECTION */}

        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em] mb-2"
                style={{ color: COLORS.darkGreen }}
              >
                Your community
              </p>

              <h2
                className="text-2xl sm:text-3xl font-bold"
                style={{ color: COLORS.text }}
              >
                Your Network
              </h2>

              <p
                className="text-sm mt-2"
                style={{ color: COLORS.muted }}
              >
                Discover people, manage requests, and connect.
              </p>
            </div>

            <div className="flex gap-3">
              <div
                className="rounded-xl px-4 py-3 border"
                style={{
                  background: COLORS.card,
                  borderColor: COLORS.border
                }}
              >
                <p
                  className="text-xs"
                  style={{ color: COLORS.muted }}
                >
                  Connections
                </p>

                <p
                  className="text-xl font-bold mt-1"
                  style={{ color: COLORS.text }}
                >
                  {connections.length}
                </p>
              </div>

              <div
                className="rounded-xl px-4 py-3 border"
                style={{
                  background: COLORS.card,
                  borderColor: COLORS.border
                }}
              >
                <p
                  className="text-xs"
                  style={{ color: COLORS.muted }}
                >
                  Requests
                </p>

                <p
                  className="text-xl font-bold mt-1"
                  style={{ color: COLORS.darkGreen }}
                >
                  {requests.length}
                </p>
              </div>
            </div>
          </div>

          {/* SECTION TABS */}

          <div
            className="flex gap-2 p-2 rounded-2xl mb-7 overflow-x-auto border"
            style={{
              background: COLORS.surface,
              borderColor: COLORS.border
            }}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setError("");
                    setSuccess("");
                  }}
                  className="flex-1 min-w-fit flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{
                    background: selected
                      ? COLORS.green
                      : "transparent",
                    color: selected
                      ? "#263328"
                      : COLORS.muted
                  }}
                >
                  <Icon size={17} />
                  {tab.label}

                  {tab.count > 0 && (
                    <span
                      className="text-xs rounded-full px-2 py-0.5"
                      style={{
                        background: selected
                          ? "rgba(38,51,40,0.12)"
                          : "#D5DED3",
                        color: COLORS.darkGreen
                      }}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB CONTENT */}

          <AnimatePresence mode="wait">

            {/* DISCOVER */}

            {activeTab === "discover" && (
              <motion.div
                key="discover"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                {query.trim().length < 2 ? (
                  <EmptyState
                    icon={Search}
                    title="Find interesting people"
                    description="Use the search bar above to discover people and send connection requests."
                  />
                ) : loading ? (
                  <div className="py-16 flex flex-col items-center">
                    <LoaderCircle
                      size={30}
                      className="animate-spin"
                      color={COLORS.darkGreen}
                    />

                    <p
                      className="text-sm mt-4"
                      style={{ color: COLORS.muted }}
                    >
                      Searching for people...
                    </p>
                  </div>
                ) : users.length === 0 ? (
                  <EmptyState
                    icon={UserRound}
                    title="No people found"
                    description="Try searching with another username."
                  />
                ) : (
                  users.map((user) => (
                    <UserCard
                      key={user._id}
                      user={user}
                      tag="Discover"
                    >
                      <ActionButton
                        onClick={() => sendRequest(user._id)}
                        disabled={actionLoading === user._id}
                      >
                        {actionLoading === user._id ? (
                          <LoaderCircle
                            size={16}
                            className="animate-spin"
                          />
                        ) : (
                          <UserPlus size={16} />
                        )}
                        Connect
                      </ActionButton>
                    </UserCard>
                  ))
                )}
              </motion.div>
            )}

            {/* REQUESTS */}

            {activeTab === "requests" && (
              <motion.div
                key="requests"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                {requests.length === 0 ? (
                  <EmptyState
                    icon={Inbox}
                    title="No pending requests"
                    description="When someone sends you a connection request, it will appear here."
                  />
                ) : (
                  requests.map((request) => {
                    const user = request.sender || request.user;

                    if (!user) return null;

                    return (
                      <UserCard
                        key={request._id}
                        user={user}
                        tag="Wants to connect"
                      >
                        <ActionButton
                          onClick={() => acceptRequest(request._id)}
                          disabled={actionLoading === request._id}
                        >
                          {actionLoading === request._id ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Check size={16} />
                          )}
                          Accept
                        </ActionButton>

                        <ActionButton
                          secondary
                          onClick={() => rejectRequest(request._id)}
                          disabled={actionLoading === request._id}
                        >
                          <X size={16} />
                          Decline
                        </ActionButton>
                      </UserCard>
                    );
                  })
                )}
              </motion.div>
            )}

            {/* MY NETWORK */}

            {activeTab === "network" && (
              <motion.div
                key="network"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                {connections.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="Your network starts here"
                    description="Discover people and accept connection requests to build your network."
                  />
                ) : (
                  connections.map((user) => (
                    <UserCard
                      key={user._id}
                      user={user}
                      tag="Connected"
                    >
                      <ActionButton
                        onClick={() => startChat(user)}
                        disabled={actionLoading === user._id}
                      >
                        {actionLoading === user._id ? (
                          <LoaderCircle
                            size={16}
                            className="animate-spin"
                          />
                        ) : (
                          <MessageCircle size={16} />
                        )}
                        Message
                      </ActionButton>

                      <ActionButton
                        secondary
                        onClick={() => removeConnection(user._id)}
                        disabled={actionLoading === user._id}
                      >
                        <Trash2 size={16} />
                        Remove
                      </ActionButton>
                    </UserCard>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* FOOTER */}

        <section
          className="mt-16 pt-8 border-t text-center"
          style={{ borderColor: COLORS.border }}
        >
          <div className="flex justify-center mb-3">
            <Leaf size={22} color={COLORS.darkGreen} />
          </div>

          <h3
            className="text-xl font-bold"
            style={{ color: COLORS.text }}
          >
            Good connections. Better conversations.
          </h3>

          <p
            className="text-sm mt-2"
            style={{ color: COLORS.muted }}
          >
            Build your circle. Share your world.
          </p>
        </section>
      </main>
    </div>
  );
}

export default Connections;
