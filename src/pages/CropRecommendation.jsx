import React, {
  useEffect,
  useState,
} from "react";

import {
  Sprout,
  Loader2,
  MapPin,
  CloudRain,
  Thermometer,
  Droplets,
  Leaf,
  FlaskConical,
  LocateFixed,
  TrendingUp,
} from "lucide-react";

import {

  recommendCrops,

  getMLSoilTypes,

  getMLSeasons,

} from "../services/api";

/*
 * =========================================================
 * COMPONENT
 * =========================================================
 */

const CropRecommendation = () => {

  /*
   * =======================================================
   * STATES
   * =======================================================
   */

  const [loading, setLoading] =
    useState(false);

  const [locationLoading, setLocationLoading] =
    useState(false);

  const [autofillLoading, setAutofillLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [result, setResult] =
    useState(null);

  /*
   * =======================================================
   * DROPDOWNS
   * =======================================================
   */

  const [soilTypes, setSoilTypes] =
    useState([]);

  const [seasons, setSeasons] =
    useState([]);

  /*
   * =======================================================
   * AGRO ZONES
   * =======================================================
   */

  const [agroZones] =
    useState([

      "arid",

      "semi-arid",

      "humid",

      "sub-humid",
    ]);

  /*
   * =======================================================
   * FORM DATA
   * =======================================================
   */

  const [formData, setFormData] =
    useState({

      city: "",

      latitude: "",

      longitude: "",

      nitrogen: "",

      phosphorus: "",

      potassium: "",

      ph: "",

      temperature: "",

      humidity: "",

      rainfall: "",

      soilType: "",

      season: "",

      agroZone:
        "semi-arid",
    });

  /*
   * =======================================================
   * LOAD OPTIONS
   * =======================================================
   */

  useEffect(() => {

    loadDropdowns();

  }, []);

  /*
   * =======================================================
   * LOAD DROPDOWNS
   * =======================================================
   */

  const loadDropdowns = async () => {

    try {

      const [

        soilData,

        seasonData,

      ] = await Promise.all([

        getMLSoilTypes(),

        getMLSeasons(),
      ]);

      /*
       * ===============================================
       * SOIL TYPES
       * ===============================================
       */

      setSoilTypes(

        Array.isArray(soilData) &&
        soilData.length > 0

          ? soilData

          : [

              "clay",

              "loamy",

              "sandy",

              "black",

              "red",
            ]
      );

      /*
       * ===============================================
       * SEASONS
       * ===============================================
       */

      setSeasons(

        Array.isArray(seasonData) &&
        seasonData.length > 0

          ? seasonData

          : [

              "kharif",

              "rabi",

              "zaid",
            ]
      );

    } catch (err) {

      console.error(err);

      /*
       * ===============================================
       * FALLBACKS
       * ===============================================
       */

      setSoilTypes([

        "clay",

        "loamy",

        "sandy",

        "black",

        "red",
      ]);

      setSeasons([

        "kharif",

        "rabi",

        "zaid",
      ]);
    }
  };

  /*
   * =======================================================
   * HANDLE CHANGE
   * =======================================================
   */

  const handleChange = (e) => {

    const {

      name,

      value,

    } = e.target;

    setFormData((prev) => ({

      ...prev,

      [name]: value,
    }));
  };

  /*
   * =======================================================
   * DETECT LOCATION
   * =======================================================
   */

  const detectLocation = async () => {

  try {

    setLocationLoading(true);

    setError("");

    setSuccess("");

    /*
     * ===============================================
     * BROWSER SUPPORT
     * ===============================================
     */

    if (
      !navigator.geolocation
    ) {

      setError(

        "Geolocation is not supported in this browser"
      );

      setLocationLoading(false);

      return;
    }

    /*
     * ===============================================
     * GET POSITION
     * ===============================================
     */

    navigator.geolocation.getCurrentPosition(

      async (position) => {

        try {

          const latitude =
            Number(

              position.coords.latitude
            ).toFixed(6);

          const longitude =
            Number(

              position.coords.longitude
            ).toFixed(6);

          /*
           * ===========================================
           * REVERSE GEOLOCATION
           * ===========================================
           */

          const response =
            await fetch(

              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );

          const data =
            await response.json();

          /*
           * ===========================================
           * CITY
           * ===========================================
           */

          const city =

            data?.address?.city ||

            data?.address?.town ||

            data?.address?.village ||

            data?.address?.county ||

            data?.address?.state ||

            "";

          /*
           * ===========================================
           * UPDATE FORM
           * ===========================================
           */

          setFormData((prev) => ({

            ...prev,

            city,

            latitude,

            longitude,
          }));

          setSuccess(

            "Location detected successfully"
          );

        } catch (err) {

          console.error(err);

          setError(

            "Failed to fetch location details"
          );
        }

        setLocationLoading(false);
      },

      /*
       * ===============================================
       * LOCATION ERRORS
       * ===============================================
       */

      (error) => {

        console.error(error);

        switch (error.code) {

          case error.PERMISSION_DENIED:

            setError(

              "Location permission denied. Please allow location access in browser settings."
            );

            break;

          case error.POSITION_UNAVAILABLE:

            setError(

              "Location information unavailable."
            );

            break;

          case error.TIMEOUT:

            setError(

              "Location request timed out."
            );

            break;

          default:

            setError(

              "Unable to detect location."
            );
        }

        setLocationLoading(false);
      },

      /*
       * ===============================================
       * GEO OPTIONS
       * ===============================================
       */

      {

        enableHighAccuracy: true,

        timeout: 15000,

        maximumAge: 0,
      }
    );

  } catch (err) {

    console.error(err);

    setError(

      "Location detection failed"
    );

    setLocationLoading(false);
  }
};
  /*
   * =======================================================
   * AUTOFILL
   * =======================================================
   */

  const handleAutofill =
    async () => {

      try {

        setAutofillLoading(true);

        setError("");

        setSuccess("");

        if (
          !formData.city ||
          formData.city.trim() === ""
        ) {

          setError(
            "Please enter city"
          );

          setAutofillLoading(false);

          return;
        }

        /*
         * ===============================================
         * GEO API
         * ===============================================
         */

        const geoResponse =
          await fetch(

            `https://nominatim.openstreetmap.org/search?q=${formData.city}&format=json&limit=1`
          );

        const geoData =
          await geoResponse.json();

        if (
          !geoData ||
          geoData.length === 0
        ) {

          setError(
            "City not found"
          );

          setAutofillLoading(false);

          return;
        }

        const latitude =
          parseFloat(
            geoData[0].lat
          );

        const longitude =
          parseFloat(
            geoData[0].lon
          );

        /*
         * ===============================================
         * WEATHER API
         * ===============================================
         */

        const weatherResponse =
          await fetch(

            `http://localhost:8070/api/weather/analysis?lat=${latitude}&lon=${longitude}`
          );

        const weather =
          await weatherResponse.json();

        /*
         * ===============================================
         * AUTO SOIL TYPE
         * ===============================================
         */

        let soilType =
          "loamy";

        if (
          weather.humidity > 80
        ) {

          soilType =
            "clay";

        } else if (
          weather.temperature > 32
        ) {

          soilType =
            "sandy";
        }

        /*
         * ===============================================
         * AUTO SEASON
         * ===============================================
         */

        let season =
          "kharif";

        const month =
          new Date().getMonth() + 1;

        if (
          [10, 11, 12, 1]
            .includes(month)
        ) {

          season =
            "rabi";

        } else if (
          [2, 3, 4]
            .includes(month)
        ) {

          season =
            "zaid";
        }

        /*
         * ===============================================
         * AUTO AGRO ZONE
         * ===============================================
         */

        let agroZone =
          "semi-arid";

        if (
          weather.humidity > 80
        ) {

          agroZone =
            "humid";

        } else if (
          weather.rainfall < 50
        ) {

          agroZone =
            "arid";
        }

        /*
         * ===============================================
         * UPDATE FORM
         * ===============================================
         */

        setFormData((prev) => ({

          ...prev,

          latitude,

          longitude,

          temperature:
            weather.temperature || "",

          humidity:
            weather.humidity || "",

          rainfall:
            weather.rainfall || "",

          nitrogen:
            weather.nitrogen || 60,

          phosphorus:
            weather.phosphorus || 40,

          potassium:
            weather.potassium || 40,

          ph:
            weather.ph || 6.5,

          soilType,

          season,

          agroZone,
        }));

        setSuccess(
          "Autofill completed successfully"
        );

      } catch (err) {

        console.error(err);

        setError(
          "Autofill failed"
        );
      }

      setAutofillLoading(false);
    };

  /*
   * =======================================================
   * SUBMIT
   * =======================================================
   */

  const handleSubmit = async (
    e
  ) => {

    e.preventDefault();

    try {

      setLoading(true);

      setError("");

      setSuccess("");

      setResult(null);

      const response =
        await recommendCrops({

          city:
            formData.city,

          latitude:
            formData.latitude,

          longitude:
            formData.longitude,

          nitrogen:
            formData.nitrogen,

          phosphorus:
            formData.phosphorus,

          potassium:
            formData.potassium,

          ph:
            formData.ph,

          temperature:
            formData.temperature,

          humidity:
            formData.humidity,

          rainfall:
            formData.rainfall,

          soilType:
            formData.soilType,

          season:
            formData.season,

          agroZone:
            formData.agroZone,
        });

      setResult(response);

      setSuccess(
        "Prediction completed successfully"
      );

    } catch (err) {

      console.error(err);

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

    <div className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-7xl mx-auto">

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="mb-8">

          <h1 className="text-4xl font-bold text-green-700 flex items-center gap-3">

            <Sprout size={40} />

            Smart Crop Recommendation

          </h1>

          <p className="text-gray-600 mt-2">

            AI Powered Agriculture Recommendation System

          </p>
        </div>

        {/* ================================================= */}
        {/* ALERTS */}
        {/* ================================================= */}

        {
          error && (

            <div className="bg-red-100 border border-red-300 text-red-700 p-4 rounded-xl mb-6">

              {error}

            </div>
          )
        }

        {
          success && (

            <div className="bg-green-100 border border-green-300 text-green-700 p-4 rounded-xl mb-6">

              {success}

            </div>
          )
        }

        {/* ================================================= */}
        {/* FORM */}
        {/* ================================================= */}

        <div className="bg-white rounded-2xl shadow-lg p-8">

          <div className="flex justify-between items-center mb-6">

            <h2 className="text-2xl font-bold">

              Crop Prediction Inputs

            </h2>

            <div className="flex gap-3">

              <button

                type="button"

                onClick={detectLocation}

                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center gap-2"
              >

                {
                  locationLoading ? (

                    <Loader2 className="animate-spin" />

                  ) : (

                    <LocateFixed />
                  )
                }

                Detect Location
              </button>

              <button

                type="button"

                onClick={handleAutofill}

                className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl flex items-center gap-2"
              >

                {
                  autofillLoading ? (

                    <Loader2 className="animate-spin" />

                  ) : (

                    <MapPin />
                  )
                }

                Autofill
              </button>
            </div>
          </div>

          <form

            onSubmit={handleSubmit}

            className="grid md:grid-cols-3 gap-5"
          >

            <InputField
              label="City"
              name="city"
              value={formData.city}
              onChange={handleChange}
            />

            <InputField
              label="Latitude"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
            />

            <InputField
              label="Longitude"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
            />

            <InputField
              label="Nitrogen (N)"
              name="nitrogen"
              value={formData.nitrogen}
              onChange={handleChange}
            />

            <InputField
              label="Phosphorus (P)"
              name="phosphorus"
              value={formData.phosphorus}
              onChange={handleChange}
            />

            <InputField
              label="Potassium (K)"
              name="potassium"
              value={formData.potassium}
              onChange={handleChange}
            />

            <InputField
              label="pH"
              name="ph"
              value={formData.ph}
              onChange={handleChange}
            />

            <InputField
              label="Temperature"
              name="temperature"
              value={formData.temperature}
              onChange={handleChange}
            />

            <InputField
              label="Humidity"
              name="humidity"
              value={formData.humidity}
              onChange={handleChange}
            />

            <InputField
              label="Rainfall"
              name="rainfall"
              value={formData.rainfall}
              onChange={handleChange}
            />

            <SelectField
              label="Soil Type"
              name="soilType"
              value={formData.soilType}
              onChange={handleChange}
              options={soilTypes}
            />

            <SelectField
              label="Season"
              name="season"
              value={formData.season}
              onChange={handleChange}
              options={seasons}
            />

            <SelectField
              label="Agro Zone"
              name="agroZone"
              value={formData.agroZone}
              onChange={handleChange}
              options={agroZones}
            />

            <div className="md:col-span-3 mt-4">

              <button

                type="submit"

                disabled={loading}

                className="bg-green-700 hover:bg-green-800 text-white px-8 py-4 rounded-xl flex items-center gap-3"
              >

                {
                  loading ? (

                    <Loader2 className="animate-spin" />

                  ) : (

                    <Leaf />
                  )
                }

                Predict Crops
              </button>
            </div>
          </form>
        </div>

        {/* ================================================= */}
        {/* RESULT */}
        {/* ================================================= */}

        {
          result && (

            <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">

              {/* =========================================== */}
              {/* MAIN RESULT */}
              {/* =========================================== */}

              <div className="flex items-center gap-4 mb-8">

                <div className="bg-green-100 p-4 rounded-xl">

                  <Sprout
                    className="text-green-700"
                    size={40}
                  />

                </div>

                <div>

                  <p className="text-gray-500">

                    Best Recommended Crop

                  </p>

                  <h2 className="text-4xl font-bold text-green-700 capitalize">

                    {result.predictedCrop}
                  </h2>

                  <p className="text-gray-500 mt-2">

                    Confidence:

                    {" "}

                    {Number(
                      result.confidence || 0
                    ).toFixed(2)}%
                  </p>
                </div>
              </div>

              {/* =========================================== */}
              {/* STATS */}
              {/* =========================================== */}

              <div className="grid md:grid-cols-4 gap-4 mb-8">

                <StatCard
                  icon={<Thermometer />}
                  title="Temperature"
                  value={`${formData.temperature} °C`}
                />

                <StatCard
                  icon={<Droplets />}
                  title="Humidity"
                  value={`${formData.humidity}%`}
                />

                <StatCard
                  icon={<CloudRain />}
                  title="Rainfall"
                  value={`${formData.rainfall} mm`}
                />

                <StatCard
                  icon={<FlaskConical />}
                  title="Soil Type"
                  value={formData.soilType}
                />
              </div>

              {/* =========================================== */}
              {/* MULTIPLE CROPS */}
              {/* =========================================== */}

              <div>

                <div className="flex items-center gap-3 mb-5">

                  <TrendingUp className="text-green-700" />

                  <h3 className="text-2xl font-bold text-green-700">

                    Top Crop Recommendations

                  </h3>
                </div>

                <div className="space-y-4">

                  {
                    Array.isArray(
                      result.topRecommendations
                    )

                    &&

                    result.topRecommendations.length > 0

                    &&

                    result.topRecommendations.map(

                      (crop, index) => (

                        <div

                          key={index}

                          className="border rounded-xl p-5 bg-gray-50"
                        >

                          <div className="flex justify-between items-center">

                            <div className="flex items-center gap-4">

                              <div className="bg-green-100 text-green-700 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg">

                                {
                                  index + 1
                                }

                              </div>

                              <div>

                                <h4 className="text-2xl font-bold capitalize text-green-700">

                                  {

                                    crop.crop ||

                                    crop.cropName ||

                                    "Unknown"
                                  }

                                </h4>

                                <p className="text-gray-500 mt-1">

                                  Recommended Crop
                                </p>
                              </div>
                            </div>

                            <div className="text-right">

                              <h4 className="text-3xl font-bold text-blue-600">

                                {

                                  Number(

                                    crop.confidence ||

                                    crop.score ||

                                    0

                                  ).toFixed(2)

                                }%

                              </h4>

                              <p className="text-gray-500">

                                Confidence
                              </p>
                            </div>
                          </div>

                          {/* ================================= */}
                          {/* CONFIDENCE BAR */}
                          {/* ================================= */}

                          <div className="w-full bg-gray-200 rounded-full h-4 mt-4 overflow-hidden">

                            <div

                              className="bg-green-600 h-4 rounded-full transition-all duration-500"

                              style={{

                                width:

                                  `${

                                    Number(

                                      crop.confidence ||

                                      crop.score ||

                                      0
                                    )

                                  }%`,
                              }}
                            />
                          </div>
                        </div>
                      )
                    )
                  }
                </div>
              </div>
            </div>
          )
        }
      </div>
    </div>
  );
};

/*
 * =========================================================
 * INPUT FIELD
 * =========================================================
 */

const InputField = ({
  label,
  name,
  value,
  onChange,
}) => (

  <div>

    <label className="block mb-2 font-medium">

      {label}

    </label>

    <input

      type="text"

      name={name}

      value={value}

      onChange={onChange}

      className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-green-500 outline-none"
    />
  </div>
);

/*
 * =========================================================
 * SELECT FIELD
 * =========================================================
 */

const SelectField = ({
  label,
  name,
  value,
  onChange,
  options,
}) => (

  <div>

    <label className="block mb-2 font-medium">

      {label}

    </label>

    <select

      name={name}

      value={value}

      onChange={onChange}

      className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-green-500 outline-none"
    >

      <option value="">

        Select {label}

      </option>

      {
        Array.isArray(options)

        &&

        options.map(
          (item, index) => (

            <option
              key={index}
              value={item}
            >

              {item}

            </option>
          )
        )
      }
    </select>
  </div>
);

/*
 * =========================================================
 * STAT CARD
 * =========================================================
 */

const StatCard = ({
  icon,
  title,
  value,
}) => (

  <div className="bg-gray-50 rounded-xl p-5 flex items-center gap-4">

    <div className="bg-green-100 p-3 rounded-xl text-green-700">

      {icon}

    </div>

    <div>

      <p className="text-gray-500 text-sm">

        {title}

      </p>

      <h3 className="text-xl font-bold">

        {value}

      </h3>
    </div>
  </div>
);

export default CropRecommendation;