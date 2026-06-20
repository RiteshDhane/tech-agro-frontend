import React, { useState, useEffect } from "react";
import { registerFarmer, translateText } from "../services/api";
import { useNavigate } from "react-router-dom";

function RegisterPage() {
  const navigate = useNavigate();

  const [farmerData, setFarmerData] = useState({
    fullName: "",
    mobile: "",
    email: "",
    password: "",
    farmerType: "",
    location: "",
    language: "en",
    groupName: "",
    crops: "",
    farmSize: "",
    farmingMethod: "",
    irrigation: "",
    bankAccount: "",
    schemaId: "",
  });

  const [language, setLanguage] = useState("en");
  const [labels, setLabels] = useState({
    title: "Farmer Registration",
    fullName: "Full Name",
    mobile: "Mobile Number",
    email: "Email",
    password: "Password",
    farmerType: "Farmer Type",
    location: "Location",
    language: "Preferred Language",
    groupName: "Group Name",
    crops: "Crops",
    farmSize: "Farm Size",
    farmingMethod: "Farming Method",
    irrigation: "Irrigation",
    bankAccount: "Bank Account Number",
    schemaId: "Scheme ID",
    submit: "Register",
    alreadyAccount: "Already have an account?",
    login: "Login",
    selectLanguage: "Select Language",
  });

  // Translate labels only once when language changes
  const updateLabels = async (lang) => {
    setLanguage(lang);
    try {
      const translated = {};
      for (const key in labels) {
        // Skip already translated language
        translated[key] = key === "title" ? labels[key] : await translateText(labels[key], lang);
      }
      setLabels(translated);
    } catch (error) {
      console.error("Translation failed. Using English fallback.");
    }
  };

  const handleChange = (e) => {
    setFarmerData({ ...farmerData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      // Make sure language is included
      const response = await registerFarmer({ ...farmerData, language });
      alert("✅ " + response);
      navigate("/login");
    } catch (error) {
      alert("❌ " + error.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-300 to-green-700 p-4">
      <div className="bg-white shadow-2xl rounded-3xl p-8 w-full max-w-md overflow-y-auto max-h-[90vh]">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold text-green-700 mb-2">
            🌾 {labels.title}
          </h1>
          <p className="text-gray-500">Join the future of smart farming!</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {Object.keys(farmerData)
            .filter((key) => key !== "language")
            .map((field) => (
              <input
                key={field}
                type={field === "password" ? "password" : "text"}
                name={field}
                value={farmerData[field]}
                placeholder={labels[field] || field}
                onChange={handleChange}
                className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            ))}

          {/* Language Selector */}
          <div className="flex flex-col items-start">
            <label className="font-semibold mb-1">{labels.selectLanguage}</label>
            <select
              value={language}
              onChange={(e) => updateLabels(e.target.value)}
              className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="mr">Marathi</option>
            </select>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md"
          >
            {labels.submit}
          </button>

          {/* Navigation to Login */}
          <div className="text-center mt-4">
            <p className="text-sm text-gray-600">
              {labels.alreadyAccount}{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-green-700 font-semibold hover:underline"
              >
                {labels.login}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
