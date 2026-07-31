import React from "react";
import { motion } from "framer-motion";

export const Footer: React.FC = () => {
  return (
    <motion.footer
      className="bg-white/5 backdrop-blur-xl text-center py-6 mt-12"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      <p className="text-sm text-gray-400 dark:text-gray-500">
        © {new Date().getFullYear()} AuraPrep AI. All rights reserved.
      </p>
      <div className="flex justify-center gap-4 mt-2 text-gray-400 dark:text-gray-500">
        <a href="#" className="hover:text-white transition-colors">Privacy</a>
        <a href="#" className="hover:text-white transition-colors">Terms</a>
        <a href="#" className="hover:text-white transition-colors">Contact</a>
      </div>
    </motion.footer>
  );
};
