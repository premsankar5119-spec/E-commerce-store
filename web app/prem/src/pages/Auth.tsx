import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

// Simple utility for the glass‑morphic input wrapper
const Input = ({ label, type = "text", value, onChange }: any) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      className="w-full glass-input px-4 py-2 text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500 rounded-xl"
      placeholder={label}
    />
  </div>
);

export const Auth: React.FC = () => {
  const { login, register, verifyOTP, resendOTP, user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "register" | "otp">("login");
  const [form, setForm] = useState({ email: "", password: "", name: "", college: "", branch: "", year: "", dreamCompany: "" });
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login(form.email, form.password);
      setMessage("Logged in successfully!");
    } catch (err) {
      setMessage("Login failed. Check credentials.");
    }
    setIsSubmitting(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { name, email, college, branch, year, dreamCompany } = form;
      await register({ name, email, college, branch, year, dreamCompany });
      setMessage("Verification code sent (mock 123456). Please enter OTP.");
      setMode("otp");
    } catch (err) {
      setMessage("Registration failed. Try again.");
    }
    setIsSubmitting(false);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const ok = await verifyOTP(otp);
    if (ok) {
      setMessage("Account verified! You are now logged in.");
      setMode("login");
    } else {
      setMessage("Invalid OTP. Please try again.");
    }
    setIsSubmitting(false);
  };

  const renderLogin = () => (
    <form onSubmit={handleLogin} className="glass-panel p-8 rounded-2xl w-full max-w-md">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">Login</h2>
      <Input label="Email" name="email" value={form.email} onChange={handleChange} />
      <Input label="Password" type="password" name="password" value={form.password} onChange={handleChange} />
      <Button type="submit" variant="primary" isLoading={isSubmitting} className="w-full mt-4">
        Sign In
      </Button>
      <p className="mt-4 text-sm text-gray-400 text-center">
        New here?{' '}
        <button type="button" className="text-primary-400 underline" onClick={() => setMode("register")}>Create an account</button>
      </p>
    </form>
  );

  const renderRegister = () => (
    <form onSubmit={handleRegister} className="glass-panel p-8 rounded-2xl w-full max-w-md">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">Register</h2>
      <Input label="Name" name="name" value={form.name} onChange={handleChange} />
      <Input label="Email" name="email" value={form.email} onChange={handleChange} />
      <Input label="Password" type="password" name="password" value={form.password} onChange={handleChange} />
      <Input label="College" name="college" value={form.college} onChange={handleChange} />
      <Input label="Branch" name="branch" value={form.branch} onChange={handleChange} />
      <Input label="Year" name="year" value={form.year} onChange={handleChange} />
      <Input label="Dream Company" name="dreamCompany" value={form.dreamCompany} onChange={handleChange} />
      <Button type="submit" variant="secondary" isLoading={isSubmitting} className="w-full mt-4">
        Sign Up
      </Button>
      <p className="mt-4 text-sm text-gray-400 text-center">
        Already have an account?{' '}
        <button type="button" className="text-primary-400 underline" onClick={() => setMode("login")}>Log in</button>
      </p>
    </form>
  );

  const renderOTP = () => (
    <form onSubmit={handleVerify} className="glass-panel p-8 rounded-2xl w-full max-w-md">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">Enter OTP</h2>
      <input
        type="text"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        placeholder="123456"
        className="w-full glass-input text-center px-4 py-2 text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500 rounded-xl mb-4"
      />
      <Button type="submit" variant="primary" isLoading={isSubmitting} className="w-full mt-2">
        Verify
      </Button>
      <Button variant="ghost" onClick={resendOTP} className="w-full mt-2">
        Resend OTP
      </Button>
    </form>
  );

  return (
    <motion.div
      className="flex items-center justify-center min-h-screen bg-darkBg"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="space-y-4 text-center">
        {message && <p className="text-green-400 mb-2">{message}</p>}
        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : (
          mode === "login"
            ? renderLogin()
            : mode === "register"
            ? renderRegister()
            : renderOTP()
        )}
        {user && (
          <div className="mt-6 text-gray-300">
            <p>Signed in as <strong>{user.name}</strong> ({user.email})</p>
            <Link to="/dashboard" className="text-primary-400 underline mt-2 block">Go to Dashboard</Link>
          </div>
        )}
      </div>
    </motion.div>
  );
};
