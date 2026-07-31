import React from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/Button";

export const ResumeAnalyzer: React.FC = () => {
  return (
    <motion.section
      className="container mx-auto p-6 glass-panel rounded-2xl"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <h2 className="text-3xl font-bold text-white mb-4">AI Resume Analyzer</h2>
      <p className="text-gray-300 mb-4">
        Upload your resume (PDF) and let the AI evaluate ATS score, missing skills, and suggest improvements.
      </p>
      <div className="flex flex-col items-center">
        <div className="w-full max-w-md border-2 border-dashed border-gray-600 rounded-2xl p-8 text-center mb-4 glass-input">
          <p className="text-gray-400 mb-2">Drag & drop your PDF here</p>
          <Button variant="primary" disabled>
            Upload (Mock)
          </Button>
        </div>
        <div className="w-full max-w-md space-y-4">
          <div className="glass-panel p-4 rounded-xl">
            <h3 className="text-lg font-medium text-primary-300">ATS Score</h3>
            <p className="text-2xl font-bold text-white">85&nbsp;%</p>
          </div>
          <div className="glass-panel p-4 rounded-xl">
            <h3 className="text-lg font-medium text-primary-300">Missing Skills</h3>
            <p className="text-gray-300">Docker, CI/CD, Cloud Architecture</p>
          </div>
          <div className="glass-panel p-4 rounded-xl">
            <h3 className="text-lg font-medium text-primary-300">Suggested Keywords</h3>
            <p className="text-gray-300">"Scalable", "Microservices", "Kubernetes"</p>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
