// src/pages/MonthlyReportAnalytics.jsx

import React, { useMemo, useState } from "react";
import {
  createMonthlyReport,
  analyzeMonthlyReport,
  getCoordinates,
  getWeatherData,
  getSafeSoilDataForYield,
} from "../services/api";

const initialForm = {
  farmerId: "",
  farmerName: "",
  city: "",
  state: "",
  cropName: "",
  season: "",
  soilType: "Loamy",
  farmSize: "",
  irrigationType: "",
  cultivationCost: "",
  fertilizerCost: "",
  pesticideCost: "",
  labourCost: "",
  transportCost: "",
  totalProduction: "",
  marketPrice: "",
  notes: "",
};

const ReportAnalytics = () => {
  const [form, setForm] = useState(initialForm);
  const [report, setReport] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const totalExpense = useMemo(() => {
    const values = [
      form.cultivationCost,
      form.fertilizerCost,
      form.pesticideCost,
      form.labourCost,
      form.transportCost,
    ];

    return values.reduce(
      (sum, val) => sum + (parseFloat(val) || 0),
      0
    );
  }, [
    form.cultivationCost,
    form.fertilizerCost,
    form.pesticideCost,
    form.labourCost,
    form.transportCost,
  ]);

  const totalSales = useMemo(() => {
    return (
      (parseFloat(form.totalProduction) || 0) *
      (parseFloat(form.marketPrice) || 0)
    );
  }, [
    form.totalProduction,
    form.marketPrice,
  ]);

  const yieldPerAcre = useMemo(() => {
    const production =
      parseFloat(form.totalProduction) || 0;

    const farmSize =
      parseFloat(form.farmSize) || 1;

    return (
      production / farmSize
    ).toFixed(2);
  }, [
    form.totalProduction,
    form.farmSize,
  ]);

  const estimatedProfit = useMemo(() => {
    return totalSales - totalExpense;
  }, [totalSales, totalExpense]);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAutoFillLiveData = async () => {
    try {
      if (!form.city) {
        alert("Please enter city first.");
        return;
      }

      const coords =
        await getCoordinates(form.city);

      const weather =
        await getWeatherData(
          coords.lat,
          coords.lon
        );

      const soil =
        await getSafeSoilDataForYield(
          coords.lat,
          coords.lon,
          form.city
        );

      alert(
        `Live data loaded.\nWeather: ${
          weather?.temperature ?? "-"
        }°C, Humidity: ${
          weather?.humidity ?? "-"
        }%\nSoil pH: ${
          soil?.ph ?? "-"
        }`
      );

      setForm((prev) => ({
        ...prev,
        soilType:
          prev.soilType || "Loamy",
      }));
    } catch (error) {
      console.error(error);
      alert("Live data autofill failed.");
    }
  };

  const handleGenerate = async () => {
    try {
      setLoading(true);

      const payload = {
        ...form,
        totalSales,
        yieldPerAcre,
        totalExpense,
        estimatedProfit,
      };

      const generatedReport =
        await createMonthlyReport(
          payload
        );

      setReport(generatedReport);

      const generatedAnalysis =
        await analyzeMonthlyReport(
          payload
        );

      setAnalysis(
        generatedAnalysis
      );

      alert(
        "✅ Report generated successfully"
      );
    } catch (error) {
      console.error(error);

      alert(
        error.message ||
          "Failed to generate report"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-purple-100 p-6">
      <div className="max-w-7xl mx-auto">

        <h1 className="text-4xl font-bold text-green-700 mb-2">
          📘 Report & Analytics
        </h1>

        <p className="text-gray-600 mb-6">
          Useful professional report for Indian farmers with income,
          expense, productivity and risk analysis.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div className="bg-white rounded-3xl shadow-xl p-6">

            <h2 className="text-2xl font-semibold text-purple-700 mb-4">
              Enter Farm Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <input
                className="p-3 border rounded-xl"
                name="farmerId"
                placeholder="Farmer ID"
                value={form.farmerId}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="farmerName"
                placeholder="Farmer Name"
                value={form.farmerName}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="city"
                placeholder="City"
                value={form.city}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="state"
                placeholder="State"
                value={form.state}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="cropName"
                placeholder="Crop Name"
                value={form.cropName}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="season"
                placeholder="Season"
                value={form.season}
                onChange={handleChange}
              />

              <select
                className="p-3 border rounded-xl"
                name="soilType"
                value={form.soilType}
                onChange={handleChange}
              >
                <option value="Loamy">Loamy</option>
                <option value="Black">Black</option>
                <option value="Red">Red</option>
                <option value="Alluvial">Alluvial</option>
                <option value="Clayey">Clayey</option>
                <option value="Sandy">Sandy</option>
                <option value="Laterite">Laterite</option>
              </select>

              <input
                className="p-3 border rounded-xl"
                name="farmSize"
                placeholder="Farm Size (acre)"
                value={form.farmSize}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="irrigationType"
                placeholder="Irrigation Type"
                value={form.irrigationType}
                onChange={handleChange}
              />

                            <input
                className="p-3 border rounded-xl"
                name="cultivationCost"
                placeholder="Cultivation Cost"
                value={form.cultivationCost}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="fertilizerCost"
                placeholder="Fertilizer Cost"
                value={form.fertilizerCost}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="pesticideCost"
                placeholder="Pesticide Cost"
                value={form.pesticideCost}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="labourCost"
                placeholder="Labour Cost"
                value={form.labourCost}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="transportCost"
                placeholder="Transport Cost"
                value={form.transportCost}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="totalProduction"
                placeholder="Total Production"
                value={form.totalProduction}
                onChange={handleChange}
              />

              <input
                className="p-3 border rounded-xl"
                name="marketPrice"
                placeholder="Market Price Per Unit"
                value={form.marketPrice}
                onChange={handleChange}
              />
            </div>

            <textarea
              className="w-full mt-4 p-3 border rounded-xl"
              rows="4"
              name="notes"
              placeholder="Additional Notes"
              value={form.notes}
              onChange={handleChange}
            />

            <div className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-4">

              <div className="bg-red-50 p-4 rounded-2xl">
                <p className="text-sm text-gray-500">
                  Total Expense
                </p>

                <h3 className="text-xl font-bold text-red-600">
                  ₹ {totalExpense.toFixed(2)}
                </h3>
              </div>

              <div className="bg-blue-50 p-4 rounded-2xl">
                <p className="text-sm text-gray-500">
                  Total Sales
                </p>

                <h3 className="text-xl font-bold text-blue-700">
                  ₹ {totalSales.toFixed(2)}
                </h3>
              </div>

              <div className="bg-green-50 p-4 rounded-2xl">
                <p className="text-sm text-gray-500">
                  Yield / Acre
                </p>

                <h3 className="text-xl font-bold text-green-700">
                  {yieldPerAcre}
                </h3>
              </div>

              <div className="bg-purple-50 p-4 rounded-2xl">
                <p className="text-sm text-gray-500">
                  Estimated Profit
                </p>

                <h3 className="text-xl font-bold text-purple-700">
                  ₹ {estimatedProfit.toFixed(2)}
                </h3>
              </div>

              <div className="bg-yellow-50 p-4 rounded-2xl">
                <p className="text-sm text-gray-500">
                  Status
                </p>

                <h3 className="text-xl font-bold text-yellow-700">
                  {estimatedProfit >= 0
                    ? "Profitable"
                    : "Loss"}
                </h3>
              </div>

            </div>

            <div className="flex flex-wrap gap-3 mt-6">

              <button
                onClick={handleAutoFillLiveData}
                className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700"
              >
                Auto Fill Live Data
              </button>

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="bg-purple-600 text-white px-5 py-3 rounded-xl hover:bg-purple-700 disabled:opacity-50"
              >
                {loading
                  ? "Generating..."
                  : "Generate Report"}
              </button>

            </div>

          </div>

                    <div className="space-y-6">

            {report && (
              <div className="bg-white rounded-3xl shadow-xl p-6">

                <h2 className="text-2xl font-semibold text-green-700 mb-4">
                  Generated Report
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">

                  <div>
                    <strong>Farmer:</strong>{" "}
                    {report.farmerName}
                  </div>

                  <div>
                    <strong>Crop:</strong>{" "}
                    {report.cropName}
                  </div>

                  <div>
                    <strong>Location:</strong>{" "}
                    {report.city}, {report.state}
                  </div>

                  <div>
                    <strong>Season:</strong>{" "}
                    {report.season}
                  </div>

                  <div>
                    <strong>Farm Size:</strong>{" "}
                    {report.farmSize}
                  </div>

                  <div>
                    <strong>Irrigation:</strong>{" "}
                    {report.irrigationType}
                  </div>

                  <div>
                    <strong>Total Expense:</strong> ₹{" "}
                    {report.totalExpense}
                  </div>

                  <div>
                    <strong>Total Sales:</strong> ₹{" "}
                    {report.totalSales}
                  </div>

                  <div>
                    <strong>Profit:</strong> ₹{" "}
                    {report.estimatedProfit}
                  </div>

                  <div>
                    <strong>Yield/Acre:</strong>{" "}
                    {report.yieldPerAcre}
                  </div>

                  <div>
                    <strong>Profit Margin:</strong>{" "}
                    {report.profitMargin}%
                  </div>

                  <div>
                    <strong>Efficiency Score:</strong>{" "}
                    {report.efficiencyScore}/100
                  </div>

                </div>

              </div>
            )}

            {analysis && (
              <div className="bg-white rounded-3xl shadow-xl p-6">

                <h2 className="text-2xl font-semibold text-purple-700 mb-4">
                  AI Analysis
                </h2>

                <div className="space-y-3 text-left">

                  <p>
                    <strong>
                      Financial Health:
                    </strong>{" "}
                    {analysis.financialHealth}
                  </p>

                  <p>
                    <strong>
                      Risk Level:
                    </strong>{" "}
                    {analysis.riskLevel}
                  </p>

                  <p>
                    <strong>
                      Productivity Level:
                    </strong>{" "}
                    {analysis.productivityLevel}
                  </p>

                  <p>
                    <strong>
                      Recommendation:
                    </strong>{" "}
                    {analysis.recommendation}
                  </p>

                  <p>
                    <strong>
                      Advisory:
                    </strong>{" "}
                    {analysis.advisory}
                  </p>

                </div>

                <div className="mt-5">

                  <h3 className="font-semibold text-lg mb-2">
                    Top Suggestions
                  </h3>

                  <ul className="list-disc list-inside text-gray-700">

                    {analysis.suggestions?.map(
                      (item, index) => (
                        <li key={index}>
                          {item}
                        </li>
                      )
                    )}

                  </ul>

                </div>

              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};

export default ReportAnalytics;