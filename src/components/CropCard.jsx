import React from "react";

import {
  Leaf,
  Droplets,
  ShieldCheck,
  TrendingUp,
  Thermometer,
  FlaskConical,
  CloudRain,
  Sprout,
} from "lucide-react";

const CropCard = ({ crop }) => {

  /*
   * =========================================================
   * SAFETY
   * =========================================================
   */

  if (!crop) {
    return null;
  }

  /*
   * =========================================================
   * COLORS
   * =========================================================
   */

  const getRiskColor = () => {

    const risk =
      crop.riskLevel?.toLowerCase();

    if (risk === "low") {
      return "bg-green-100 text-green-700";
    }

    if (risk === "medium") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-red-100 text-red-700";
  };

  /*
   * =========================================================
   * UI
   * =========================================================
   */

  return (

    <div className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="bg-gradient-to-r from-green-600 to-emerald-500 p-6 text-white">

        <div className="flex justify-between items-center">

          <div>

            <h2 className="text-3xl font-bold">

              {crop.name || "Unknown Crop"}

            </h2>

            <p className="opacity-90 mt-1">

              Smart Agriculture Recommendation

            </p>
          </div>

          <div className="bg-white/20 p-4 rounded-2xl">

            <Leaf size={36} />

          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* BODY */}
      {/* ================================================= */}

      <div className="p-6">

        {/* ============================================= */}
        {/* MAIN STATS */}
        {/* ============================================= */}

        <div className="grid grid-cols-2 gap-4 mb-6">

          <StatBox
            icon={<TrendingUp size={20} />}
            title="Confidence"
            value={`${crop.confidence || 0}%`}
            bg="bg-green-50"
            text="text-green-700"
          />

          <StatBox
            icon={<ShieldCheck size={20} />}
            title="Climate Stability"
            value={`${crop.climateStability || 0}%`}
            bg="bg-blue-50"
            text="text-blue-700"
          />

          <StatBox
            icon={<Sprout size={20} />}
            title="Soil Health"
            value={`${crop.soilHealth || 0}%`}
            bg="bg-emerald-50"
            text="text-emerald-700"
          />

          <StatBox
            icon={<CloudRain size={20} />}
            title="Expected Yield"
            value={crop.expectedYield || "N/A"}
            bg="bg-cyan-50"
            text="text-cyan-700"
          />
        </div>

        {/* ============================================= */}
        {/* DETAILS */}
        {/* ============================================= */}

        <div className="space-y-4">

          <InfoRow
            label="Season"
            value={crop.season}
          />

          <InfoRow
            label="Soil Type"
            value={crop.soilType}
          />

          <InfoRow
            label="Water Requirement"
            value={crop.waterRequirement}
            icon={<Droplets size={16} />}
          />

          <InfoRow
            label="Fertilizer"
            value={crop.fertilizer}
            icon={<FlaskConical size={16} />}
          />

          <InfoRow
            label="Irrigation"
            value={crop.irrigation}
            icon={<Droplets size={16} />}
          />

          <InfoRow
            label="Temperature Range"
            value={
              crop.minTemperature &&
              crop.maxTemperature
                ? `${crop.minTemperature}°C - ${crop.maxTemperature}°C`
                : "N/A"
            }
            icon={<Thermometer size={16} />}
          />

          <InfoRow
            label="Rainfall Range"
            value={
              crop.minRainfall &&
              crop.maxRainfall
                ? `${crop.minRainfall} - ${crop.maxRainfall} mm`
                : "N/A"
            }
            icon={<CloudRain size={16} />}
          />
        </div>

        {/* ============================================= */}
        {/* RISK */}
        {/* ============================================= */}

        <div className="mt-6">

          <div
            className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${getRiskColor()}`}
          >

            Risk Level :
            <span className="ml-2">

              {crop.riskLevel || "Unknown"}

            </span>
          </div>
        </div>

        {/* ============================================= */}
        {/* DESCRIPTION */}
        {/* ============================================= */}

        {
          crop.description && (

            <div className="mt-6 p-4 bg-gray-50 rounded-2xl">

              <h3 className="font-bold text-gray-700 mb-2">

                Description

              </h3>

              <p className="text-gray-600 leading-relaxed">

                {crop.description}

              </p>
            </div>
          )
        }

        {/* ============================================= */}
        {/* FOOTER */}
        {/* ============================================= */}

        <div className="mt-6 flex justify-between items-center">

          <div className="text-sm text-gray-500">

            AI Agriculture Analytics

          </div>

          <button className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl transition">

            View Details

          </button>
        </div>
      </div>
    </div>
  );
};

/*
 * =========================================================
 * STAT BOX
 * =========================================================
 */

const StatBox = ({
  icon,
  title,
  value,
  bg,
  text,
}) => (

  <div className={`${bg} p-4 rounded-2xl`}>

    <div className="flex items-center gap-2 mb-2">

      <div className={text}>

        {icon}

      </div>

      <p className="text-sm text-gray-500">

        {title}

      </p>
    </div>

    <h3 className={`text-xl font-bold ${text}`}>

      {value}

    </h3>
  </div>
);

/*
 * =========================================================
 * INFO ROW
 * =========================================================
 */

const InfoRow = ({
  label,
  value,
  icon,
}) => (

  <div className="flex justify-between items-center border-b border-gray-100 pb-3">

    <div className="flex items-center gap-2 text-gray-600">

      {
        icon && (
          <span>
            {icon}
          </span>
        )
      }

      <span className="font-medium">

        {label}

      </span>
    </div>

    <span className="font-semibold text-gray-800 text-right max-w-[55%]">

      {value || "N/A"}

    </span>
  </div>
);

export default CropCard;