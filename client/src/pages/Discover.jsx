
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Search,
  X,
  Users,
  UserRound,
  UserPlus,
  Check,
  Sparkles,
  Compass,
  LoaderCircle,
  ArrowUpRight,
  Leaf,
  RefreshCw
} from "lucide-react";

import API from "../service/api";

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

export default function Discover() {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sendingId, setSendingId] = useState("");
  const [pendingIds, setPendingIds] = useState([]);

  const searchUsers = async (value) => {
    setQuery(value);
    setError("");
    setSuccess("");

    if (value.trim().length < 2) {
      setUsers([]);
      return;
    }

    const token =
      sessionStorage.getItem("token") ||
      localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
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
        err.response?.data?.message ||
        "Unable to search users. Please try again."
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setQuery("");
    setUsers([]);
    setError("");
    setSuccess("");
    searchRef.current?.focus();
  };

  const sendConnectionRequest = async (receiverId) => {
    const token =
      sessionStorage.getItem("token") ||
      localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setSendingId(receiverId);
      setError("");
      setSuccess("");

      await API.post("/connections/send", { receiverId });

      setPendingIds((previous) => [...previous, receiverId]);

      setSuccess("Connection request sent successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send connection request."
      );
    } finally {
      setSendingId("");
    }
  };

  useEffect(() => {
    const token =
      sessionStorage.getItem("token") ||
      localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  const UserCard = ({ user, index }) => {
    const isPending = pendingIds.includes(user._id);
    const isSending = sendingId === user._id;

    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.35,
          delay: Math.min(index * 0.05, 0.25)
        }}
        whileHover={{ y: -5 }}
        className="group rounded-3xl border overflow-hidden transition-shadow hover:shadow-lg"
        style={{
          background: COLORS.card,
          borderColor: COLORS.border
        }}
      >
        <div
          className="h-24 relative overflow-hidden"
          style={{
            background: "linear-gradient(120deg, #D5E3D0, #E7EDE3)"
          }}
        >
          <div
            className="absolute -right-5 -top-12 w-36 h-36 rounded-full opacity-50"
            style={{ background: "#C1D9B5" }}
          />
          <div
            className="absolute left-1/3 -bottom-16 w-32 h-32 rounded-full opacity-40"
            style={{ background: "#B8D9A8" }}
          />

          <div
            className="absolute top-4 left-5 flex items-center gap-1.5 text-xs font-semibold"
            style={{ color: COLORS.darkGreen }}
          >
            <Sparkles size={13} />
            Community member
          </div>
        </div>

        <div className="px-5 pb-5">
          <div className="flex items-end justify-between -mt-10 relative">
            <div className="relative">
              <div
                className="w-20 h-20 rounded-3xl overflow-hidden border-4"
                style={{
                  background: COLORS.greenSoft,
                  borderColor: COLORS.card
                }}
              >
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={user.name || user.username || "User"}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <UserRound
                      size={34}
                      color={COLORS.darkGreen}
                    />
                  </div>
                )}
              </div>

              <span
                className="absolute bottom-1 right-1 w-4 h-4 rounded-full border-[3px]"
                style={{
                  background: user.isOnline ? "#55AD70" : "#A5ADA5",
                  borderColor: COLORS.card
                }}
              />
            </div>

            <span
              className="text-xs font-semibold px-3 py-1.5 rounded-full mb-2"
              style={{
                background: user.isOnline
                  ? "#DDEEDB"
                  : "#E4E8E2",
                color: user.isOnline
                  ? "#42784D"
                  : COLORS.muted
              }}
            >
              {user.isOnline ? "Online" : "Offline"}
            </span>
          </div>

          <div className="mt-4">
            <h3
              className="font-bold text-lg truncate"
              style={{ color: COLORS.text }}
            >
              {user.name || user.username || "ChatSphere Member"}
            </h3>

            <p
              className="text-sm mt-1"
              style={{ color: COLORS.muted }}
            >
              @{user.username || "member"}
            </p>

            <p
              className="text-sm leading-6 mt-4 min-h-12"
              style={{ color: "#657368" }}
            >
              {user.bio || "Building connections and meeting new people."}
            </p>
          </div>

          <div
            className="border-t mt-5 pt-4"
            style={{ borderColor: COLORS.border }}
          >
            <button
              type="button"
              onClick={() => sendConnectionRequest(user._id)}
              disabled={isPending || isSending}
              className="w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-75 hover:brightness-95"
              style={{
                background: isPending
                  ? COLORS.greenSoft
                  : COLORS.green,
                color: COLORS.darkGreen
              }}
            >
              {isSending ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Sending...
                </>
              ) : isPending ? (
                <>
                  <Check size={17} />
                  Request Sent
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  Connect
                  <ArrowUpRight size={16} className="ml-auto" />
                </>
              )}
            </button>
          </div>
        </div>
      </motion.article>
    );
  };

  return (
    <div
      className="min-h-screen px-4 sm:px-6 py-8 sm:py-12"
      style={{
        background: COLORS.page,
        color: COLORS.text
      }}
    >
      <div className="max-w-7xl mx-auto">

        {/* INTRODUCTION */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-2xl mx-auto"
        >
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold mb-5"
            style={{
              background: COLORS.greenSoft,
              color: COLORS.darkGreen
            }}
          >
            <Compass size={15} />
            EXPLORE YOUR COMMUNITY
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Discover your{" "}
            <span style={{ color: "#668D57" }}>
              people.
            </span>
          </h1>

          <p
            className="text-sm sm:text-base mt-4 leading-7"
            style={{ color: COLORS.muted }}
          >
            Find interesting people, build meaningful connections,
            and start conversations that matter.
          </p>
        </motion.div>

        {/* SEARCH BAR */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-2xl mx-auto mt-9"
        >
          <div
            className="flex items-center gap-3 p-2 pl-5 rounded-2xl border shadow-sm"
            style={{
              background: COLORS.card,
              borderColor: COLORS.border
            }}
          >
            <Search
              size={21}
              color={COLORS.darkGreen}
              className="flex-shrink-0"
            />

            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => searchUsers(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  searchUsers(query);
                }
              }}
              placeholder="Search by name or username..."
              className="flex-1 min-w-0 bg-transparent outline-none py-3 text-sm"
              style={{ color: COLORS.text }}
            />

            {query && (
              <button
                type="button"
                onClick={clearSearch}
                className="p-2 rounded-lg transition-colors"
                style={{ color: COLORS.muted }}
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}

            <button
              type="button"
              onClick={() => searchUsers(query)}
              disabled={loading || query.trim().length < 2}
              className="px-5 py-3 rounded-xl text-sm font-bold disabled:opacity-50"
              style={{
                background: COLORS.green,
                color: "#263328"
              }}
            >
              Search
            </button>
          </div>

          <p
            className="text-xs mt-3 text-center"
            style={{ color: COLORS.muted }}
          >
            Search with at least 2 characters.
          </p>
        </motion.div>

        {/* STATUS MESSAGES */}

        <div className="max-w-2xl mx-auto mt-5 space-y-3">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-xl p-4 text-sm"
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
                className="rounded-xl p-4 text-sm flex items-center gap-2"
                style={{
                  background: "#E0EDD9",
                  color: COLORS.darkGreen,
                  border: "1px solid #C5DDBB"
                }}
              >
                <Check size={17} />
                {success}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RESULTS HEADER */}

        <div className="mt-12 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p
              className="text-xs font-bold uppercase tracking-[0.18em] mb-2"
              style={{ color: COLORS.darkGreen }}
            >
              People you may like
            </p>

            <h2 className="text-2xl font-bold">
              {query.trim().length >= 2
                ? "Search results"
                : "Explore people"}
            </h2>
          </div>

          {users.length > 0 && !loading && (
            <span
              className="text-sm font-medium"
              style={{ color: COLORS.muted }}
            >
              {users.length} {users.length === 1 ? "person" : "people"} found
            </span>
          )}
        </div>

        {/* LOADING */}

        {loading && (
          <div className="py-16 flex flex-col items-center">
            <LoaderCircle
              size={32}
              className="animate-spin"
              color={COLORS.darkGreen}
            />
            <p
              className="mt-4 text-sm"
              style={{ color: COLORS.muted }}
            >
              Finding people for you...
            </p>
          </div>
        )}

        {/* USER RESULTS */}

        {!loading && users.length > 0 && (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <AnimatePresence>
              {users.map((user, index) => (
                <UserCard
                  key={user._id}
                  user={user}
                  index={index}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* EMPTY STATES */}

        {!loading && query.trim().length < 2 && (
          <div
            className="rounded-3xl border border-dashed p-10 sm:p-14 text-center"
            style={{
              background: COLORS.surface,
              borderColor: COLORS.border
            }}
          >
            <div
              className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-5"
              style={{ background: COLORS.greenSoft }}
            >
              <Users size={29} color={COLORS.darkGreen} />
            </div>

            <h3 className="text-xl font-bold">
              Your next connection is out there.
            </h3>

            <p
              className="text-sm mt-3 max-w-md mx-auto leading-6"
              style={{ color: COLORS.muted }}
            >
              Search for a name or username to find people
              and grow your network.
            </p>
          </div>
        )}

        {!loading &&
          query.trim().length >= 2 &&
          users.length === 0 &&
          !error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border border-dashed p-12 text-center"
              style={{
                background: COLORS.surface,
                borderColor: COLORS.border
              }}
            >
              <div
                className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-5"
                style={{ background: COLORS.greenSoft }}
              >
                <UserRound size={28} color={COLORS.darkGreen} />
              </div>

              <h3 className="text-xl font-bold">
                No people found
              </h3>

              <p
                className="text-sm mt-3"
                style={{ color: COLORS.muted }}
              >
                Try another name or username.
              </p>

              <button
                type="button"
                onClick={clearSearch}
                className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
                style={{
                  background: COLORS.green,
                  color: "#263328"
                }}
              >
                <RefreshCw size={16} />
                Clear search
              </button>
            </motion.div>
          )}

        {/* FOOTER */}

        <footer
          className="mt-16 pt-8 border-t text-center"
          style={{ borderColor: COLORS.border }}
        >
          <div className="flex justify-center mb-3">
            <Leaf size={22} color={COLORS.darkGreen} />
          </div>

          <h3 className="text-lg font-bold">
            Good connections. Better conversations.
          </h3>

          <p
            className="text-sm mt-2"
            style={{ color: COLORS.muted }}
          >
            Your community grows one connection at a time.
          </p>
        </footer>
      </div>
    </div>
  );
}
