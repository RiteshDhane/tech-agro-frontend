import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginFarmer, translateText } from "../services/api";

const LoginPage = () => {
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [language, setLanguage] = useState("en");
  const [labels, setLabels] = useState({
    loginTitle: "Farmer Login",
    email: "Email",
    password: "Password",
    submit: "Login",
    dontHaveAccount: "Don't have an account?",
    register: "Register",
    selectLanguage: "Select Language",
  });

  // Translate labels based on selected language
  const updateLabels = async (lang) => {
    setLanguage(lang);
    try {
      const translated = {};
      for (const key in labels) {
        translated[key] = await translateText(labels[key], lang);
      }
      setLabels(translated);
    } catch (error) {
      console.log("Translation failed — fallback to English.");
    }
  };

  useEffect(() => {
    updateLabels(language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    if (!loginData.email || !loginData.password) {
      alert("Please fill in both email and password!");
      return;
    }

    try {
      // Call backend login API
      const farmer = await loginFarmer({
        email: loginData.email,
        password: loginData.password, // Backend will hash and compare
      });

      if (farmer && farmer.farmerId) {
        alert("✅ Login successful!");
        // Save farmer info or token if you implement JWT
        navigate("/dashboard"); // Redirect to dashboard
      } else {
        alert("⚠️ Invalid credentials. Try again.");
      }
    } catch (error) {
      console.error("Login API error:", error);
      alert(
        "❌ Login failed. Make sure backend is running and credentials are correct."
      );
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-400 to-green-700 p-4">
      <div className="bg-white shadow-2xl rounded-3xl p-8 w-full max-w-sm transform transition-all duration-500 hover:scale-105">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-extrabold text-green-700 mb-2">
            🌾 {labels.loginTitle}
          </h1>
          <p className="text-gray-500">Welcome back, grow smart!</p>
        </div>

        <input
          type="email"
          name="email"
          placeholder={labels.email}
          value={loginData.email}
          onChange={handleChange}
          className="w-full mb-4 p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
        />

        <input
          type="password"
          name="password"
          placeholder={labels.password}
          value={loginData.password}
          onChange={handleChange}
          className="w-full mb-6 p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
        />

        <button
          onClick={handleLogin}
          className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md"
        >
          {labels.submit}
        </button>

        <div className="text-center mt-5">
          <p className="text-sm text-gray-600">
            {labels.dontHaveAccount}{" "}
            <button
              className="text-green-700 font-semibold hover:underline"
              onClick={() => navigate("/register")}
            >
              {labels.register}
            </button>
          </p>
        </div>

        <div className="flex flex-col items-center mt-6">
          <label className="mb-2 font-semibold">{labels.selectLanguage}:</label>
          <select
            value={language}
            onChange={(e) => updateLabels(e.target.value)}
            className="p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="mr">Marathi</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
