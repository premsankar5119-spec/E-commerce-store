import React from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Button } from "../components/ui/Button";

// Sample data for charts (replace with real API later)
const readinessData = [
  { name: "Score", value: 78 },
  { name: "Remaining", value: 22 },
];

const streakData = [
  { day: "Mon", streak: 2 },
  { day: "Tue", streak: 3 },
  { day: "Wed", streak: 5 },
  { day: "Thu", streak: 7 },
  { day: "Fri", streak: 8 },
  { day: "Sat", streak: 5 },
  { day: "Sun", streak: 4 },
];

const COLORS = ["#8b5cf6", "rgba(255,255,255,0.05)"];

export const Dashboard: React.FC = () => {
  return (
    <motion.div
      className="space-y-10"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Header */}
      <header className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Dashboard</h2>
        <Button variant="ghost" onClick={() => alert('Coming soon!')}>Refresh</Button>
      </header>

      {/* Metrics grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Placement Readiness Score */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center">
          <h3 className="text-xl font-medium mb-4 text-gray-200">Readiness Score</h3>
          <div className="w-48 h-48">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={readinessData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {readinessData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-2xl font-semibold text-primary-400">78&nbsp;%</p>
        </div>

        {/* Coding Streak */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-xl font-medium mb-4 text-gray-200">Weekly Coding Streak</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={streakData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" stroke="#ccc" />
              <YAxis domain={[0, 10]} stroke="#ccc" />
              <Tooltip />
              <Line type="monotone" dataKey="streak" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Placeholder for future KPI cards */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center">
          <h3 className="text-xl font-medium mb-4 text-gray-200">Resume Score</h3>
          <p className="text-3xl font-bold text-secondary-400">84&nbsp;%</p>
        </div>
      </div>
    </motion.div>
  );
};
