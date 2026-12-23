
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  MessageCircle,
  Video,
  Users,
  ShieldCheck,
  Search,
  Phone,
  MoreHorizontal,
  Paperclip,
  Smile,
  Send,
  CheckCheck,
  Sparkles,
  Menu,
  X,
  Heart,
  Zap,
  Globe,
  Mic,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

const people = [
  {
    name: "Olivia Parker",
    initials: "OP",
    color: "from-orange-300 to-rose-400",
    message: "See you soon! ✨",
    time: "Now",
  },
  {
    name: "Noah Kim",
    initials: "NK",
    color: "from-cyan-300 to-blue-500",
    message: "That sounds amazing!",
    time: "2m",
  },
  {
    name: "Sophia Miller",
    initials: "SM",
    color: "from-violet-300 to-fuchsia-400",
    message: "Sent you a photo",
    time: "5m",
  },
];

function Avatar({ initials, color, size = "h-11 w-11" }) {
  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${color} font-bold text-[#182323] ring-2 ring-[#111918]`}
    >
      {initials}
    </div>
  );
}

function FloatingElement({ children, className, delay = 0 }) {
  return (
    <motion.div
      animate={{ y: [0, -13, 0], rotate: [0, 4, 0] }}
      transition={{
        duration: 5,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function RevealText({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 65, filter: "blur(12px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{ duration: 0.9, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ChatWindow() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#192523] shadow-[0_45px_120px_rgba(0,0,0,.55)]">
      <div className="flex items-center justify-between border-b border-white/[.07] bg-[#202D29] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#B8F28B] text-[#16251C]">
            <MessageCircle size={20} />
          </div>
          <div>
            <p className="font-bold text-white">ChatSphere</p>
            <p className="text-[10px] text-[#9BAAA2]">Always connected</p>
          </div>
        </div>
        <MoreHorizontal className="text-[#A6B8AE]" />
      </div>

      <div className="grid grid-cols-[88px_1fr] sm:grid-cols-[125px_1fr]">
        <div className="border-r border-white/[.07] bg-[#151F1D] p-3">
          <p className="mb-5 text-[9px] uppercase tracking-[.2em] text-[#82948B]">
            Chats
          </p>
          {people.map((person, index) => (
            <div
              key={person.name}
              className={`mb-4 flex flex-col items-center gap-2 rounded-xl p-2 sm:flex-row ${
                index === 0 ? "bg-[#B8F28B]/10" : ""
              }`}
            >
              <Avatar
                initials={person.initials}
                color={person.color}
                size="h-9 w-9"
              />
              <div className="hidden min-w-0 sm:block">
                <p className="text-[10px] font-semibold text-white">
                  {person.name.split(" ")[0]}
                </p>
                <p className="text-[9px] text-[#82948B]">Online</p>
              </div>
            </div>
          ))}
        </div>

        <div className="min-w-0 p-3 sm:p-5">
          <div className="mb-7 flex items-center gap-3 border-b border-white/[.07] pb-4">
            <Avatar initials="OP" color="from-orange-300 to-rose-400" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-white">Olivia Parker</p>
              <p className="text-[10px] text-[#B8F28B]">● Online now</p>
            </div>
            <Phone size={16} className="text-[#A6B8AE]" />
            <Video size={17} className="text-[#A6B8AE]" />
          </div>

          <div className="space-y-5">
            <div>
              <p className="mb-2 text-[9px] text-[#82948B]">10:42 AM</p>
              <div className="max-w-[95%] rounded-2xl rounded-tl-sm bg-[#2B3B35] p-3 text-[11px] leading-5 text-[#E1EAE3]">
                Hey! How's your day going? 🌿
              </div>
            </div>

            <div className="ml-auto max-w-[90%]">
              <p className="mb-2 text-right text-[9px] text-[#82948B]">
                10:43 AM
              </p>
              <div className="rounded-2xl rounded-tr-sm bg-[#B8F28B] p-3 text-[11px] leading-5 text-[#1A2B1D]">
                Pretty good! Just found something cool.
              </div>
              <div className="mt-1 flex justify-end">
                <CheckCheck size={13} className="text-[#B8F28B]" />
              </div>
            </div>

            <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[#2B3B35] p-3 text-[11px] text-[#E1EAE3]">
              Show me! 👀
            </div>
          </div>

          <div className="mt-8 flex items-center gap-2 rounded-xl border border-white/10 bg-[#111A18] px-3 py-3">
            <Paperclip size={14} className="text-[#91A49A]" />
            <span className="flex-1 text-[10px] text-[#82948B]">
              Write something...
            </span>
            <Smile size={14} className="text-[#91A49A]" />
            <div className="rounded-lg bg-[#B8F28B] p-2 text-[#19291C]">
              <Send size={12} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExplodingChat() {
  const { scrollYProgress } = useScroll();

  const leftX = useTransform(scrollYProgress, [0.05, 0.32], [0, -180]);
  const rightX = useTransform(scrollYProgress, [0.05, 0.32], [0, 180]);
  const leftRotate = useTransform(scrollYProgress, [0.05, 0.32], [0, -17]);
  const rightRotate = useTransform(scrollYProgress, [0.05, 0.32], [0, 17]);
  const topY = useTransform(scrollYProgress, [0.05, 0.32], [0, -150]);
  const bottomY = useTransform(scrollYProgress, [0.05, 0.32], [0, 150]);
  const opacity = useTransform(scrollYProgress, [0.05, 0.16, 0.32], [1, 1, 0]);

  return (
    <div className="relative mx-auto flex h-[430px] w-full max-w-[620px] items-center justify-center sm:h-[550px] [perspective:1400px]">
      <motion.div
        style={{ x: leftX, rotate: leftRotate, opacity }}
        className="absolute left-0 top-[18%] z-20 w-[44%] rounded-[25px] border border-white/10 bg-[#202D29] p-4 shadow-2xl sm:p-6"
      >
        <p className="mb-4 text-[10px] uppercase tracking-[.2em] text-[#91A49A]">
          Your people
        </p>
        <div className="space-y-4">
          {people.slice(0, 2).map((person) => (
            <div key={person.name} className="flex items-center gap-2">
              <Avatar
                initials={person.initials}
                color={person.color}
                size="h-8 w-8"
              />
              <div className="min-w-0">
                <p className="truncate text-[10px] font-semibold text-white">
                  {person.name}
                </p>
                <p className="text-[9px] text-[#91A49A]">Online</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        style={{ x: rightX, rotate: rightRotate, opacity }}
        className="absolute right-0 top-[27%] z-20 w-[45%] rounded-[25px] border border-white/10 bg-[#26362F] p-4 shadow-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="rounded-xl bg-[#B8F28B]/15 p-3 text-[#B8F28B]">
            <Video size={20} />
          </div>
          <span className="rounded-full bg-[#B8F28B]/10 px-3 py-1 text-[9px] text-[#B8F28B]">
            LIVE
          </span>
        </div>
        <p className="text-sm font-bold text-white sm:text-lg">Face to face.</p>
        <p className="mt-2 text-[10px] text-[#91A49A]">One tap away.</p>
        <div className="mt-5 flex -space-x-2">
          {people.map((person) => (
            <Avatar
              key={person.name}
              initials={person.initials}
              color={person.color}
              size="h-7 w-7"
            />
          ))}
        </div>
      </motion.div>

      <motion.div
        style={{ y: topY, opacity }}
        className="absolute left-[25%] top-0 z-30 rounded-2xl border border-white/10 bg-[#B8F28B] px-5 py-3 text-xs font-bold text-[#1B2A1D] shadow-xl"
      >
        <CheckCheck className="mr-2 inline" size={15} />
        Message delivered
      </motion.div>

      <motion.div
        style={{ y: bottomY, opacity }}
        className="absolute bottom-0 right-[18%] z-30 rounded-2xl border border-white/10 bg-[#26362F] p-4 text-white shadow-xl"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#F69A7B]/15 p-3 text-[#F69A7B]">
            <Heart size={18} />
          </div>
          <div>
            <p className="text-xs font-bold">Stay connected</p>
            <p className="mt-1 text-[9px] text-[#91A49A]">Every moment matters</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        style={{ opacity }}
        className="absolute z-10 w-[65%] sm:w-[72%]"
      >
        <motion.div
          animate={{ rotateY: [-5, 0, -5], rotateX: [3, 0, 3], y: [0, -8, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <ChatWindow />
        </motion.div>
      </motion.div>
    </div>
  );
}

function FeatureVisual({ icon: Icon, title, number, color, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 90, rotateX: 12 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease }}
      whileHover={{ y: -9 }}
      className="group relative min-h-[330px] overflow-hidden rounded-[30px] border border-white/[.08] bg-[#1A2621] p-7 shadow-[0_25px_80px_rgba(0,0,0,.2)] sm:p-9"
    >
      <div
        className="absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-15 blur-[90px] transition duration-700 group-hover:opacity-30"
        style={{ background: color }}
      />

      <div className="relative flex items-center justify-between">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ color, background: `${color}18` }}
        >
          <Icon size={25} />
        </div>
        <span className="text-sm text-[#72857B]">{number}</span>
      </div>

      <div className="relative mt-16">
        <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {title}
        </h3>
        <p className="mt-3 max-w-sm text-sm leading-7 text-[#9BAAA2]">
          {children}
        </p>
      </div>

      <ArrowUpRight
        className="absolute bottom-8 right-8 text-[#9BAAA2] transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
        size={22}
      />
    </motion.div>
  );
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();

  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.82]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0.25]);
  const titleY = useTransform(scrollYProgress, [0, 0.18], [0, -100]);
  const orbRotate = useTransform(scrollYProgress, [0, 1], [0, 180]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#101714] font-sans text-[#F4F5EF] selection:bg-[#B8F28B]/30">
      <style>{`
        html { scroll-behavior: smooth; }

        .landing-grid {
          background-image: radial-gradient(rgba(184,242,139,.12) .8px, transparent .8px);
          background-size: 27px 27px;
          mask-image: linear-gradient(to bottom, black, transparent 80%);
        }

        .hero-glow {
          background:
            radial-gradient(ellipse at 20% 20%, rgba(184,242,139,.13), transparent 40%),
            radial-gradient(ellipse at 80% 35%, rgba(246,154,123,.10), transparent 35%),
            #101714;
        }

        .sphere {
          background:
            radial-gradient(circle at 30% 25%, #fff 0%, #E9FFD1 3%, transparent 9%),
            radial-gradient(circle at 35% 30%, #E4FFB9, #B8F28B 25%, #6A9B59 55%, #233C2A 82%);
          box-shadow:
            inset -25px -30px 50px rgba(0,0,0,.5),
            inset 12px 12px 30px rgba(255,255,255,.4),
            0 30px 80px rgba(184,242,139,.17);
        }

        .glass {
          background: linear-gradient(145deg, rgba(255,255,255,.1), rgba(255,255,255,.025));
          border: 1px solid rgba(255,255,255,.12);
          backdrop-filter: blur(20px);
          box-shadow: 0 25px 70px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.1);
        }

        .outline-text {
          color: transparent;
          -webkit-text-stroke: 1px rgba(244,245,239,.45);
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="fixed left-0 top-0 z-[100] h-[3px] w-full origin-left bg-gradient-to-r from-[#B8F28B] via-[#F69A7B] to-[#E9C6FF]"
      />

      <div className="hero-glow pointer-events-none absolute inset-0" />
      <div className="landing-grid pointer-events-none absolute inset-0 opacity-40" />

      {/* NAVIGATION */}
      <header className="relative z-50 mx-auto flex max-w-[1450px] items-center justify-between px-6 py-5 lg:px-12">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B8F28B] text-[#17261B] shadow-[0_10px_30px_rgba(184,242,139,.2)]">
            <MessageCircle size={23} />
          </div>
          <span className="text-xl font-bold tracking-tight">
            ChatSphere<span className="text-[#B8F28B]">.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-9 text-sm text-[#A7B4AA] md:flex">
          <a href="#home" className="transition hover:text-[#B8F28B]">Home</a>
          <a href="#features" className="transition hover:text-[#B8F28B]">Explore</a>
          <a href="#experience" className="transition hover:text-[#B8F28B]">Experience</a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="rounded-full px-5 py-3 text-sm text-[#D6DED4] transition hover:bg-white/5"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="flex items-center gap-2 rounded-full bg-[#B8F28B] px-6 py-3 text-sm font-bold text-[#17261B] transition hover:-translate-y-1 hover:bg-[#D2FFAD]"
          >
            Join ChatSphere <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-xl border border-white/10 bg-white/5 p-2 md:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-40 mx-5 rounded-2xl border border-white/10 bg-[#1A2621] p-6 shadow-xl md:hidden"
        >
          <div className="flex flex-col gap-5 text-sm">
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#features" onClick={() => setMenuOpen(false)}>Explore</a>
            <a href="#experience" onClick={() => setMenuOpen(false)}>Experience</a>
            <Link to="/login">Log in</Link>
            <Link to="/register" className="font-bold text-[#B8F28B]">
              Create account <ArrowRight className="inline" size={15} />
            </Link>
          </div>
        </motion.div>
      )}

      <main className="relative z-10">
        {/* HERO */}
        <section
          id="home"
          className="relative mx-auto grid min-h-[850px] max-w-[1450px] items-center gap-10 px-6 pb-24 pt-20 lg:grid-cols-2 lg:px-12 lg:pt-10"
        >
          <motion.div style={{ y: titleY, opacity: heroOpacity }} className="relative z-20">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease }}
              className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#B8F28B]/20 bg-[#B8F28B]/[.07] px-4 py-2 text-[10px] font-bold tracking-[.2em] text-[#B8F28B]"
            >
              <Sparkles size={14} /> A NEW WAY TO CONNECT
            </motion.div>

            <motion.h1
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.13 } },
              }}
              className="text-[clamp(4rem,8vw,7.6rem)] font-semibold leading-[.88] tracking-[-.075em]"
            >
              {["Closer.", "Without", "distance."].map((word, index) => (
                <motion.span
                  key={word}
                  variants={{
                    hidden: { opacity: 0, y: 100, rotateX: -80 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      rotateX: 0,
                      transition: { duration: 1, ease },
                    },
                  }}
                  className={`block ${index === 1 ? "outline-text" : ""} ${
                    index === 2 ? "text-[#B8F28B]" : ""
                  }`}
                >
                  {word}
                </motion.span>
              ))}
            </motion.h1>

            <RevealText className="mt-9 max-w-sm text-base leading-7 text-[#9BAAA2]">
              Your people. Your moments. One beautiful space.
            </RevealText>

            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/register"
                className="group flex items-center gap-4 rounded-full bg-[#B8F28B] py-3 pl-7 pr-3 text-sm font-bold text-[#17261B] shadow-[0_15px_40px_rgba(184,242,139,.15)] transition hover:-translate-y-1 hover:bg-[#D2FFAD]"
              >
                Get started
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#17261B] text-[#B8F28B] transition group-hover:translate-x-1">
                  <ArrowRight size={17} />
                </span>
              </Link>
              <a href="#features" className="text-sm text-[#A7B4AA] transition hover:text-white">
                Discover more ↓
              </a>
            </motion.div>
          </motion.div>

          <motion.div style={{ scale: heroScale }} className="relative flex min-h-[500px] items-center justify-center">
            <motion.div
              style={{ rotate: orbRotate }}
              className="absolute h-[390px] w-[390px] rounded-full border border-[#B8F28B]/15 sm:h-[520px] sm:w-[520px]"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 65, repeat: Infinity, ease: "linear" }}
              className="absolute h-[310px] w-[310px] rounded-full border border-dashed border-[#F69A7B]/20 sm:h-[430px] sm:w-[430px]"
            />

            <FloatingElement className="sphere absolute left-[7%] top-[4%] h-24 w-24 rounded-full sm:h-36 sm:w-36" />
            <FloatingElement delay={1} className="absolute bottom-[4%] right-[5%] h-14 w-14 rounded-[18px] border border-white/20 bg-gradient-to-br from-[#FFD2BC] to-[#E77D6C] shadow-[0_20px_45px_rgba(246,154,123,.25)]" />

            <div className="relative z-10 w-full">
              <ChatWindow />
            </div>

            <FloatingElement delay={0.5} className="glass absolute -bottom-1 left-0 z-20 hidden rounded-2xl p-4 lg:block">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#B8F28B]/15 p-3 text-[#B8F28B]">
                  <Zap size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Instant messages</p>
                  <p className="mt-1 text-[10px] text-[#9BAAA2]">Every moment, live.</p>
                </div>
              </div>
            </FloatingElement>
          </motion.div>
        </section>

        {/* EXPLODING SCROLL SECTION */}
        <section className="relative min-h-[800px] overflow-hidden border-y border-white/[.07]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(184,242,139,.08),transparent_55%)]" />

          <div className="sticky top-0 flex min-h-[750px] flex-col items-center justify-center px-5 text-center">
            <RevealText className="relative z-40">
              <p className="mb-5 text-[10px] font-bold uppercase tracking-[.4em] text-[#B8F28B]">
                Beyond messaging
              </p>
              <h2 className="text-5xl font-semibold leading-none tracking-[-.06em] sm:text-7xl lg:text-8xl">
                Connection
                <span className="block text-[#B8F28B]">in motion.</span>
              </h2>
            </RevealText>

            <div className="mt-10 w-full">
              <ExplodingChat />
            </div>

            <p className="relative z-40 mt-4 text-xs tracking-wide text-[#82948B]">
              Scroll to see the pieces come together ↓
            </p>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="mx-auto max-w-[1450px] px-6 py-32 lg:px-12">
          <div className="mb-16">
            <RevealText>
              <p className="mb-5 text-xs font-bold uppercase tracking-[.35em] text-[#F69A7B]">
                Everything in one place
              </p>
              <h2 className="max-w-3xl text-5xl font-semibold leading-[.98] tracking-[-.06em] sm:text-7xl">
                Less noise.
                <span className="block text-[#82948B]">More meaning.</span>
              </h2>
            </RevealText>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <FeatureVisual
              number="01"
              icon={MessageCircle}
              title="Talk freely."
              color="#B8F28B"
            >
              Real-time conversations, reactions and replies.
            </FeatureVisual>

            <FeatureVisual
              number="02"
              icon={Video}
              title="See each other."
              color="#F69A7B"
            >
              Voice and video calls, just a tap away.
            </FeatureVisual>

            <FeatureVisual
              number="03"
              icon={Users}
              title="Find your people."
              color="#C9AEFF"
            >
              Discover people and build real connections.
            </FeatureVisual>

            <FeatureVisual
              number="04"
              icon={ShieldCheck}
              title="Your own space."
              color="#7BD7D3"
            >
              A personal space for your conversations.
            </FeatureVisual>
          </div>
        </section>

        {/* CONNECTION EXPERIENCE */}
        <section
          id="experience"
          className="relative overflow-hidden border-y border-white/[.07] bg-[#18231E]"
        >
          <div className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-[#B8F28B]/10 blur-[140px]" />
          <div className="pointer-events-none absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-[#F69A7B]/10 blur-[140px]" />

          <div className="relative mx-auto grid max-w-[1450px] items-center gap-14 px-6 py-32 lg:grid-cols-2 lg:px-12">
            <div>
              <RevealText>
                <p className="mb-5 text-xs font-bold uppercase tracking-[.35em] text-[#B8F28B]">
                  Make it personal
                </p>
                <h2 className="text-5xl font-semibold leading-[.98] tracking-[-.06em] sm:text-7xl">
                  People
                  <span className="block text-[#82948B]">over pixels.</span>
                </h2>
              </RevealText>

              <RevealText className="mt-8 max-w-sm text-sm leading-7 text-[#9BAAA2]">
                Find new connections. Share your moments. Stay close, wherever life takes you.
              </RevealText>

              <Link
                to="/register"
                className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#B8F28B] px-7 py-4 text-sm font-bold text-[#17261B] transition hover:-translate-y-1 hover:bg-[#D2FFAD]"
              >
                Find your people <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="relative mx-auto w-full max-w-[520px] [perspective:1000px]">
              <FloatingElement className="absolute -right-2 top-0 z-20 rounded-2xl border border-white/10 bg-[#27372F] p-4 shadow-xl sm:-right-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#B8F28B]/15 p-3 text-[#B8F28B]">
                    <Globe size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Discover</p>
                    <p className="mt-1 text-[10px] text-[#91A49A]">New connections</p>
                  </div>
                </div>
              </FloatingElement>

              <motion.div
                initial={{ opacity: 0, rotateY: -20, y: 70 }}
                whileInView={{ opacity: 1, rotateY: 0, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease }}
                whileHover={{ rotateY: -4, rotateX: 3, y: -6 }}
                className="rounded-[30px] border border-white/10 bg-[#202D27] p-5 shadow-[0_40px_100px_rgba(0,0,0,.35)] sm:p-8"
              >
                <div className="mb-7 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">Your connections</p>
                    <p className="mt-1 text-[10px] text-[#82948B]">A little hello goes a long way.</p>
                  </div>
                  <div className="rounded-xl bg-[#B8F28B]/10 p-3 text-[#B8F28B]">
                    <Users size={19} />
                  </div>
                </div>

                {people.map((person, index) => (
                  <motion.div
                    key={person.name}
                    whileHover={{ x: 6, backgroundColor: "rgba(184,242,139,.07)" }}
                    className="mb-3 flex items-center gap-4 rounded-2xl border border-white/[.06] bg-white/[.025] p-4"
                  >
                    <Avatar initials={person.initials} color={person.color} size="h-12 w-12" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">{person.name}</p>
                      <p className="mt-1 truncate text-xs text-[#82948B]">{person.message}</p>
                    </div>
                    <span className="text-[10px] text-[#82948B]">{person.time}</span>
                    <span className="h-2 w-2 rounded-full bg-[#B8F28B]" />
                  </motion.div>
                ))}

                <div className="mt-6 rounded-2xl bg-gradient-to-r from-[#B8F28B]/10 to-[#F69A7B]/10 p-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#B8F28B]/15 p-3 text-[#B8F28B]">
                      <Mic size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Start something real.</p>
                      <p className="mt-1 text-[10px] text-[#9BAAA2]">Your next conversation awaits.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="relative mx-auto max-w-[1450px] px-6 py-32 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 70, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1, ease }}
            className="glass relative overflow-hidden rounded-[35px] px-7 py-24 text-center sm:px-16"
          >
            <FloatingElement className="absolute -left-10 top-10 h-24 w-24 rounded-full bg-[#B8F28B]/20 blur-2xl" />
            <FloatingElement delay={1} className="absolute -right-10 bottom-10 h-32 w-32 rounded-full bg-[#F69A7B]/20 blur-2xl" />

            <div className="relative">
              <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B8F28B] text-[#17261B] shadow-[0_15px_35px_rgba(184,242,139,.2)]">
                <Sparkles size={26} />
              </div>

              <p className="mb-6 text-[10px] font-bold uppercase tracking-[.4em] text-[#B8F28B]">
                This is your space
              </p>

              <h2 className="mx-auto max-w-4xl text-5xl font-semibold leading-[.95] tracking-[-.065em] sm:text-7xl">
                The world feels
                <span className="block text-[#B8F28B]">closer here.</span>
              </h2>

              <p className="mx-auto mt-7 max-w-sm text-sm leading-7 text-[#9BAAA2]">
                Your people are one conversation away.
              </p>

              <Link
                to="/register"
                className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#B8F28B] px-8 py-4 text-sm font-bold text-[#17261B] shadow-[0_15px_35px_rgba(184,242,139,.15)] transition hover:-translate-y-1 hover:bg-[#D2FFAD]"
              >
                Create your account <ArrowUpRight size={17} />
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/[.07] bg-[#101714]">
        <div className="mx-auto flex max-w-[1450px] flex-col items-center justify-between gap-5 px-6 py-9 text-xs text-[#82948B] sm:flex-row lg:px-12">
          <Link to="/" className="text-lg font-bold text-white">
            ChatSphere<span className="text-[#B8F28B]">.</span>
          </Link>
          <p>Stay close. Stay connected.</p>
          <p>© {new Date().getFullYear()} ChatSphere.</p>
        </div>
      </footer>
    </div>
  );
}
