// src/pages/Dashboard.jsx

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSeedling,
  FaLeaf,
  FaChartLine,
  FaFileAlt,
  FaSun,
  FaSignOutAlt,
} from "react-icons/fa";

const modules = [
  {
    name: "Crop Recommendation",
    color: "from-green-400 to-green-500",
    icon: <FaSeedling size={28} />,
    path: "/module/crop-recommendation",
  },
  {
    name: "Leaf Disease Detection",
    color: "from-red-400 to-red-500",
    icon: <FaLeaf size={28} />,
    path: "/module/leaf-disease-detection",
  },
  {
    name: "Market Price Tracking",
    color: "from-blue-400 to-blue-500",
    icon: <FaChartLine size={28} />,
    path: "/module/market-price-tracking",
  },
  {
    name: "Report & Analytics",
    color: "from-purple-400 to-purple-500",
    icon: <FaFileAlt size={28} />,
    path: "/module/report-analytics",
  },
  {
    name: "Yield Forecasting Module",
    color: "from-indigo-400 to-indigo-500",
    icon: <FaSun size={28} />,
    path: "/module/yield-forecasting-module",
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("en");

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleModuleClick = (module) => {
    // Only Market Price Tracking opens deployed project
    if (module.name === "Market Price Tracking") {
      window.open(
        "https://market-tracking.vercel.app",
        "_blank"
      );
      return;
    }

    // All other modules work exactly as before
    navigate(module.path);
  };

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between bg-green-600 p-4 shadow-md">
        <h1 className="text-white text-2xl font-bold">
          🌾 Agro App
        </h1>

        <div className="flex items-center gap-4">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-white"
          >
            <option value="en">EN</option>
            <option value="hi">HI</option>
            <option value="mr">MR</option>
          </select>

          <button
            onClick={handleLogout}
            className="text-white bg-red-500 p-2 rounded-lg hover:bg-red-600 transition-all"
          >
            <FaSignOutAlt size={20} />
          </button>
        </div>
      </div>

      {/* Modules Grid */}
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
        {modules.map((module, index) => (
          <div
            key={index}
            className={`relative p-6 rounded-3xl shadow-lg cursor-pointer transform transition duration-500 hover:scale-105 bg-gradient-to-br ${module.color} text-white flex flex-col items-center justify-center`}
            onClick={() => handleModuleClick(module)}
          >
            <div className="mb-4">
              {module.icon}
            </div>

            <h2 className="text-lg sm:text-xl font-semibold text-center">
              {module.name}
            </h2>

            <div className="absolute -top-4 -right-4 bg-white rounded-full w-10 h-10 flex items-center justify-center text-green-700 shadow-md text-sm font-bold">
              {index + 1}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;