import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "../components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, ArrowRight, ChevronRight } from "lucide-react";
import { useRole, MOCK_USERS, MockUser } from "../contexts/RoleContext";
import { cn } from "../utils/cn";

const ROLE_COLORS: Record<string, string> = {
  SUPER_ADMIN: "from-purple-600 to-purple-700",
  SCM:         "from-indigo-600 to-indigo-700",
  APPROVER_L1: "from-cyan-600 to-cyan-700",
  VENDOR:      "from-amber-500 to-amber-600",
  VIEWER:      "from-rose-500 to-rose-600",
};

const ROLE_BADGE_COLORS: Record<string, string> = {
  SUPER_ADMIN: "bg-purple-100 text-purple-700 border-purple-200",
  SCM:         "bg-indigo-100 text-indigo-700 border-indigo-200",
  APPROVER_L1: "bg-cyan-100 text-cyan-700 border-cyan-200",
  VENDOR:      "bg-amber-100 text-amber-700 border-amber-200",
  VIEWER:      "bg-rose-100 text-rose-700 border-rose-200",
};

export default function Login() {
  const [, setLocation] = useLocation();
  const { setCurrentUser } = useRole();

  const [step, setStep] = useState<"select" | "otp">("select");
  const [selectedUser, setSelectedUser] = useState<MockUser | null>(null);
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSelectUser = (user: MockUser) => {
    setSelectedUser(user);
    setOtp("");
    setError("");
    setStep("otp");
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (otp !== "123456") {
      setError("Incorrect OTP. Use 123456 for demo.");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      if (selectedUser) setCurrentUser(selectedUser);
      setLocation("/dashboard");
    }, 700);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-950">
      <img
        src={`${import.meta.env.BASE_URL}images/auth-bg.png`}
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-10 mix-blend-luminosity"
      />

      {/* Gradient orbs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg relative z-10 px-4"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-600/30 mb-4">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">VMS Pro</h1>
          <p className="text-slate-400 text-sm mt-1">Vendor Management System</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          <AnimatePresence mode="wait">

            {/* STEP 1 — User Selection */}
            {step === "select" && (
              <motion.div key="select" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="p-6 border-b border-slate-800">
                  <h2 className="text-white font-semibold text-lg">Select your account</h2>
                  <p className="text-slate-400 text-sm mt-0.5">Choose a demo user to continue</p>
                </div>
                <div className="p-3 space-y-2">
                  {MOCK_USERS.map((user) => (
                    <motion.button
                      key={user.id}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectUser(user)}
                      className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-slate-800/80 transition-colors text-left group"
                    >
                      <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 bg-gradient-to-br", ROLE_COLORS[user.role])}>
                        {user.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-white text-sm">{user.name}</div>
                        <div className="text-slate-400 text-xs mt-0.5">+91 {user.phone}</div>
                      </div>
                      <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full border shrink-0", ROLE_BADGE_COLORS[user.role])}>
                        {user.title}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors shrink-0" />
                    </motion.button>
                  ))}
                </div>
                <div className="px-6 pb-5 pt-1">
                  <p className="text-xs text-slate-500 text-center">OTP for all accounts: <span className="font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">123456</span></p>
                </div>
              </motion.div>
            )}

            {/* STEP 2 — OTP Verification */}
            {step === "otp" && selectedUser && (
              <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                <div className="p-6 border-b border-slate-800 flex items-center gap-4">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shrink-0 bg-gradient-to-br", ROLE_COLORS[selectedUser.role])}>
                    {selectedUser.initials}
                  </div>
                  <div>
                    <div className="text-white font-semibold">{selectedUser.name}</div>
                    <div className="text-slate-400 text-xs">{selectedUser.title} • +91 {selectedUser.phone}</div>
                  </div>
                </div>

                <form onSubmit={handleVerify} className="p-6 space-y-4">
                  <div>
                    <p className="text-slate-300 text-sm mb-1">OTP sent to <span className="font-mono text-white">+91 {selectedUser.phone}</span></p>
                    <p className="text-slate-500 text-xs">Demo OTP: 123456</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Enter 6-digit OTP</label>
                    <input
                      type="text"
                      placeholder="123456"
                      autoFocus
                      className={cn(
                        "w-full px-4 py-3 rounded-xl border bg-slate-800 text-white text-center tracking-[0.4em] text-xl font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all",
                        error ? "border-rose-500" : "border-slate-700"
                      )}
                      value={otp}
                      onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setError(""); }}
                      maxLength={6}
                    />
                    {error && <p className="text-rose-400 text-xs mt-1">{error}</p>}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl text-base font-semibold bg-indigo-600 hover:bg-indigo-500"
                    disabled={otp.length < 6 || isLoading}
                  >
                    {isLoading ? "Verifying..." : (
                      <span className="flex items-center gap-2">Verify & Login <ArrowRight className="w-4 h-4" /></span>
                    )}
                  </Button>

                  <button
                    type="button"
                    onClick={() => { setStep("select"); setOtp(""); setError(""); }}
                    className="w-full text-sm text-slate-400 hover:text-slate-200 transition-colors text-center pt-1"
                  >
                    ← Back to account selection
                  </button>
                </form>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
