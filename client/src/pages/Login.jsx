
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Mail,
  Lock,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  Zap,
  MoveRight,
  Check
} from "lucide-react";

import API from "../service/api";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await API.post("/auth/login", {
        email,
        password
      });

      const token = response.data?.token;
      const user = response.data?.user;

      if (!token || !user) {
        throw new Error(
          "Login response is missing the authentication token or user information."
        );
      }

      // Save authentication only in this tab.
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));

      // Remove old shared authentication data.
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Update Axios authorization header.
      API.defaults.headers.common.Authorization = `Bearer ${token}`;

      // Check profile completion.
      const completed =
        user.isProfileComplete === true ||
        user.profileCompleted === true;

      if (completed) {
        navigate("/messages", { replace: true });
      } else {
        navigate("/profile-setup", { replace: true });
      }

    } catch (err) {
      console.error("Login error:", err);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (err.code === "ERR_NETWORK"
          ? "Cannot connect to the server. Check your backend tunnel."
          : err.message) ||
        "Login failed. Please try again.";

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#101714] text-[#F3F4E9] selection:bg-[#B8F28B] selection:text-[#101714]">

      {/* Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#B8F28B]/10 blur-[130px]" />
        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-[#F69A7B]/10 blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "65px 65px"
          }}
        />
      </div>

      {/* Navbar */}
      <nav className="relative z-20 flex items-center justify-between px-6 py-6 sm:px-10 lg:px-16">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F28B] text-[#101714]">
            <MessageCircle size={21} strokeWidth={2.5} />
          </div>

          <span className="text-xl font-bold tracking-tight">
            Chat<span className="text-[#B8F28B]">Sphere</span>
          </span>
        </Link>

        <Link
          to="/register"
          className="group flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-white/75 transition hover:border-[#B8F28B]/60 hover:text-[#B8F28B]"
        >
          Create account
          <ArrowUpRight
            size={16}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </nav>

      {/* Main */}
      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-100px)] max-w-[1400px] items-center gap-12 px-6 py-10 sm:px-10 lg:grid-cols-2 lg:gap-20 lg:px-16">

        {/* Left side */}
        <motion.div
          initial={{ opacity: 0, x: -35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="hidden lg:block"
        >
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#B8F28B]/20 bg-[#B8F28B]/5 px-4 py-2 text-xs font-medium tracking-wide text-[#B8F28B]">
            <Sparkles size={14} />
            YOUR SPACE. YOUR PEOPLE.
          </div>

          <h1 className="max-w-xl text-6xl font-semibold leading-[1.08] tracking-[-0.055em] xl:text-7xl">
            Good to have
            <br />
            you <span className="text-[#B8F28B]">back.</span>
          </h1>

          <p className="mt-7 max-w-md text-base leading-8 text-white/45">
            Pick up where you left off. Your conversations, connections
            and people are just one sign-in away.
          </p>

          {/* Visual card */}
          <motion.div
            initial={{ opacity: 0, y: 35, rotate: -2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: 0.35, duration: 0.8 }}
            className="relative mt-14 max-w-[470px]"
          >
            <div className="absolute -inset-5 rounded-[35px] bg-[#B8F28B]/5 blur-2xl" />

            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#1A241F] p-6 shadow-2xl shadow-black/30">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F28B] text-[#101714]">
                    <MessageCircle size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">Your conversations</p>
                    <p className="mt-1 text-xs text-white/35">
                      A little closer, every day
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-[#B8F28B]/10 px-3 py-1 text-[10px] text-[#B8F28B]">
                  PRIVATE SPACE
                </span>
              </div>

              <div className="space-y-5 py-6">
                {[
                  {
                    name: "Alex Morgan",
                    message: "Hey! Good to see you again.",
                    time: "Now",
                    initial: "A",
                    color: "bg-[#F69A7B]/20 text-[#F69A7B]",
                    online: true
                  },
                  {
                    name: "Sam Wilson",
                    message: "Let's catch up soon!",
                    time: "2m",
                    initial: "S",
                    color: "bg-[#B8F28B]/15 text-[#B8F28B]"
                  },
                  {
                    name: "Jordan Lee",
                    message: "Sent you a message",
                    time: "1h",
                    initial: "J",
                    color: "bg-[#A6A5F7]/15 text-[#A6A5F7]"
                  }
                ].map((person) => (
                  <div key={person.name} className="flex items-center gap-3">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold ${person.color}`}>
                      {person.initial}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{person.name}</p>
                        <span className="text-[10px] text-white/30">
                          {person.time}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-white/40">
                        {person.message}
                      </p>
                    </div>

                    {person.online && (
                      <span className="h-2 w-2 rounded-full bg-[#B8F28B]" />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-white/[0.04] p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={17} className="text-[#B8F28B]" />
                  <span className="text-xs text-white/55">
                    Your space stays yours.
                  </span>
                </div>

                <Zap size={17} className="text-[#F69A7B]" />
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-8 -top-8 flex items-center gap-2 rounded-2xl border border-white/10 bg-[#222E27] px-4 py-3 shadow-xl"
            >
              <span className="h-2 w-2 rounded-full bg-[#B8F28B]" />
              <span className="text-xs text-white/75">
                You're connected
              </span>
            </motion.div>
          </motion.div>

          <p className="mt-10 text-xs tracking-wide text-white/25">
            CONNECT • COMMUNICATE • STAY CLOSE
          </p>
        </motion.div>

        {/* Login form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.15 }}
          className="mx-auto w-full max-w-[480px]"
        >
          <div className="mb-8 lg:hidden">
            <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#B8F28B] text-[#101714]">
              <MessageCircle size={23} />
            </div>

            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#B8F28B]">
              WELCOME BACK
            </p>

            <h1 className="text-4xl font-semibold tracking-tight">
              Good to have you back.
            </h1>
          </div>

          <div className="rounded-[30px] border border-white/10 bg-[#18211C]/85 p-7 shadow-2xl shadow-black/25 backdrop-blur-2xl sm:p-10">
            <div className="mb-9">
              <div className="mb-4 hidden h-11 w-11 items-center justify-center rounded-xl bg-[#B8F28B]/10 text-[#B8F28B] lg:flex">
                <Lock size={20} />
              </div>

              <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#B8F28B]">
                SIGN IN TO CHATSPHERE
              </p>

              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Welcome back<span className="text-[#B8F28B]">.</span>
              </h2>

              <p className="mt-3 text-sm leading-6 text-white/40">
                Enter your details to continue your conversations.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-medium text-white/65"
                >
                  Email address
                </label>

                <div
                  className={`flex items-center gap-3 rounded-2xl border px-4 transition-all duration-300 ${
                    focused === "email"
                      ? "border-[#B8F28B]/70 bg-[#B8F28B]/[0.04] shadow-[0_0_25px_rgba(184,242,139,0.06)]"
                      : "border-white/10 bg-white/[0.035] hover:border-white/20"
                  }`}
                >
                  <Mail
                    size={18}
                    className={focused === "email" ? "text-[#B8F28B]" : "text-white/30"}
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setFocused("email")}
                    onBlur={() => setFocused("")}
                    required
                    className="h-14 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25"
                  />

                  {formData.email.trim() && (
                    <Check size={16} className="shrink-0 text-[#B8F28B]" />
                  )}
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-xs font-medium text-white/65"
                >
                  Password
                </label>

                <div
                  className={`flex items-center gap-3 rounded-2xl border px-4 transition-all duration-300 ${
                    focused === "password"
                      ? "border-[#B8F28B]/70 bg-[#B8F28B]/[0.04] shadow-[0_0_25px_rgba(184,242,139,0.06)]"
                      : "border-white/10 bg-white/[0.035] hover:border-white/20"
                  }`}
                >
                  <Lock
                    size={18}
                    className={focused === "password" ? "text-[#B8F28B]" : "text-white/30"}
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setFocused("password")}
                    onBlur={() => setFocused("")}
                    required
                    className="h-14 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="shrink-0 text-white/35 transition hover:text-[#B8F28B]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-[#F69A7B]/20 bg-[#F69A7B]/10 px-4 py-3 text-sm text-[#F69A7B]"
                  role="alert"
                >
                  {error}
                </motion.div>
              )}

              {/* Submit */}
              <motion.button
                whileHover={!loading ? { scale: 1.015 } : {}}
                whileTap={!loading ? { scale: 0.98 } : {}}
                type="submit"
                disabled={loading}
                className="group flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#B8F28B] font-semibold text-[#101714] shadow-lg shadow-[#B8F28B]/10 transition hover:bg-[#C8F7A3] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#101714]/25 border-t-[#101714]" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </motion.button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-[10px] tracking-[0.15em] text-white/25">
                NEW TO CHATSPHERE?
              </span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <Link
              to="/register"
              className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-white/10 text-sm font-medium text-white/75 transition hover:border-[#B8F28B]/40 hover:bg-[#B8F28B]/5 hover:text-[#B8F28B]"
            >
              Create your account
              <MoveRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-white/30">
              <ShieldCheck size={14} className="text-[#B8F28B]/70" />
              Secure sign-in to your personal space
            </div>
          </div>

          <div className="mt-7 text-center">
            <Link
              to="/"
              className="text-xs text-white/35 transition hover:text-[#B8F28B]"
            >
              <span className="mr-1">←</span> Back to home
            </Link>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
