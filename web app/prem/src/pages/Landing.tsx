import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";

export const Landing: React.FC = () => {
  return (
    <motion.section
      className="relative flex flex-col items-center justify-center min-h-screen text-center text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-violet-500 animate-gradient-x" />

      <div className="relative z-10 max-w-3xl mx-auto p-6 glass-panel rounded-3xl">
        <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 to-purple-300">
          Prepare for Your Dream Company
        </h1>
        <p className="text-lg md:text-xl mb-6">
          AI‑powered placement preparation – resume analyser, mock interviews, coding sandbox, and personalised roadmaps.
        </p>
        <Link to="/auth/register">
          <Button variant="primary" size="lg" className="hover-glow">
            Get Started
          </Button>
        </Link>
      </div>
    </motion.section>
  );
};
