import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";

const yieldData = [
  { month: "Jan", yield: 2.1 },
  { month: "Feb", yield: 2.5 },
  { month: "Mar", yield: 3.0 },
  { month: "Apr", yield: 3.8 },
  { month: "May", yield: 4.2 },
  { month: "Jun", yield: 4.8 },
];

const priceData = [
  { month: "Jan", price: 1800 },
  { month: "Feb", price: 2000 },
  { month: "Mar", price: 2100 },
  { month: "Apr", price: 1950 },
  { month: "May", price: 2200 },
  { month: "Jun", price: 2400 },
];

const ReportAnalytics = () => {
  return (
    <div style={styles.page}>
      <h2 style={styles.title}>
        📊 Farm Report & Analytics
      </h2>

      <div style={styles.chartCard}>
        <h3>🌾 Yield Trend</h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={yieldData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="yield"
              stroke="#2e7d32"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={styles.chartCard}>
        <h3>💰 Market Price Trend</h3>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={priceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="price"
              fill="#1976d2"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f1f8e9",
    padding: 30,
  },

  title: {
    textAlign: "center",
    color: "#2e7d32",
    marginBottom: 30,
  },

  chartCard: {
    background: "white",
    padding: 20,
    borderRadius: 12,
    boxShadow: "0 0 15px rgba(0,0,0,0.1)",
    marginBottom: 30,
  },
};

export default ReportAnalytics;