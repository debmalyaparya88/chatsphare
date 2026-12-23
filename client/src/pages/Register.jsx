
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
  Check,
  MoveRight,
} from "lucide-react";

import API from "../service/api";

const ease = [0.22, 1, 0.36, 1];

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await API.post("/auth/register", {
        email,
        password,
      });

      const { token, user } = response.data || {};

      if (!token || !user) {
        throw new Error("Invalid server response. Please try again.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      navigate("/profile-setup", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#101714] font-sans text-[#F4F5EF] selection:bg-[#B8F28B]/30">
      <style>{`
        .register-bg {
          background:
            radial-gradient(ellipse at 10% 20%, rgba(184,242,139,.12), transparent 35%),
            radial-gradient(ellipse at 90% 80%, rgba(246,154,123,.10), transparent 35%),
            #101714;
        }

        .register-grid {
          background-image: radial-gradient(rgba(184,242,139,.13) .8px, transparent .8px);
          background-size: 27px 27px;
          mask-image: linear-gradient(to bottom, black, transparent 85%);
        }

        .register-glass {
          background: linear-gradient(145deg, rgba(255,255,255,.09), rgba(255,255,255,.025));
          border: 1px solid rgba(255,255,255,.11);
          backdrop-filter: blur(24px);
          box-shadow: 0 35px 100px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.09);
        }

        .register-input {
          transition: border-color .25s ease, background .25s ease, box-shadow .25s ease;
        }

        .register-input:focus {
          outline: none;
          border-color: rgba(184,242,139,.65);
          background: rgba(184,242,139,.045);
          box-shadow: 0 0 0 4px rgba(184,242,139,.07);
        }

        .register-input::placeholder {
          color: #728078;
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="register-bg pointer-events-none absolute inset-0" />
      <div className="register-grid pointer-events-none absolute inset-0 opacity-40" />

      {/* Decorative elements */}
      <motion.div
        animate={{ y: [0, -25, 0], rotate: [0, 12, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -left-16 top-36 h-52 w-52 rounded-full bg-[#B8F28B]/10 blur-[90px]"
      />

      <motion.div
        animate={{ y: [0, 25, 0], rotate: [0, -12, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-16 bottom-20 h-64 w-64 rounded-full bg-[#F69A7B]/10 blur-[100px]"
      />

      {/* Navbar */}
      <header className="relative z-20 mx-auto flex max-w-[1450px] items-center justify-between px-6 py-6 lg:px-12">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B8F28B] text-[#17261B] shadow-[0_10px_30px_rgba(184,242,139,.2)]">
            <MessageCircle size={23} />
          </div>

          <span className="text-xl font-bold tracking-tight">
            ChatSphere<span className="text-[#B8F28B]">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 text-sm text-[#A7B4AA]">
          <span className="hidden sm:block">Already have an account?</span>
          <Link
            to="/login"
            className="font-bold text-[#B8F28B] transition hover:text-white"
          >
            Log in <ArrowUpRight className="inline" size={15} />
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid min-h-[calc(100vh-90px)] max-w-[1300px] items-center gap-16 px-6 pb-16 pt-8 lg:grid-cols-2 lg:px-12">
        {/* Left visual section */}
        <div className="relative hidden lg:block">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease }}
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#B8F28B]/20 bg-[#B8F28B]/[.07] px-4 py-2 text-[10px] font-bold tracking-[.2em] text-[#B8F28B]">
              <Sparkles size={14} />
              YOUR SPACE STARTS HERE
            </div>

            <h1 className="max-w-xl text-7xl font-semibold leading-[.95] tracking-[-.07em] text-white xl:text-8xl">
              Find your
              <span className="block text-[#B8F28B]">people.</span>
              Feel closer.
            </h1>

            <p className="mt-8 max-w-md text-base leading-8 text-[#9BAAA2]">
              A space for meaningful conversations, new connections and
              moments worth sharing.
            </p>
          </motion.div>

          {/* Floating message card */}
          <motion.div
            initial={{ opacity: 0, y: 50, rotateY: -15 }}
            animate={{ opacity: 1, y: 0, rotateY: 0 }}
            transition={{ delay: 0.3, duration: 1, ease }}
            className="register-glass relative mt-14 max-w-[430px] rounded-[28px] p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B8F28B] text-[#17261B]">
                  <MessageCircle size={21} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Your conversations</p>
                  <p className="text-[10px] text-[#82948B]">A little closer, every day.</p>
                </div>
              </div>

              <span className="h-2 w-2 rounded-full bg-[#B8F28B] shadow-[0_0_12px_#B8F28B]" />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-300 to-rose-400 text-xs font-bold text-[#17261B]">
                  OP
                </div>
                <div className="flex-1 rounded-2xl rounded-tl-sm bg-[#293831] px-4 py-3">
                  <p className="text-xs text-[#E0E9E1]">Hey! How are you today? ✨</p>
                </div>
              </div>

              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#B8F28B] px-4 py-3">
                  <p className="text-xs text-[#17261B]">
                    Doing great! Let's catch up.
                  </p>
                  <div className="mt-2 flex justify-end">
                    <Check size={12} className="text-[#456B35]" />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 text-[10px] text-[#82948B]">
                <span className="flex gap-1">
                  {[0, 1, 2].map((item) => (
                    <motion.span
                      key={item}
                      animate={{ y: [0, -4, 0] }}
                      transition={{
                        duration: 0.7,
                        repeat: Infinity,
                        delay: item * 0.15,
                      }}
                      className="h-1.5 w-1.5 rounded-full bg-[#B8F28B]"
                    />
                  ))}
                </span>
                Someone is typing...
              </div>
            </div>
          </motion.div>

          {/* Floating badges */}
          <motion.div
            animate={{ y: [0, -12, 0], rotate: [0, 3, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-3 top-[36%] flex items-center gap-3 rounded-2xl border border-white/10 bg-[#25342C] p-4 shadow-2xl"
          >
            <div className="rounded-xl bg-[#B8F28B]/15 p-3 text-[#B8F28B]">
              <Zap size={19} />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Real-time</p>
              <p className="text-[10px] text-[#82948B]">Always connected</p>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0], rotate: [0, -3, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-10 left-10 rounded-2xl border border-white/10 bg-[#25342C] p-4 shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#F69A7B]/15 p-3 text-[#F69A7B]">
                <ShieldCheck size={19} />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Your space</p>
                <p className="text-[10px] text-[#82948B]">Your connections</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Registration form */}
        <motion.div
          initial={{ opacity: 0, y: 45, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, ease }}
          className="mx-auto w-full max-w-[490px]"
        >
          <div className="register-glass relative overflow-hidden rounded-[32px] p-7 sm:p-10">
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#B8F28B]/10 blur-[90px]" />

            <div className="relative">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.25em] text-[#B8F28B]">
                    Get started
                  </p>
                  <h2 className="mt-3 text-4xl font-semibold tracking-[-.06em] text-white">
                    Create account<span className="text-[#B8F28B]">.</span>
                  </h2>
                  <p className="mt-3 text-sm text-[#9BAAA2]">
                    Your next conversation starts here.
                  </p>
                </div>

                <div className="hidden h-14 w-14 items-center justify-center rounded-2xl border border-[#B8F28B]/20 bg-[#B8F28B]/10 text-[#B8F28B] sm:flex">
                  <Sparkles size={25} />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs font-semibold text-[#D4DED5]"
                  >
                    Email address
                  </label>

                  <div
                    className={`register-input flex items-center gap-3 rounded-2xl border bg-[#111A16]/80 px-4 ${
                      focused === "email"
                        ? "border-[#B8F28B]/60"
                        : "border-white/10"
                    }`}
                  >
                    <Mail
                      size={18}
                      className={
                        focused === "email"
                          ? "text-[#B8F28B]"
                          : "text-[#82948B]"
                      }
                    />

                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onFocus={() => setFocused("email")}
                      onBlur={() => setFocused("")}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      className="w-full bg-transparent py-4 text-sm text-white outline-none"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-xs font-semibold text-[#D4DED5]"
                  >
                    Password
                  </label>

                  <div
                    className={`register-input flex items-center gap-3 rounded-2xl border bg-[#111A16]/80 px-4 ${
                      focused === "password"
                        ? "border-[#B8F28B]/60"
                        : "border-white/10"
                    }`}
                  >
                    <Lock
                      size={18}
                      className={
                        focused === "password"
                          ? "text-[#B8F28B]"
                          : "text-[#82948B]"
                      }
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      onFocus={() => setFocused("password")}
                      onBlur={() => setFocused("")}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      className="w-full bg-transparent py-4 text-sm text-white outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[#82948B] transition hover:text-[#B8F28B]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-[10px] text-[#82948B]">
                      Use at least 8 characters.
                    </p>

                    <p
                      className={`text-[10px] ${
                        formData.password.length >= 8
                          ? "text-[#B8F28B]"
                          : "text-[#82948B]"
                      }`}
                    >
                      {formData.password.length >= 8
                        ? "Password length OK"
                        : `${formData.password.length}/8`}
                    </p>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-xs leading-5 text-red-300"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Submit */}
                <motion.button
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-between rounded-full bg-[#B8F28B] py-3 pl-7 pr-3 font-bold text-[#17261B] shadow-[0_15px_35px_rgba(184,242,139,.13)] transition hover:bg-[#D2FFAD] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="text-sm">
                    {loading ? "Creating your account..." : "Create my account"}
                  </span>

                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#17261B] text-[#B8F28B] transition group-hover:translate-x-1">
                    {loading ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#B8F28B] border-t-transparent" />
                    ) : (
                      <ArrowRight size={18} />
                    )}
                  </span>
                </motion.button>
              </form>

              <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[10px] text-[#82948B]">OR</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <p className="text-center text-sm text-[#9BAAA2]">
                Already part of ChatSphere?{" "}
                <Link
                  to="/login"
                  className="font-bold text-[#B8F28B] transition hover:text-white"
                >
                  Log in <MoveRight className="inline" size={14} />
                </Link>
              </p>

              <div className="mt-8 flex items-center justify-center gap-2 text-[10px] text-[#718078]">
                <ShieldCheck size={14} className="text-[#B8F28B]" />
                Your conversations. Your space.
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-[10px] text-[#718078]">
            © {new Date().getFullYear()} ChatSphere. Made for connection.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
