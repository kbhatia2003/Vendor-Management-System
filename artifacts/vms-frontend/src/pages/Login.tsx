import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowRight } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep("otp");
    }, 800);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== "123456") return alert("Use 123456 for demo");
    setIsLoading(true);
    setTimeout(() => {
      setLocation("/dashboard");
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      {/* Background Image injected from requirements */}
      <img 
        src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
        alt="Background" 
        className="absolute inset-0 w-full h-full object-cover opacity-40 dark:opacity-20 mix-blend-multiply"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md p-8 bg-card rounded-3xl shadow-2xl shadow-black/5 border border-border/50 relative z-10 backdrop-blur-sm"
      >
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
            <ShieldCheck className="w-8 h-8" />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-center mb-2 text-foreground tracking-tight">Vendor Management System</h1>
        <p className="text-muted-foreground text-center mb-8 text-sm">Secure access to your enterprise supply chain</p>

        {step === "phone" ? (
          <form onSubmit={handleSendOTP} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Mobile Number</label>
              <input 
                type="tel" 
                placeholder="Enter 10-digit number"
                className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                maxLength={10}
              />
            </div>
            <Button type="submit" className="w-full rounded-xl h-12 text-base font-semibold" disabled={phone.length < 10 || isLoading}>
              {isLoading ? "Sending..." : "Send OTP"}
              {!isLoading && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
          </form>
        ) : (
          <motion.form 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleVerify} 
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Enter OTP</label>
              <input 
                type="text" 
                placeholder="123456"
                className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-center tracking-widest text-lg font-mono"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                maxLength={6}
              />
              <p className="text-xs text-muted-foreground text-center pt-2">Hint: Use 123456 for demo</p>
            </div>
            <Button type="submit" className="w-full rounded-xl h-12 text-base font-semibold" disabled={otp.length < 6 || isLoading}>
              {isLoading ? "Verifying..." : "Verify & Login"}
            </Button>
            <button 
              type="button" 
              onClick={() => setStep("phone")} 
              className="w-full text-sm text-primary hover:underline text-center pt-2"
            >
              Back to phone number
            </button>
          </motion.form>
        )}
      </motion.div>
    </div>
  );
}
