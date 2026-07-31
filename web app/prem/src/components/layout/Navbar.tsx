import React from "react";
import { Link, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";

interface NavbarProps {
  toggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ toggleTheme }) => {
  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/roadmap", label: "Roadmap" },
    { to: "/profile", label: "Profile" },
  ];

  return (
    <motion.header
      className="fixed top-4 left-0 right-0 mx-auto max-w-7xl bg-white/10 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 p-3 flex items-center justify-between px-6"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Link to="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-500">
        AuraPrep AI
      </Link>

      <nav className="hidden md:flex gap-6 items-center">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `text-lg font-medium transition-colors duration-200 ${
                isActive
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-indigo-500"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="p-2 rounded-full hover:bg-white/20 transition-colors"
        aria-label="Toggle theme"
      >
        <Sun className="w-5 h-5 hidden dark:inline-block" />
        <Moon className="w-5 h-5 inline-block dark:hidden" />
      </button>
    </motion.header>
  );
};
