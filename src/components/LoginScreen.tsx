import { useState, type ReactElement } from "react";
import { motion, AnimatePresence } from "framer-motion";

import logoImage from "../assets/logo.webp";

import { loginWithBackend } from "../services/apiService";

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen = ({ onLogin }: LoginScreenProps): ReactElement => {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  
  // Login state
  const [loginEmail, setLoginEmail] = useState("nakes.rsa@sonri.test");
  const [loginPassword, setLoginPassword] = useState("password");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showResetHelp, setShowResetHelp] = useState(false);

  // Register state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [strNumber, setStrNumber] = useState("");
  const [healthFacility, setHealthFacility] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      await loginWithBackend(loginEmail, loginPassword);
    } catch {
      // fallback handled internally
    } finally {
      setIsLoggingIn(false);
      onLogin();
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate successful registration and automatically proceed to dashboard
    onLogin();
  };

  return (
    <motion.main
      initial={{ x: "100%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "-100%", opacity: 0 }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      className="absolute inset-0 flex w-full bg-white items-center justify-center lg:justify-end px-6 sm:px-12 lg:px-24 xl:px-36 py-10 overflow-hidden overflow-y-auto"
    >
      {/* Kiri: Dekorasi Logo Besar */}
      <motion.div 
        initial={{ opacity: 0, x: -60, scale: 0.95 }}
        animate={{ opacity: 0.06, x: 0, scale: 1 }}
        transition={{ duration: 1.0, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -left-20 sm:-left-28 md:-left-36 lg:-left-44 bottom-[-8%] sm:bottom-[-4%] md:bottom-[-2%] lg:bottom-[-4%] w-[520px] sm:w-[640px] md:w-[740px] lg:w-[860px] pointer-events-none select-none z-0"
      >
        <div className="w-full overflow-hidden" style={{ aspectRatio: "806 / 720" }}>
          <img 
            src={logoImage} 
            alt="Oralytic Emblem" 
            className="w-full h-auto object-cover object-top"
          />
        </div>
      </motion.div>

      {/* Kanan: Wrapper Form & Judul */}
      <motion.div 
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[480px] flex flex-col my-auto py-4"
      >
        
        {/* Teks Judul */}
        <div className="flex flex-col gap-2 mb-6">
          <h1 className="font-bold text-[28px] lg:text-[32px] text-[#0F172A] tracking-tight leading-tight">
            {activeTab === "login" ? "Selamat datang" : "Daftar akun tenaga medis"}
          </h1>
          <p className="text-[14px] lg:text-[15px] text-[#64748B] leading-relaxed">
            {activeTab === "login"
              ? "Masuk untuk melanjutkan skrining pasien dan memvalidasi laporan yang menunggu"
              : "Lengkapi data kredensial medis Anda untuk memulai skrining risiko stunting di fasilitas kesehatan"}
          </p>
        </div>

        {/* Card Form */}
        <div className="w-full bg-white border border-slate-200/90 rounded-[28px] shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-6 sm:p-8 flex flex-col justify-between transition-all duration-300">
          
          {/* Tab Switcher (Masuk / Daftar) dengan Spring Animated Pill */}
          <div className="relative flex w-full bg-slate-100 rounded-xl p-1 h-[46px] items-center mb-5">
            <button 
              type="button"
              onClick={() => setActiveTab("login")}
              className={`relative z-10 flex-1 h-full rounded-lg text-[14px] font-semibold flex items-center justify-center transition-colors cursor-pointer select-none ${
                activeTab === "login"
                  ? "text-[#0F172A] font-bold"
                  : "text-slate-500 hover:text-[#0F172A]"
              }`}
            >
              {activeTab === "login" && (
                <motion.span
                  layoutId="login-tab-pill"
                  className="absolute inset-0 rounded-lg bg-white shadow-sm -z-10"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                />
              )}
              Masuk
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab("register")}
              className={`relative z-10 flex-1 h-full rounded-lg text-[14px] font-semibold flex items-center justify-center transition-colors cursor-pointer select-none ${
                activeTab === "register"
                  ? "text-[#0F172A] font-bold"
                  : "text-slate-500 hover:text-[#0F172A]"
              }`}
            >
              {activeTab === "register" && (
                <motion.span
                  layoutId="login-tab-pill"
                  className="absolute inset-0 rounded-lg bg-white shadow-sm -z-10"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                />
              )}
              Daftar
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "login" ? (
              <motion.div
                key="login-form"
                initial={{ opacity: 0, y: 12, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(2px)" }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-4"
              >
                <form className="flex flex-col gap-4" onSubmit={handleLoginSubmit}>

                  {/* Input Email */}
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="login-email" className="text-[12px] font-bold text-[#334155] ml-1 tracking-wider uppercase">
                      Email
                    </label>
                    <input 
                      id="login-email"
                      autoComplete="username"
                      type="email" 
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      placeholder="nakes.rsa@sonri.test"
                      className="w-full h-[48px] bg-slate-50/70 rounded-xl px-4 text-[14px] text-[#0F172A] outline-none border border-slate-200 focus:bg-white focus:border-[#2F4156] focus:ring-4 focus:ring-[#2F4156]/10 transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {/* Input Kata Sandi */}
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="login-password" className="text-[12px] font-bold text-[#334155] ml-1 tracking-wider uppercase">
                      Kata Sandi
                    </label>
                    <input 
                      id="login-password"
                      autoComplete="current-password"
                      type="password" 
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full h-[48px] bg-slate-50/70 rounded-xl px-4 text-[14px] text-[#0F172A] outline-none border border-slate-200 focus:bg-white focus:border-[#2F4156] focus:ring-4 focus:ring-[#2F4156]/10 transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {/* Tombol Masuk & Keterangan */}
                  <div className="flex flex-col gap-3 mt-2">
                    <motion.button 
                      type="submit"
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      disabled={isLoggingIn}
                      className="w-full h-[48px] bg-[#2F4156] hover:bg-[#1E2B38] disabled:opacity-60 transition-colors rounded-xl flex items-center justify-center text-white font-bold text-[15px] shadow-[0_4px_14px_rgba(47,65,86,0.22)] cursor-pointer"
                    >
                      {isLoggingIn ? "Menghubungkan ke server..." : "Masuk ke akun"}
                    </motion.button>

                    <p className="text-[12px] text-slate-500 text-center px-2 leading-relaxed">
                      Akun bawaan demo backend: <span className="font-mono font-semibold text-[#0F172A]">nakes.rsa@sonri.test</span> / kata sandi: <span className="font-mono font-semibold text-[#0F172A]">password</span>
                    </p>
                  </div>
                </form>

                {/* Lupa Kata Sandi */}
                <div className="flex flex-col items-end gap-2 pt-1">
                  <button 
                    type="button" 
                    onClick={() => setShowResetHelp((shown) => !shown)}
                    aria-expanded={showResetHelp}
                    className="text-[12px] font-semibold text-[#2F4156] hover:underline transition-colors cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                  {showResetHelp && (
                    <p className="w-full rounded-xl bg-slate-100 px-4 py-3 text-[13px] text-[#475569] leading-relaxed">
                      Kata sandi belum bisa diatur ulang lewat aplikasi. Hubungi admin fasilitas kesehatan Anda.
                    </p>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="register-form"
                initial={{ opacity: 0, y: 12, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(2px)" }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-3.5"
              >
                <form className="flex flex-col gap-3.5" onSubmit={handleRegisterSubmit}>
                  
                  {/* 1. Nama depan & belakang */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="daftar-nama-depan" className="text-[12px] font-bold text-[#334155] ml-1 tracking-wider uppercase">
                        Nama Depan <span className="text-red-500">*</span>
                      </label>
                      <input 
                        id="daftar-nama-depan"
                        autoComplete="given-name"
                        type="text" 
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Contoh: Sarah"
                        className="w-full h-[46px] bg-slate-50/70 rounded-xl px-3.5 text-[14px] text-[#0F172A] outline-none border border-slate-200 focus:bg-white focus:border-[#2F4156] focus:ring-4 focus:ring-[#2F4156]/10 transition-all placeholder:text-slate-400"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="daftar-nama-belakang" className="text-[12px] font-bold text-[#334155] ml-1 tracking-wider uppercase">
                        Nama Belakang
                      </label>
                      <input 
                        id="daftar-nama-belakang"
                        autoComplete="family-name"
                        type="text" 
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Contoh: Rahmawati"
                        className="w-full h-[46px] bg-slate-50/70 rounded-xl px-3.5 text-[14px] text-[#0F172A] outline-none border border-slate-200 focus:bg-white focus:border-[#2F4156] focus:ring-4 focus:ring-[#2F4156]/10 transition-all placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  {/* 2. Nomor STR */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between ml-1">
                      <label htmlFor="daftar-str" className="text-[12px] font-bold text-[#334155] tracking-wider uppercase">
                        Nomor STR (Surat Tanda Registrasi) <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[11px] text-slate-400">16 digit</span>
                    </div>
                    <input 
                      id="daftar-str"
                      type="text" 
                      required
                      value={strNumber}
                      onChange={(e) => setStrNumber(e.target.value.replace(/[^0-9]/g, ""))}
                      maxLength={16}
                      placeholder="Contoh: 3578012345678901"
                      className="w-full h-[46px] bg-slate-50/70 rounded-xl px-3.5 text-[14px] text-[#0F172A] outline-none border border-slate-200 focus:bg-white focus:border-[#2F4156] focus:ring-4 focus:ring-[#2F4156]/10 transition-all placeholder:text-slate-400 font-mono"
                    />
                  </div>

                  {/* 3. Fasilitas Kesehatan */}
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="daftar-faskes" className="text-[12px] font-bold text-[#334155] ml-1 tracking-wider uppercase">
                      Fasilitas Kesehatan <span className="text-red-500">*</span>
                    </label>
                    <input 
                      id="daftar-faskes"
                      type="text" 
                      required
                      value={healthFacility}
                      onChange={(e) => setHealthFacility(e.target.value)}
                      placeholder="Contoh: Puskesmas Gayungan / RSUD Dr. Soetomo"
                      className="w-full h-[46px] bg-slate-50/70 rounded-xl px-3.5 text-[14px] text-[#0F172A] outline-none border border-slate-200 focus:bg-white focus:border-[#2F4156] focus:ring-4 focus:ring-[#2F4156]/10 transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {/* 4. Email */}
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="daftar-email" className="text-[12px] font-bold text-[#334155] ml-1 tracking-wider uppercase">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input 
                      id="daftar-email"
                      autoComplete="email"
                      type="email" 
                      required
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="dokter@puskesmas.go.id"
                      className="w-full h-[46px] bg-slate-50/70 rounded-xl px-3.5 text-[14px] text-[#0F172A] outline-none border border-slate-200 focus:bg-white focus:border-[#2F4156] focus:ring-4 focus:ring-[#2F4156]/10 transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {/* 5. Kata Sandi */}
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="daftar-password" className="text-[12px] font-bold text-[#334155] ml-1 tracking-wider uppercase">
                      Kata Sandi <span className="text-red-500">*</span>
                    </label>
                    <input 
                      id="daftar-password"
                      autoComplete="new-password"
                      type="password" 
                      required
                      minLength={6}
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full h-[46px] bg-slate-50/70 rounded-xl px-3.5 text-[14px] text-[#0F172A] outline-none border border-slate-200 focus:bg-white focus:border-[#2F4156] focus:ring-4 focus:ring-[#2F4156]/10 transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {/* Tombol Buat Akun */}
                  <div className="flex flex-col gap-2 mt-3">
                    <motion.button 
                      type="submit"
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      className="w-full h-[48px] bg-[#2F4156] hover:bg-[#1E2B38] transition-colors rounded-xl flex items-center justify-center text-white font-bold text-[15px] shadow-[0_4px_14px_rgba(47,65,86,0.22)] cursor-pointer"
                    >
                      Daftar akun tenaga medis
                    </motion.button>
                    <p className="text-[11.5px] text-slate-500 text-center leading-relaxed">
                      Dengan mendaftar, Anda menyatakan bahwa data SIP/STR yang diinputkan adalah valid sesuai standar Kemenkes.
                    </p>
                  </div>

                </form>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </motion.div>
    </motion.main>
  );
};
