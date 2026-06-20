import axios from "axios";

// ==========================================================
// 🌐 BASE API CONFIGURATION
// ==========================================================
const API = axios.create({
  baseURL: "http://localhost:8070/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 120000,
});

// ==========================================================
// 🔐 AUTH TOKEN HELPERS
// ==========================================================
export const setAuthToken = (token) => {
  if (token) {
    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    localStorage.setItem("authToken", token);
    console.log("🔐 Auth token set");
  } else {
    delete API.defaults.headers.common["Authorization"];
    localStorage.removeItem("authToken");
    console.log("🔓 Auth token removed");
  }
};

/*
 * ==========================================================
 * 🔐 INITIALIZE API
 * ==========================================================
 */

export const initializeAPI = () => {

  try {

    const token =
      localStorage.getItem(
        "authToken"
      );

    /*
     * ======================================================
     * SAFE TOKEN CHECK
     * ======================================================
     */

    if (
      token &&
      token !== "null" &&
      token !== "undefined"
    ) {

      setAuthToken(token);

      console.log(
        "🔐 Auth token initialized"
      );

    } else {

      console.warn(
        "⚠️ No valid auth token found"
      );
    }

  } catch (error) {

    console.error(
      "❌ Failed to initialize API",
      error
    );
  }
};

/*
 * ==========================================================
 * 🛠️ ERROR HELPER
 * ==========================================================
 */

const getErrorMessage = (
  err
) => {

  /*
   * ========================================================
   * BACKEND MESSAGE
   * ========================================================
   */

  if (
    err?.response?.data?.message
  ) {

    return err.response.data.message;
  }

  /*
   * ========================================================
   * BACKEND ERROR
   * ========================================================
   */

  if (
    err?.response?.data?.error
  ) {

    return err.response.data.error;
  }

  /*
   * ========================================================
   * VALIDATION ERRORS
   * ========================================================
   */

  if (
    err?.response?.data?.errors
  ) {

    return JSON.stringify(

      err.response.data.errors
    );
  }

  /*
   * ========================================================
   * NETWORK ERROR
   * ========================================================
   */

  if (err?.request) {

    return (
      "Backend server not responding"
    );
  }

  /*
   * ========================================================
   * NORMAL ERROR
   * ========================================================
   */

  if (err?.message) {

    return err.message;
  }

  /*
   * ========================================================
   * UNKNOWN
   * ========================================================
   */

  return "Something went wrong";
};

/*
 * ==========================================================
 * 🛰️ REQUEST INTERCEPTOR
 * ==========================================================
 */

API.interceptors.request.use(

  (config) => {

    /*
     * ======================================================
     * SAFE LOG DATA
     * ======================================================
     */

    let requestData = "";

    if (config.params) {

      requestData =
        config.params;

    } else if (
      config.data instanceof FormData
    ) {

      requestData =
        "[FormData]";
    } else {

      requestData =
        config.data || "";
    }

    console.log(

      `🔵 ${config.method?.toUpperCase()} ${config.url}`,

      requestData
    );

    /*
     * ======================================================
     * AUTO AUTH TOKEN
     * ======================================================
     */

    const token =
      localStorage.getItem(
        "authToken"
      );

    if (
      token &&
      token !== "null"
    ) {

      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },

  (error) => {

    console.error(
      "❌ Request Error:",
      error
    );

    return Promise.reject(error);
  }
);

/*
 * ==========================================================
 * 🛰️ RESPONSE INTERCEPTOR
 * ==========================================================
 */

API.interceptors.response.use(

  (response) => {

    console.log(

      `✅ Response from ${response.config.url}:`,

      response.data
    );

    return response;
  },

  (error) => {

    /*
     * ======================================================
     * RESPONSE ERROR
     * ======================================================
     */

    if (error.response) {

      console.error(

        `❌ ${error.response.status} Error:`,

        error.response.data
      );

      /*
       * ====================================================
       * TOKEN EXPIRED
       * ====================================================
       */

      if (
        error.response.status === 401
      ) {

        console.warn(
          "🔒 Unauthorized access"
        );
      }

    }

    /*
     * ======================================================
     * SERVER NOT RESPONDING
     * ======================================================
     */

    else if (error.request) {

      console.error(

        "❌ No Response from Server:",

        error.request
      );
    }

    /*
     * ======================================================
     * REQUEST SETUP ERROR
     * ======================================================
     */

    else {

      console.error(

        "❌ Request Setup Error:",

        error.message
      );
    }

    return Promise.reject(error);
  }
);

initializeAPI();

export {

  getErrorMessage
};
// ==========================================================
// 👨‍🌾 FARMER AUTHENTICATION
// ==========================================================
export const registerFarmer = async (farmerData) => {
  try {
    const res = await API.post("/farmer/register", farmerData);
    return res.data;
  } catch (err) {
    console.error("❌ Registration API Error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Registration failed. Please try again.");
  }
};

export const loginFarmer = async (loginData) => {
  try {
    const res = await API.post("/farmer/login", loginData);

    if (res.data.token) {
      setAuthToken(res.data.token);
    }

    return res.data;
  } catch (err) {
    console.error("❌ Login API Error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Login failed. Please check credentials.");
  }
};

export const logoutFarmer = () => {
  setAuthToken(null);
  localStorage.removeItem("authToken");
  localStorage.removeItem("userData");
  console.log("👋 User logged out");
};

// ==========================================================
// 🌍 TRANSLATION API
// ==========================================================
export const translateText = async (text, targetLang) => {
  try {
    const res = await API.post("/translate", { text, targetLang });
    return res.data?.translatedText || res.data || text;
  } catch (err) {
    console.error("❌ Translation API Error:", err.response?.data || err.message);
    return text;
  }
};

// ==========================================================
// 🌱 CROP IDENTIFICATION
// ==========================================================
export const identifyCrop = async (cropData) => {
  try {
    const res = await API.post("/crop/identify", cropData);
    return res.data;
  } catch (err) {
    console.error("❌ Crop Identification API Error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Crop identification failed.");
  }
};

// ==========================================================
// 🌍 GEOLOCATION & EXTERNAL DATA SERVICES
// ==========================================================
const OPEN_WEATHER_KEY = "08774be0e0a293fe63319562e18f7556";

const DEFAULT_SOIL_DATA = {
  nitrogen: 20,
  phosphorus: 40,
  potassium: 200,
  ph: 6.5,
  organicCarbon: 12,
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const safeNumber = (value, fallback) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

export const getCoordinates = async (city) => {
  try {
    const geoRes = await axios.get(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${OPEN_WEATHER_KEY}`,
      { timeout: 10000 }
    );

    if (!geoRes.data || geoRes.data.length === 0) {
      throw new Error("City not found. Please check spelling and try again.");
    }

    const { lat, lon, name, country } = geoRes.data[0];
    console.log(`📍 Found: ${name}, ${country} (${lat}, ${lon})`);

    return { lat, lon, name, country };
  } catch (err) {
    console.error("❌ Geolocation Error:", err.message);
    throw new Error(`Failed to get coordinates for "${city}". ${err.message}`);
  }
};

export const getSoilData = async (lat, lon) => {
  const maxRetries = 3;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🌱 Fetching soil data... Attempt ${attempt}/${maxRetries}`);

      const soilRes = await axios.get(
        "https://rest.isric.org/soilgrids/v2.0/properties/query",
        {
          params: {
            lon,
            lat,
            property:"phh2o,soc,nitrogen,clay,sand,silt",
            depth: "0-5cm",
          },
          timeout: 15000,
        }
      );

      const soilProps = soilRes.data?.properties?.layers || [];

      const nitrogenLayer = soilProps.find((l) => l.name === "nitrogen");
      const phLayer = soilProps.find((l) => l.name === "phh2o");
      const socLayer = soilProps.find((l) => l.name === "soc");

      const nitrogenRaw = nitrogenLayer?.depths?.[0]?.values?.mean;
      const phRaw = phLayer?.depths?.[0]?.values?.mean;
      const socRaw = socLayer?.depths?.[0]?.values?.mean;

      const nitrogen = nitrogenRaw != null ? safeNumber(nitrogenRaw / 100, 20) : 20;
      const ph = phRaw != null ? safeNumber(phRaw / 10, 6.5) : 6.5;
      const organicCarbon = socRaw != null ? safeNumber(socRaw / 10, 12) : 12;

      const result = {
        nitrogen: Math.round(nitrogen * 10) / 10,
        phosphorus: 40,
        potassium: 200,
        ph: Math.round(ph * 10) / 10,
        organicCarbon: Math.round(organicCarbon * 10) / 10,
      };

      console.log("✅ Soil Data Retrieved:", result);
      return result;
    } catch (err) {
      const status = err.response?.status;
      console.error(`❌ SoilGrids API Error on attempt ${attempt}:`, status || "", err.message);

      const retryable =
        status === 503 ||
        status === 502 ||
        status === 504 ||
        status === 429 ||
        !status;

      if (attempt < maxRetries && retryable) {
        console.warn(`🔄 Retrying SoilGrids request in ${attempt} second(s)...`);
        await sleep(attempt * 1000);
        continue;
      }

      console.warn("⚠️ SoilGrids unavailable. Using default soil values.");
      return { ...DEFAULT_SOIL_DATA };
    }
  }

  return { ...DEFAULT_SOIL_DATA };
};

export const getWeatherData = async (lat, lon) => {
  try {
    const weatherRes = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPEN_WEATHER_KEY}&units=metric`,
      { timeout: 10000 }
    );

    const data = weatherRes.data;

    return {
      temperature: Math.round(data.main.temp * 10) / 10,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      rainfall:data.rain?.["1h"] ||data.rain?.["3h"] ||0,
      weatherDescription: data.weather[0].description,
      windSpeed: data.wind.speed,
    };
  } catch (err) {
    console.error("❌ Weather API Error:", err.message);
    return null;
  }
};


// ==========================================================
// 🌱 SAFE SOIL DATA FOR YIELD AUTOFILL
// ==========================================================
export const getSafeSoilDataForYield = async (lat, lon, city = "") => {
  console.log("🌱 Using safe default soil data for yield autofill");

  const cityName = city.trim().toLowerCase();

  if (["pune", "mumbai", "nashik", "kolhapur", "satara", "nagpur"].includes(cityName)) {
    return {
      nitrogen: 22,
      phosphorus: 42,
      potassium: 210,
      ph: 6.7,
      organicCarbon: 12.5,
      soilMoisture: 35,
      source: "safe-default",
    };
  }

  if (["bangalore", "bengaluru", "mysore", "hyderabad", "chennai"].includes(cityName)) {
    return {
      nitrogen: 21,
      phosphorus: 40,
      potassium: 205,
      ph: 6.6,
      organicCarbon: 12.0,
      soilMoisture: 34,
      source: "safe-default",
    };
  }

  if (["delhi", "jaipur", "lucknow", "kanpur"].includes(cityName)) {
    return {
      nitrogen: 19,
      phosphorus: 38,
      potassium: 195,
      ph: 7.0,
      organicCarbon: 11.5,
      soilMoisture: 32,
      source: "safe-default",
    };
  }

  return {
    nitrogen: 20,
    phosphorus: 40,
    potassium: 200,
    ph: 6.5,
    organicCarbon: 12,
    soilMoisture: 35,
    source: "safe-default",
  };
};

// ==========================================================
// 🌾 CROP RECOMMENDATION
// ==========================================================
export const recommendCrops = async (
  recommendData
) => {

  try {

    let {

      city,

      soilType,

      season,

      agroZone,

      nitrogen,

      phosphorus,

      potassium,

      ph,

      latitude,

      longitude,

      temperature,

      humidity,

      rainfall,

    } = recommendData;

    /*
     * ====================================================
     * VALIDATION
     * ====================================================
     */

    if (
      !city ||
      city.trim() === ""
    ) {

      throw new Error(
        "City name is required"
      );
    }

    console.log(
      "🌾 Starting crop recommendation:",
      city
    );

    /*
     * ====================================================
     * AUTO GEOLOCATION
     * ====================================================
     */

    if (
      !latitude ||
      !longitude
    ) {

      const coords =
        await getCoordinates(city);

      latitude =
        coords.lat;

      longitude =
        coords.lon;
    }

    /*
     * ====================================================
     * AUTO WEATHER
     * ====================================================
     */

    if (
      !temperature ||
      !humidity
    ) {

      const weather =
        await getWeatherData(
          latitude,
          longitude
        );

      if (weather) {

        temperature =
          weather.temperature;

        humidity =
          weather.humidity;

        rainfall =
          weather.rainfall || 0;
      }
    }

    /*
     * ====================================================
     * AUTO SOIL
     * ====================================================
     */

    if (
      !nitrogen ||
      !phosphorus ||
      !potassium ||
      !ph
    ) {

      const soil =
        await getSoilData(
          latitude,
          longitude
        );

      nitrogen =
        nitrogen ||
        soil.nitrogen;

      phosphorus =
        phosphorus ||
        soil.phosphorus;

      potassium =
        potassium ||
        soil.potassium;

      ph =
        ph ||
        soil.ph;
    }

    /*
     * ====================================================
     * AUTO SEASON
     * ====================================================
     */

    if (
      !season ||
      season.trim() === ""
    ) {

      const month =
        new Date().getMonth() + 1;

      if (
        [6, 7, 8, 9]
          .includes(month)
      ) {

        season =
          "kharif";

      } else if (
        [10, 11, 12, 1]
          .includes(month)
      ) {

        season =
          "rabi";

      } else {

        season =
          "zaid";
      }
    }

    /*
     * ====================================================
     * AUTO SOIL TYPE
     * ====================================================
     */

    if (
      !soilType ||
      soilType.trim() === ""
    ) {

      soilType =
        "loamy";
    }

  
    /*
     * ====================================================
     * FINAL ML PAYLOAD
     * ====================================================
     */
    const requestBody = {

      N:
        Number(nitrogen),

      P:
        Number(phosphorus),

      K:
        Number(potassium),

      temperature:
        Number(temperature),

      humidity:
        Number(humidity),

      ph:
        Number(ph),

      rainfall:
        Number(rainfall),

      soilType,

      season,

      /*
      * ===============================================
      * AGRO ZONE
      * ===============================================
      */

      agroZone:
        agroZone ||

        "semi-arid",

      latitude:
        Number(latitude),

      longitude:
        Number(longitude),
    };
    console.log(
      "📤 ML PAYLOAD:",
      requestBody
    );

    /*
     * ====================================================
     * DIRECT ML API
     * ====================================================
     */

    const res =
      await API.post(

        "/crop/predict-direct",

        requestBody
      );

    const data =
      res.data;

    /*
     * ====================================================
     * RESPONSE
     * ====================================================
     */
    return {

      success: true,

      predictedCrop:
        data.predictedCrop ||

        data.prediction ||

        "",

      confidence:
        Number(

          data.confidence || 0
        ),

      /*
      * ===============================================
      * MULTIPLE CROPS
      * ===============================================
      */

      topRecommendations:

        Array.isArray(
          data.topRecommendations
        )

          ? data.topRecommendations

          : Array.isArray(
              data.recommendations
            )

          ? data.recommendations

          : data.allPredictions

          ? Object.entries(
              data.allPredictions
            ).map(

              ([crop, confidence]) => ({

                crop,

                confidence:
                  Number(confidence),
              })
            )

          : [

              {

                crop:

                  data.predictedCrop ||

                  "Unknown",

                confidence:

                  Number(
                    data.confidence || 0
                  ),
              },
            ],

      city,

      latitude,

      longitude,

      weather: {

        temperature,

        humidity,

        rainfall,
      },

      soil: {

        nitrogen,

        phosphorus,

        potassium,

        ph,

        soilType,
      },

      season,

    };

  } catch (err) {

    console.error(
      "❌ Crop Recommendation Error:",
      err
    );

    throw new Error(
      getErrorMessage(err)
    );
  }
};

// ==========================================================
// 🧠 ML SERVICE HEALTH & DIAGNOSTICS
// ==========================================================
export const checkMLHealth = async () => {
  try {
    const res = await API.get("/crop/ml-health");
    console.log("💚 Flask ML Health:", res.data);

    return {
      status: "UP",
      message: typeof res.data === "string" ? res.data : JSON.stringify(res.data),
    };
  } catch (err) {
    console.error("❌ Flask ML Health Check Error:", err.message);
    return {
      status: "DOWN",
      message: "ML service not reachable. Please ensure Flask is running on port 5001.",
    };
  }
};

export const testMLConnection = async () => {
  try {
    const res = await API.get("/crop/test-ml");
    console.log("🧪 ML Test Response:", res.data);
    return typeof res.data === "string" ? res.data : JSON.stringify(res.data);
  } catch (err) {
    console.error("❌ ML Test Connection Error:", err.message);
    return "❌ Flask ML Test failed. Check if Flask server is running on port 5001.";
  }
};

export const getModelInfo = async () => {
  try {
    const res = await API.get("/crop/model-info");
    return res.data;
  } catch (err) {
    console.error("❌ Model Info Error:", err.message);
    return null;
  }
};

/*
 * ==========================================================
 * 🌱 ML SOIL TYPES
 * ==========================================================
 */

export const getMLSoilTypes =
  async () => {

    try {

      const res =
        await API.get(
          "/ml/soiltype"
        );

      return Array.isArray(
        res.data
      )

        ? res.data

        : [];

    } catch (err) {

      console.error(

        "❌ SoilType API Error:",

        err.response?.data ||

        err.message
      );

      return [];
    }
  };

/*
 * ==========================================================
 * 📅 ML SEASONS
 * ==========================================================
 */

export const getMLSeasons =
  async () => {

    try {

      const res =
        await API.get(
          "/ml/season"
        );

      return Array.isArray(
        res.data
      )

        ? res.data

        : [];

    } catch (err) {

      console.error(

        "❌ Season API Error:",

        err.response?.data ||

        err.message
      );

      return [];
    }
  };

// ==========================================================
// 📊 CROP DATA QUERIES
// ==========================================================
export const getAllCrops = async () => {
  try {
    const res = await API.get("/crop/all");
    return res.data;
  } catch (err) {
    console.error("❌ Get All Crops Error:", err.message);
    return [];
  }
};

export const getCropsBySeason = async (season) => {
  try {
    const res = await API.get(`/crop/season/${season}`);
    return res.data;
  } catch (err) {
    console.error("❌ Get Crops By Season Error:", err.message);
    return [];
  }
};

export const getCropsBySoilType = async (soilType) => {
  try {
    const res = await API.get(`/crop/soil/${soilType}`);
    return res.data;
  } catch (err) {
    console.error("❌ Get Crops By Soil Type Error:", err.message);
    return [];
  }
};

export const getCropDetails = async (cropName) => {
  try {
    const res = await API.get(`/crop/details/${cropName}`);
    return res.data;
  } catch (err) {
    console.error("❌ Get Crop Details Error:", err.message);
    return null;
  }
};

// ==========================================================
// 🌿 LEAF DISEASE DETECTION
// ==========================================================
export const detectLeafDisease = async (file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await axios.post("http://localhost:8070/api/leaf/predict", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      timeout: 30000,
    });

    if (!res || !res.data) {
      throw new Error("Invalid response from server");
    }

    return res.data;
  } catch (err) {
    console.error("Leaf Disease API Error:", err.response?.data || err.message);

    const backendMessage =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Leaf disease detection failed";

    throw new Error(backendMessage);
  }
};

// ==========================================================
// ❤️ BACKEND HEALTH
// ==========================================================
export const checkBackend =
  async () => {

    try {

      const res =
        await API.get(
          "/crop/"
        );

      return res.data;

    } catch {

      throw new Error(
        "Spring Boot backend unavailable"
      );
    }
  };

// ==========================================================
// 🌾 YIELD FORECASTING APIs
// ==========================================================

export const predictYield = async (
  payload
) => {

  try {

    console.log(
      "🌾 Sending Yield Prediction Request:",
      payload
    );

    const response =
      await API.post(

        "/yield/predict-crop-yield",

        payload
      );

    /*
     * ======================================================
     * RESPONSE VALIDATION
     * ======================================================
     */

    if (
      !response ||
      !response.data
    ) {

      throw new Error(
        "Invalid prediction response"
      );
    }

    console.log(
      "✅ Yield Prediction Success:",
      response.data
    );

    return response.data;

  } catch (err) {

    console.error(

      "❌ Yield Prediction API Error:",

      err.response?.data ||

      err.message
    );

    throw new Error(

      err.response?.data?.message ||

      err.response?.data?.error ||

      "Yield prediction failed"
    );
  }
};

/*
 * ==========================================================
 * ❤️ YIELD HEALTH CHECK
 * ==========================================================
 */

export const checkYieldHealth =
  async () => {

    try {

      const response =
        await API.get(
          "/yield/health"
        );

      return response.data;

    } catch (err) {

      console.error(

        "❌ Yield Health Check Error:",

        err.message
      );

      return {

        success: false,

        status: "DOWN",

        message:
          "Yield Forecast Service Unavailable",
      };
    }
  };

/*
 * ==========================================================
 * 🧠 AI FARM ANALYSIS
 * ==========================================================
 */

export const analyzeFarmIntelligence =
  async (city) => {

    try {

      /*
       * ====================================================
       * GEOLOCATION
       * ====================================================
       */

      const coords =
        await getCoordinates(city);

      /*
       * ====================================================
       * WEATHER
       * ====================================================
       */

      const weather =
        await getWeatherData(

          coords.lat,

          coords.lon
        );

      /*
       * ====================================================
       * SOIL
       * ====================================================
       */

      const soil =
        await getSafeSoilDataForYield(

          coords.lat,

          coords.lon,

          city
        );

      /*
       * ====================================================
       * FINAL AI DATA
       * ====================================================
       */

      return {

        success: true,

        location: {

          city,

          latitude:
            coords.lat,

          longitude:
            coords.lon,
        },

        weather,

        soil,
      };

    } catch (err) {

      console.error(

        "❌ AI Farm Analysis Error:",

        err.message
      );

      throw new Error(

        err.message ||

        "Farm intelligence analysis failed"
      );
    }
  };

/*
 * ==========================================================
 * 📊 YIELD ANALYTICS
 * ==========================================================
 */

export const getYieldAnalytics =
  async () => {

    try {

      const response =
        await API.get(
          "/yield/test"
        );

      return response.data;

    } catch (err) {

      console.error(

        "❌ Yield Analytics Error:",

        err.message
      );

      return null;
    }
  };

// ==========================================================
// 📘 MONTHLY REPORT & ANALYTICS APIs
// ==========================================================
export const createMonthlyReport = async (payload) => {
  try {
    const response = await API.post("/monthly-report/generate", payload);
    return response.data;
  } catch (err) {
    console.error("❌ Monthly Report Generate Error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Failed to generate monthly report.");
  }
};

export const getMonthlyReportsByFarmer = async (farmerId) => {
  try {
    const response = await API.get(`/monthly-report/farmer/${farmerId}`);
    return response.data;
  } catch (err) {
    console.error("❌ Get Monthly Reports Error:", err.response?.data || err.message);
    return [];
  }
};

export const getLatestMonthlyReport = async (farmerId) => {
  try {
    const response = await API.get(`/monthly-report/farmer/${farmerId}/latest`);
    return response.data;
  } catch (err) {
    console.error("❌ Get Latest Monthly Report Error:", err.response?.data || err.message);
    return null;
  }
};

export const analyzeMonthlyReport = async (payload) => {
  try {
    const response = await API.post("/monthly-report/analyze", payload);
    return response.data;
  } catch (err) {
    console.error("❌ Analyze Monthly Report Error:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Failed to analyze monthly report.");
  }
};

export default API;