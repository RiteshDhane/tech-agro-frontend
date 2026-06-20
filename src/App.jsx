// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// ---------- Pages ----------
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Dashboard from "./pages/Dashboard";
import CropRecommendation from "./pages/CropRecommendation";
import LeafDiseaseDetection from "./pages/LeafDiseaseDetection";
import YieldForecast from "./pages/YieldForecast";
import MonthlyReportAnalytics from "./pages/MonthlyReportAnalytics";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/module/crop-recommendation"
          element={<CropRecommendation />}
        />

        <Route
          path="/module/leaf-disease-detection"
          element={<LeafDiseaseDetection />}
        />

        <Route
          path="/module/report-analytics"
          element={<MonthlyReportAnalytics />}
        />

        <Route
          path="/module/yield-forecasting-module"
          element={<YieldForecast />}
        />

        <Route
          path="*"
          element={<h2 style={{ textAlign: "center" }}>404 Page Not Found</h2>}
        />
      </Routes>
    </Router>
  );
}

export default App;