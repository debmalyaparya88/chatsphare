
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Camera,
  Upload,
  User,
  AtSign,
  Check,
  ArrowRight,
  Sparkles,
  Lightbulb,
  ShieldCheck,
  Sun,
  Moon,
  X,
  MessageCircle
} from "lucide-react";

import API from "../service/api";

function ProfileSetup() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    bio: "",
    profilePicture: ""
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lampOn, setLampOn] = useState(true);
  const [focused, setFocused] = useState("");

  // Create and clean up local image preview.
  useEffect(() => {
    if (!selectedImage) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(selectedImage);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [selectedImage]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "username"
          ? value.replace(/[^a-zA-Z0-9_]/g, "").toLowerCase()
          : value
    }));

    if (error) setError("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setError("");
  };

  const removeImage = () => {
    setSelectedImage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    // Only use this tab's authentication.
    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if (!formData.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!formData.username.trim()) {
      setError("Please choose a username.");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      setError(
        "Username can only contain letters, numbers and underscores."
      );
      return;
    }

    setLoading(true);

    try {
      let profilePicture = formData.profilePicture;

      // Upload image to Cloudinary.
      if (selectedImage) {
        const uploadData = new FormData();
        uploadData.append("files", selectedImage);

        const uploadResponse = await API.post(
          "/uploads",
          uploadData
        );

        const uploadedAttachments =
          uploadResponse.data?.attachments;

        if (
          !uploadedAttachments ||
          !uploadedAttachments.length ||
          !uploadedAttachments[0]?.url
        ) {
          throw new Error(
            "Image upload failed. Please try again."
          );
        }

        profilePicture = uploadedAttachments[0].url;
      }

      // Save profile details.
      const response = await API.put("/users/profile", {
        name: formData.name.trim(),
        username: formData.username.trim(),
        bio: formData.bio.trim(),
        profilePicture
      });

      const updatedUser = response.data?.user;

      if (!updatedUser) {
        throw new Error(
          "Profile was submitted, but user information was not returned by the server. Please check your profile."
        );
      }

      // Save user information only in this tab.
      sessionStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      // Keep the current tab's token.
      sessionStorage.setItem("token", token);

      // Navigate after successful profile update.
      navigate("/connections", { replace: true });

    } catch (err) {
      console.error("Profile setup error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to save profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const completedFields = [
    formData.name.trim().length > 0,
    formData.username.trim().length > 0,
    Boolean(selectedImage || formData.profilePicture),
    formData.bio.trim().length > 0
  ].filter(Boolean).length;

  const progress = (completedFields / 4) * 100;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#101714] text-[#F3F4E9] selection:bg-[#B8F28B] selection:text-[#101714]">

      {/* Cinematic room background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#B8F28B]/5 blur-[140px]" />

        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-[#F69A7B]/5 blur-[140px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)",
            backgroundSize: "65px 65px"
          }}
        />
      </div>

      {/* Lamp illumination */}
      <AnimatePresence>
        {lampOn && (
          <motion.div
            key="lamp-light"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
            className="pointer-events-none fixed inset-0 z-0"
            style={{
              background:
                "radial-gradient(ellipse 65% 75% at 72% 25%, rgba(255,190,105,0.17), transparent 70%)"
            }}
          />
        )}
      </AnimatePresence>

      {/* Navbar */}
      <nav className="relative z-20 flex items-center justify-between px-6 py-6 sm:px-10 lg:px-16">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F28B] text-[#101714]">
            <MessageCircle size={21} strokeWidth={2.5} />
          </div>

          <span className="text-xl font-bold tracking-tight">
            Chat<span className="text-[#B8F28B]">Sphere</span>
          </span>
        </button>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-white/35 sm:block">
            PROFILE SETUP
          </span>

          <button
            type="button"
            onClick={() => setLampOn((prev) => !prev)}
            aria-label={lampOn ? "Turn lamp off" : "Turn lamp on"}
            className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 transition hover:border-[#F6C77A]/40"
          >
            <Lightbulb
              size={17}
              className={`transition-all duration-500 ${
                lampOn
                  ? "fill-[#FFD28B] text-[#FFD28B] drop-shadow-[0_0_9px_rgba(255,190,105,0.9)]"
                  : "text-white/40"
              }`}
            />

            <span className="text-xs text-white/65">
              {lampOn ? "Lamp on" : "Lamp off"}
            </span>

            <span
              className={`relative h-5 w-9 rounded-full transition-colors duration-300 ${
                lampOn ? "bg-[#E8B86C]" : "bg-white/15"
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-300 ${
                  lampOn ? "left-[18px]" : "left-0.5"
                }`}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Main content */}
      <section className="relative z-10 mx-auto grid max-w-[1450px] items-center gap-12 px-6 pb-16 pt-8 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-16 lg:py-12">

        {/* Left: 3D scene */}
        <motion.div
          initial={{ opacity: 0, x: -35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="hidden lg:block"
        >
          <div className="mb-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B8F28B]/20 bg-[#B8F28B]/5 px-4 py-2 text-xs font-semibold tracking-wider text-[#B8F28B]">
              <Sparkles size={14} />
              YOUR STORY STARTS HERE
            </span>

            <h1 className="mt-7 text-6xl font-semibold leading-[1.08] tracking-[-0.055em] xl:text-7xl">
              Make it
              <br />
              <span className="text-[#B8F28B]">personal.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-white/45">
              Give your space an identity. Add your picture,
              choose a username and let your personality shine.
            </p>
          </div>

          {/* 3D room */}
          <div
            className={`relative mt-12 h-[340px] max-w-[540px] overflow-hidden rounded-[30px] border border-white/10 transition-all duration-700 ${
              lampOn
                ? "bg-[#29251F] shadow-[0_25px_90px_rgba(235,173,91,0.13)]"
                : "bg-[#111816] shadow-[0_25px_90px_rgba(0,0,0,0.5)]"
            }`}
            style={{ perspective: "1000px" }}
          >
            {/* Wall */}
            <div
              className="absolute inset-0 transition-all duration-700"
              style={{
                background: lampOn
                  ? "linear-gradient(135deg,#3D352B 0%,#27251F 55%,#1A211D 100%)"
                  : "linear-gradient(135deg,#161B1A 0%,#111714 55%,#0D1210 100%)"
              }}
            />

            {/* Wall light cone */}
            <AnimatePresence>
              {lampOn && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7 }}
                  className="absolute right-[16%] top-[2%] h-[250px] w-[250px] rounded-full blur-[55px]"
                  style={{
                    background:
                      "radial-gradient(circle,rgba(255,198,119,0.42),rgba(255,184,93,0.12) 45%,transparent 70%)"
                  }}
                />
              )}
            </AnimatePresence>

            {/* Decorative wall panel */}
            <div className="absolute right-8 top-0 h-full w-[30%] border-x border-white/[0.035] bg-black/[0.08]" />

            {/* Picture frame */}
            <div
              className={`absolute left-8 top-10 h-24 w-20 rotate-[-5deg] rounded-lg border-[5px] p-1 transition-all duration-700 ${
                lampOn
                  ? "border-[#8A7251] bg-[#B8A07D]/20 shadow-[0_10px_30px_rgba(255,190,105,0.13)]"
                  : "border-[#353C37] bg-white/[0.02]"
              }`}
            >
              <div className="flex h-full items-center justify-center rounded bg-gradient-to-br from-[#6D8270]/50 to-[#26352D]">
                <Sparkles size={19} className="text-white/30" />
              </div>
            </div>

            {/* Lamp table */}
            <div className="absolute bottom-[52px] right-[9%] h-3 w-[190px] rounded-full bg-[#8B6846] shadow-[0_8px_15px_rgba(0,0,0,0.4)]" />

            <div className="absolute bottom-[17px] right-[13%] h-9 w-[170px] rounded-b-xl bg-gradient-to-b from-[#76573A] to-[#35271E]">
              <div className="absolute left-3 top-0 h-2 w-2 rounded-full bg-[#B18A5C]" />
              <div className="absolute right-3 top-0 h-2 w-2 rounded-full bg-[#B18A5C]" />
            </div>

            {/* Lamp glow */}
            <AnimatePresence>
              {lampOn && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  className="absolute bottom-[90px] right-[22%] h-[130px] w-[110px] rounded-full bg-[#FFD28B]/20 blur-[35px]"
                />
              )}
            </AnimatePresence>

            {/* Lamp base */}
            <div className="absolute bottom-[65px] right-[28%] h-3 w-14 rounded-full bg-gradient-to-b from-[#E2BE83] to-[#8D693D] shadow-lg" />

            {/* Lamp stem */}
            <div className="absolute bottom-[75px] right-[calc(28%+25px)] h-[105px] w-[5px] bg-gradient-to-r from-[#8D693D] via-[#F4D49B] to-[#987347]" />

            {/* Lamp shade */}
            <motion.div
              animate={
                lampOn
                  ? {
                      filter: [
                        "brightness(1)",
                        "brightness(1.08)",
                        "brightness(1)"
                      ]
                    }
                  : { filter: "brightness(0.27)" }
              }
              transition={{
                duration: 2.5,
                repeat: lampOn ? Infinity : 0
              }}
              className="absolute bottom-[177px] right-[calc(28%-1px)] z-10 h-[65px] w-[100px]"
              style={{
                clipPath: "polygon(19% 0%,81% 0%,100% 100%,0% 100%)",
                background: lampOn
                  ? "linear-gradient(100deg,#D4C3A4,#FFF4D7 50%,#D9C6A4)"
                  : "linear-gradient(100deg,#514B40,#746B5C 50%,#494338)",
                boxShadow: lampOn
                  ? "0 0 45px 18px rgba(255,198,117,0.24)"
                  : "none"
              }}
            />

            {/* Light rays */}
            <AnimatePresence>
              {lampOn && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.8 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-[115px] right-[13%] h-[175px] w-[190px]"
                  style={{
                    background:
                      "radial-gradient(ellipse at 50% 0%,rgba(255,210,139,0.2),transparent 70%)",
                    clipPath: "polygon(30% 0%,70% 0%,100% 100%,0% 100%)"
                  }}
                />
              )}
            </AnimatePresence>

            {/* Floor */}
            <div
              className={`absolute bottom-0 h-[17px] w-full transition-colors duration-700 ${
                lampOn ? "bg-[#473A2D]" : "bg-[#171D19]"
              }`}
            />

            {/* Floating profile card */}
            <motion.div
              animate={{ y: [0, -8, 0], rotateY: [-3, 3, -3] }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute bottom-[65px] left-[9%] z-20 w-[205px] rounded-2xl border border-white/15 bg-[#18211C]/85 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-xl"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#B8F28B]/30 bg-[#B8F28B]/10 text-[#B8F28B]">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={20} />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {formData.name || "Your name"}
                  </p>
                  <p className="truncate text-xs text-[#B8F28B]">
                    @{formData.username || "username"}
                  </p>
                </div>
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  animate={{ width: `${progress}%` }}
                  className="h-full rounded-full bg-[#B8F28B]"
                />
              </div>

              <p className="mt-2 text-[10px] text-white/35">
                Profile completion · {Math.round(progress)}%
              </p>
            </motion.div>

            {/* Lamp status */}
            <div className="absolute right-5 top-5 z-20 flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-2 backdrop-blur-md">
              <span
                className={`h-2 w-2 rounded-full ${
                  lampOn
                    ? "bg-[#FFD28B] shadow-[0_0_9px_#FFD28B]"
                    : "bg-white/20"
                }`}
              />
              <span className="text-[10px] tracking-wider text-white/65">
                {lampOn ? "AMBIENT LIGHT ON" : "ROOM LIGHTS OFF"}
              </span>
            </div>
          </div>

          {/* Lamp controls */}
          <div className="mt-5 flex max-w-[540px] items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white/75">
                A little atmosphere
              </p>
              <p className="mt-1 text-xs text-white/35">
                Control the room lighting.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setLampOn((prev) => !prev)}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium transition-all duration-300 ${
                lampOn
                  ? "border-[#E9BD78]/30 bg-[#E9BD78]/10 text-[#FFD28B]"
                  : "border-white/10 bg-white/[0.04] text-white/55"
              }`}
            >
              {lampOn ? <Sun size={15} /> : <Moon size={15} />}
              {lampOn ? "Turn lamp off" : "Turn lamp on"}
            </button>
          </div>

          <div className="mt-10 flex items-center gap-3 text-xs text-white/30">
            <ShieldCheck size={16} className="text-[#B8F28B]" />
            Your profile is visible to people you connect with.
          </div>
        </motion.div>

        {/* Right: Profile form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.15 }}
          className="mx-auto w-full max-w-[550px]"
        >
          {/* Mobile heading */}
          <div className="mb-8 lg:hidden">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#B8F28B]">
              YOUR STORY STARTS HERE
            </p>

            <h1 className="text-4xl font-semibold tracking-tight">
              Make it <span className="text-[#B8F28B]">personal.</span>
            </h1>

            <p className="mt-3 text-sm leading-6 text-white/40">
              Create your identity and let people know who you are.
            </p>
          </div>

          <div className="overflow-hidden rounded-[30px] border border-white/10 bg-[#18211C]/85 shadow-2xl shadow-black/30 backdrop-blur-2xl">

            {/* Form header */}
            <div className="border-b border-white/[0.07] p-7 sm:p-9">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] text-[#B8F28B]">
                    STEP 01 / 01
                  </p>

                  <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                    Create your profile
                  </h2>

                  <p className="mt-2 text-sm text-white/40">
                    A few details and you're ready to go.
                  </p>
                </div>

                <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-[#B8F28B]/10 text-[#B8F28B] sm:flex">
                  <Sparkles size={22} />
                </div>
              </div>

              {/* Progress */}
              <div className="mt-7">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs text-white/40">
                    Profile completion
                  </span>

                  <span className="text-xs font-semibold text-[#B8F28B]">
                    {Math.round(progress)}%
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4 }}
                    className="h-full rounded-full bg-[#B8F28B]"
                  />
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-7 sm:p-9">

              {/* Profile image */}
              <div>
                <label className="mb-3 block text-xs font-medium text-white/65">
                  Profile picture
                </label>

                <div className="flex flex-col gap-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.025] p-5 sm:flex-row sm:items-center">
                  <div className="relative mx-auto sm:mx-0">
                    <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-[#B8F28B]/40 bg-[#B8F28B]/10 shadow-[0_0_35px_rgba(184,242,139,0.09)]">
                      {preview ? (
                        <img
                          src={preview}
                          alt="Selected profile"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User size={42} className="text-[#B8F28B]/70" />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Choose profile picture"
                      className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#18211C] bg-[#B8F28B] text-[#101714] shadow-lg transition hover:scale-110"
                    >
                      <Camera size={16} />
                    </button>

                    {selectedImage && (
                      <button
                        type="button"
                        onClick={removeImage}
                        aria-label="Remove selected image"
                        className="absolute right-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#F69A7B] text-[#101714] shadow-lg transition hover:scale-110"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  <div className="flex-1 text-center sm:text-left">
                    <p className="text-sm font-semibold">
                      {selectedImage
                        ? selectedImage.name
                        : "Choose your best picture"}
                    </p>

                    <p className="mt-2 text-xs leading-5 text-white/40">
                      Upload a JPG, PNG or WEBP image.
                      Maximum file size: 5 MB.
                    </p>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#B8F28B]/25 bg-[#B8F28B]/10 px-4 py-2.5 text-xs font-semibold text-[#B8F28B] transition hover:bg-[#B8F28B]/15"
                    >
                      <Upload size={15} />
                      {selectedImage ? "Change picture" : "Upload picture"}
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Full name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-xs font-medium text-white/65"
                >
                  Full name
                </label>

                <div
                  className={`flex items-center gap-3 rounded-2xl border px-4 transition-all duration-300 ${
                    focused === "name"
                      ? "border-[#B8F28B]/70 bg-[#B8F28B]/[0.04]"
                      : "border-white/10 bg-white/[0.035] hover:border-white/20"
                  }`}
                >
                  <User
                    size={17}
                    className={
                      focused === "name"
                        ? "text-[#B8F28B]"
                        : "text-white/30"
                    }
                  />

                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    onFocus={() => setFocused("name")}
                    onBlur={() => setFocused("")}
                    placeholder="Enter your full name"
                    maxLength={50}
                    required
                    className="h-13 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25"
                  />
                </div>
              </div>

              {/* Username */}
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-xs font-medium text-white/65"
                >
                  Username
                </label>

                <div
                  className={`flex items-center gap-3 rounded-2xl border px-4 transition-all duration-300 ${
                    focused === "username"
                      ? "border-[#B8F28B]/70 bg-[#B8F28B]/[0.04]"
                      : "border-white/10 bg-white/[0.035] hover:border-white/20"
                  }`}
                >
                  <AtSign
                    size={17}
                    className={
                      focused === "username"
                        ? "text-[#B8F28B]"
                        : "text-white/30"
                    }
                  />

                  <input
                    id="username"
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    onFocus={() => setFocused("username")}
                    onBlur={() => setFocused("")}
                    placeholder="yourusername"
                    maxLength={30}
                    pattern="[A-Za-z0-9_]+"
                    autoComplete="username"
                    required
                    className="h-13 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25"
                  />

                  {formData.username.length > 0 && (
                    <Check size={16} className="text-[#B8F28B]" />
                  )}
                </div>

                <p className="mt-2 text-[11px] text-white/30">
                  Letters, numbers and underscores only.
                </p>
              </div>

              {/* Bio */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="bio"
                    className="text-xs font-medium text-white/65"
                  >
                    About you
                  </label>

                  <span className="text-[11px] text-white/30">
                    {formData.bio.length}/250
                  </span>
                </div>

                <textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  onFocus={() => setFocused("bio")}
                  onBlur={() => setFocused("")}
                  placeholder="A little about yourself..."
                  maxLength={250}
                  rows={4}
                  className={`w-full resize-none rounded-2xl border bg-white/[0.035] px-4 py-4 text-sm text-white outline-none transition-all placeholder:text-white/25 ${
                    focused === "bio"
                      ? "border-[#B8F28B]/70"
                      : "border-white/10 hover:border-white/20"
                  }`}
                />
              </div>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="rounded-xl border border-[#F69A7B]/20 bg-[#F69A7B]/10 px-4 py-3 text-sm text-[#F69A7B]"
                    role="alert"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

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
                    Creating your profile...
                  </>
                ) : (
                  <>
                    Complete profile
                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </motion.button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-white/30">
                <ShieldCheck size={14} className="text-[#B8F28B]/70" />
                Your information is securely saved.
              </div>
            </form>
          </div>
        </motion.div>
      </section>
    </main>
  );
}

export default ProfileSetup;
