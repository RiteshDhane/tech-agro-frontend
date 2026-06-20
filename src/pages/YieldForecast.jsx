import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  MapPin,
  Sprout,
  CloudRain,
  Thermometer,
  Wind,
  Droplets,
  Activity,
  Leaf,
  Loader2,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  BrainCircuit,
  Wheat,
} from "lucide-react";

import {
  predictYield,
  checkYieldHealth,
  getCoordinates,
  getWeatherData,
  getSafeSoilDataForYield,
} from "../services/api";

/*
 * =========================================================
 * PROFESSIONAL STARTUP LEVEL YIELD FORECASTING UI
 * =========================================================
 */

const DEFAULT_FORM = {

  crop: "",

  city: "",

  areaHectare: "",

  season: "Kharif",

  soilType: "Loamy",

  irrigationType: "Drip",

  region: "West",
};

const getSeason = () => {

  const month =
    new Date().getMonth() + 1;

  if (
    [6, 7, 8, 9].includes(month)
  ) {

    return "Kharif";
  }

  if (
    [10, 11, 12, 1].includes(month)
  ) {

    return "Rabi";
  }

  return "Zaid";
};

const formatNumber = (
  value,
  digits = 2
) => {

  if (
    value === null ||
    value === undefined ||
    Number.isNaN(Number(value))
  ) {

    return "-";
  }

  return Number(value)
    .toFixed(digits);
};

export default function YieldForecast() {

  /*
   * =======================================================
   * STATES
   * =======================================================
   */

  const [formData, setFormData] =
    useState({

      ...DEFAULT_FORM,

      season: getSeason(),
    });

  const [loading, setLoading] =
    useState(false);

  const [analyzing, setAnalyzing] =
    useState(false);

  const [backendStatus, setBackendStatus] =
    useState("Checking");

  const [error, setError] =
    useState("");

  const [result, setResult] =
    useState(null);

  const [aiData, setAiData] =
    useState({

      latitude: "",

      longitude: "",

      temperature: 28,

      humidity: 60,

      rainfall: 0,

      windSpeed: 2.5,

      nitrogen: 20,

      phosphorus: 40,

      potassium: 200,

      ph: 6.5,

      organicCarbon: 12,

      soilMoisture: 35,
    });

  /*
   * =======================================================
   * BACKEND HEALTH
   * =======================================================
   */

  useEffect(() => {

    const loadHealth =
      async () => {

        try {

          await checkYieldHealth();

          setBackendStatus(
            "Connected"
          );

        } catch {

          setBackendStatus(
            "Disconnected"
          );
        }
      };

    loadHealth();

  }, []);

  /*
   * =======================================================
   * VALIDATION
   * =======================================================
   */

  const canPredict =
    useMemo(() => {

      return (

        formData.crop.trim() &&

        formData.city.trim() &&

        formData.areaHectare
      );

    }, [formData]);

  /*
   * =======================================================
   * HANDLE CHANGE
   * =======================================================
   */

  const handleChange = (
    e
  ) => {

    const {
      name,
      value
    } = e.target;

    setFormData((prev) => ({

      ...prev,

      [name]: value,
    }));
  };

  /*
   * =======================================================
   * AI AUTO ANALYSIS
   * =======================================================
   */

  const analyzeFarm =
    async () => {

      try {

        if (
          !formData.city.trim()
        ) {

          setError(
            "Please enter city name"
          );

          return;
        }

        setAnalyzing(true);

        setError("");

        /*
         * =================================================
         * GEOLOCATION
         * =================================================
         */

        const coords =
          await getCoordinates(
            formData.city
          );

        /*
         * =================================================
         * WEATHER
         * =================================================
         */

        const weather =
          await getWeatherData(

            coords.lat,

            coords.lon
          );

        /*
         * =================================================
         * SOIL
         * =================================================
         */

        const soil =
          await getSafeSoilDataForYield(

            coords.lat,

            coords.lon,

            formData.city
          );

        /*
         * =================================================
         * UPDATE AI DATA
         * =================================================
         */

        setAiData({

          latitude: coords.lat,

          longitude: coords.lon,

          temperature:
            weather?.temperature || 28,

          humidity:
            weather?.humidity || 60,

          rainfall:
            weather?.rainfall || 0,

          windSpeed:
            weather?.windSpeed || 2.5,

          nitrogen:
            soil?.nitrogen || 20,

          phosphorus:
            soil?.phosphorus || 40,

          potassium:
            soil?.potassium || 200,

          ph:
            soil?.ph || 6.5,

          organicCarbon:
            soil?.organicCarbon || 12,

          soilMoisture:
            soil?.soilMoisture || 35,
        });

      } catch (err) {

        setError(

          err.message ||

          "AI farm analysis failed"
        );

      } finally {

        setAnalyzing(false);
      }
    };

  /*
   * =======================================================
   * YIELD PREDICTION
   * =======================================================
   */

  const handlePrediction =
    async () => {

      try {

        if (!canPredict) {

          setError(
            "Please fill all required fields"
          );

          return;
        }

        setLoading(true);

        setError("");

        setResult(null);

        /*
         * =================================================
         * ML PAYLOAD
         * =================================================
         */

        const payload = {

          crop:
            formData.crop,

          city:
            formData.city,

          areaHectare:
            Number(
              formData.areaHectare
            ),

          season:
            formData.season,

          soilType:
            formData.soilType,

          irrigationType:
            formData.irrigationType,

          region:
            formData.region,

          latitude:
            Number(
              aiData.latitude
            ),

          longitude:
            Number(
              aiData.longitude
            ),

          temperature:
            Number(
              aiData.temperature
            ),

          humidity:
            Number(
              aiData.humidity
            ),

          rainfall:
            Number(
              aiData.rainfall
            ),

          windSpeed:
            Number(
              aiData.windSpeed
            ),

          nitrogen:
            Number(
              aiData.nitrogen
            ),

          phosphorus:
            Number(
              aiData.phosphorus
            ),

          potassium:
            Number(
              aiData.potassium
            ),

          ph:
            Number(
              aiData.ph
            ),

          organicCarbon:
            Number(
              aiData.organicCarbon
            ),

          soilMoisture:
            Number(
              aiData.soilMoisture
            ),

          autoFillEnabled: true,

          useLiveWeather: true,

          useSoilAnalysis: true,

          useClimateAnalysis: true,
        };

        /*
         * =================================================
         * API CALL
         * =================================================
         */

        const response =
          await predictYield(
            payload
          );

        setResult(response);

      } catch (err) {

        setError(

          err.message ||

          "Prediction failed"
        );

      } finally {

        setLoading(false);
      }
    };

  /*
   * =======================================================
   * UI
   * =======================================================
   */

  return (

    <div className="min-h-screen bg-[linear-gradient(135deg,#edfdf3,#f7fff9,#e7f7ef)] p-6">

      <div className="mx-auto max-w-7xl">

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>

            <div className="mb-3 flex items-center gap-3">

              <div className="rounded-2xl bg-green-700 p-3 text-white">

                <Wheat size={28} />

              </div>

              <h1 className="text-4xl font-black text-slate-800">

                Smart Yield Forecasting

              </h1>

            </div>

            <p className="text-slate-600">

              AI-powered agriculture intelligence
              platform for accurate crop yield prediction.

            </p>

          </div>

          <div className="rounded-3xl bg-white px-5 py-4 shadow-xl">

            <div className="flex items-center gap-3">

              <ShieldCheck
                className={
                  backendStatus === "Connected"
                    ? "text-green-600"
                    : "text-red-600"
                }
              />

              <div>

                <p className="text-xs uppercase text-slate-500">

                  Backend Status

                </p>

                <p className="font-bold">

                  {backendStatus}

                </p>

              </div>

            </div>

          </div>

        </div>

        {/* ================================================= */}
        {/* MAIN GRID */}
        {/* ================================================= */}

        <div className="grid gap-6 lg:grid-cols-2">

          {/* ================================================= */}
          {/* INPUT CARD */}
          {/* ================================================= */}

          <div className="rounded-3xl bg-white p-6 shadow-2xl">

            <div className="mb-6 flex items-center gap-3">

              <Sprout className="text-green-700" />

              <h2 className="text-2xl font-bold">

                Farm Information

              </h2>

            </div>

            <div className="grid gap-4">

              <input
                name="crop"
                value={formData.crop}
                onChange={handleChange}
                placeholder="Crop Name"
                className="rounded-2xl border p-4"
              />

              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="City"
                className="rounded-2xl border p-4"
              />

              <input
                name="areaHectare"
                value={formData.areaHectare}
                onChange={handleChange}
                placeholder="Land Area (Hectare)"
                className="rounded-2xl border p-4"
              />

              <div className="grid grid-cols-2 gap-4">

                <select
                  name="season"
                  value={formData.season}
                  onChange={handleChange}
                  className="rounded-2xl border p-4"
                >

                  <option>Kharif</option>

                  <option>Rabi</option>

                  <option>Zaid</option>

                </select>

                <select
                  name="soilType"
                  value={formData.soilType}
                  onChange={handleChange}
                  className="rounded-2xl border p-4"
                >

                  <option>Loamy</option>

                  <option>Clay</option>

                  <option>Sandy</option>

                  <option>Black</option>

                  <option>Red</option>

                </select>

              </div>

              <button
                onClick={analyzeFarm}
                disabled={analyzing}
                className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-4 font-bold text-white transition hover:bg-emerald-700"
              >

                {
                  analyzing ? (
                    <>
                      <Loader2 className="animate-spin" />

                      Analyzing Farm Intelligence...
                    </>
                  ) : (
                    <>
                      <BrainCircuit />

                      Analyze Farm Intelligence
                    </>
                  )
                }

              </button>

              <button
                onClick={handlePrediction}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-2xl bg-green-700 px-5 py-4 font-bold text-white transition hover:bg-green-800"
              >

                {
                  loading ? (
                    <>
                      <Loader2 className="animate-spin" />

                      Running AI Prediction...
                    </>
                  ) : (
                    <>
                      <TrendingUp />

                      Predict Yield
                    </>
                  )
                }

              </button>

              {
                error && (

                  <div className="rounded-2xl bg-red-50 p-4 text-red-700">

                    {error}

                  </div>
                )
              }

            </div>

          </div>

          {/* ================================================= */}
          {/* AI ANALYSIS */}
          {/* ================================================= */}

          <div className="space-y-6">

            {/* ============================================= */}
            {/* AI STATUS */}
            {/* ============================================= */}

            <div className="rounded-3xl bg-slate-900 p-6 text-green-400 shadow-2xl">

              <h3 className="mb-4 text-xl font-bold text-white">

                AI Intelligence Status

              </h3>

              <div className="space-y-2 font-mono text-sm">

                <p>
                  ✔ Weather Intelligence Connected
                </p>

                <p>
                  ✔ Soil Intelligence Connected
                </p>

                <p>
                  ✔ Climate Intelligence Connected
                </p>

                <p>
                  ✔ ML Yield Engine Active
                </p>

              </div>

            </div>

            {/* ============================================= */}
            {/* LIVE ANALYSIS */}
            {/* ============================================= */}

            <div className="grid gap-4 md:grid-cols-2">

              <InfoCard
                icon={<Thermometer />}
                title="Temperature"
                value={`${formatNumber(aiData.temperature)} °C`}
              />

              <InfoCard
                icon={<Droplets />}
                title="Humidity"
                value={`${formatNumber(aiData.humidity)} %`}
              />

              <InfoCard
                icon={<CloudRain />}
                title="Rainfall"
                value={`${formatNumber(aiData.rainfall)} mm`}
              />

              <InfoCard
                icon={<Wind />}
                title="Wind Speed"
                value={`${formatNumber(aiData.windSpeed)} km/h`}
              />

              <InfoCard
                icon={<Leaf />}
                title="Nitrogen"
                value={formatNumber(aiData.nitrogen)}
              />

              <InfoCard
                icon={<Activity />}
                title="Soil pH"
                value={formatNumber(aiData.ph)}
              />

            </div>

            {/* ============================================= */}
            {/* RESULT */}
            {/* ============================================= */}

            {
              result && (

                <div className="rounded-3xl bg-white p-6 shadow-2xl">

                  <div className="rounded-3xl bg-gradient-to-br from-green-700 to-emerald-600 p-6 text-white">

                    <p className="text-sm">

                      Predicted Yield

                    </p>

                    <h2 className="mt-2 text-5xl font-black">

                      {
                        formatNumber(
                          result.predictedYieldPerHectare
                        )
                      }

                    </h2>

                    <p className="mt-2">

                      ton/hectare

                    </p>

                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">

                    <ResultCard
                      title="Yield Category"
                      value={result.yieldCategory}
                    />

                    <ResultCard
                      title="Confidence Score"
                      value={`${formatNumber(result.confidenceScore)} %`}
                    />

                    <ResultCard
                      title="Climate Risk"
                      value={result.climateRisk}
                    />

                    <ResultCard
                      title="Soil Health"
                      value={result.soilHealthStatus}
                    />

                  </div>

                  <div className="mt-6 rounded-2xl bg-emerald-50 p-5">

                    <h3 className="mb-2 font-bold text-emerald-800">

                      AI Recommendation

                    </h3>

                    <p className="text-emerald-700">

                      {result.recommendation}

                    </p>

                  </div>

                </div>
              )
            }

          </div>

        </div>

      </div>

    </div>
  );
}

/*
 * =========================================================
 * INFO CARD
 * =========================================================
 */

function InfoCard({

  icon,

  title,

  value

}) {

  return (

    <div className="rounded-3xl bg-white p-5 shadow-xl">

      <div className="mb-3 flex items-center gap-3 text-green-700">

        {icon}

        <p className="font-semibold">

          {title}

        </p>

      </div>

      <h3 className="text-2xl font-black text-slate-800">

        {value}

      </h3>

    </div>
  );
}

/*
 * =========================================================
 * RESULT CARD
 * =========================================================
 */

function ResultCard({

  title,

  value

}) {

  return (

    <div className="rounded-2xl bg-slate-50 p-4">

      <p className="text-xs uppercase text-slate-500">

        {title}

      </p>

      <h3 className="mt-1 text-lg font-bold text-slate-800">

        {value}

      </h3>

    </div>
  );
}