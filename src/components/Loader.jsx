import React from "react";

import {
  Loader2,
  Sprout,
  CloudRain,
  Leaf,
  Activity,
} from "lucide-react";

const Loader = ({

  type = "spinner",

  size = "medium",

  message = "Loading...",

}) => {

  /*
   * =========================================================
   * SIZE
   * =========================================================
   */

  const getSize = () => {

    switch (size) {

      case "small":
        return "w-8 h-8";

      case "large":
        return "w-20 h-20";

      default:
        return "w-12 h-12";
    }
  };

  /*
   * =========================================================
   * SPINNER LOADER
   * =========================================================
   */

  if (type === "spinner") {

    return (

      <div className="flex flex-col items-center justify-center py-10">

        <div className="relative">

          <Loader2
            className={`${getSize()} animate-spin text-green-600`}
          />

          <div className="absolute inset-0 flex items-center justify-center">

            <Leaf className="w-5 h-5 text-green-700" />

          </div>
        </div>

        <p className="mt-4 text-gray-600 font-medium">

          {message}

        </p>
      </div>
    );
  }

  /*
   * =========================================================
   * AGRICULTURE LOADER
   * =========================================================
   */

  if (type === "agriculture") {

    return (

      <div className="flex flex-col items-center justify-center py-12">

        <div className="flex gap-4 items-center">

          <div className="animate-bounce">

            <Sprout className="w-10 h-10 text-green-600" />

          </div>

          <div className="animate-pulse">

            <CloudRain className="w-10 h-10 text-blue-500" />

          </div>

          <div className="animate-bounce delay-150">

            <Leaf className="w-10 h-10 text-emerald-500" />

          </div>
        </div>

        <h3 className="mt-6 text-xl font-bold text-green-700">

          Smart Crop Analysis Running

        </h3>

        <p className="mt-2 text-gray-600 text-center max-w-md">

          {message}
        </p>

        <div className="mt-6 w-64 h-2 bg-gray-200 rounded-full overflow-hidden">

          <div className="h-full bg-green-600 rounded-full animate-pulse w-3/4"></div>

        </div>
      </div>
    );
  }

  /*
   * =========================================================
   * FULL PAGE LOADER
   * =========================================================
   */

  if (type === "fullscreen") {

    return (

      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">

        <div className="bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center max-w-md mx-4">

          <div className="relative">

            <Loader2 className="w-20 h-20 animate-spin text-green-600" />

            <div className="absolute inset-0 flex items-center justify-center">

              <Activity className="w-8 h-8 text-green-700" />

            </div>
          </div>

          <h2 className="mt-6 text-2xl font-bold text-green-700">

            Processing Recommendation

          </h2>

          <p className="mt-3 text-gray-600 text-center leading-relaxed">

            {message}
          </p>

          <div className="mt-6 flex gap-2">

            <span className="w-3 h-3 bg-green-600 rounded-full animate-bounce"></span>

            <span className="w-3 h-3 bg-green-500 rounded-full animate-bounce delay-150"></span>

            <span className="w-3 h-3 bg-green-400 rounded-full animate-bounce delay-300"></span>
          </div>
        </div>
      </div>
    );
  }

  /*
   * =========================================================
   * DEFAULT
   * =========================================================
   */

  return (

    <div className="flex flex-col items-center justify-center py-10">

      <Loader2
        className={`${getSize()} animate-spin text-green-600`}
      />

      <p className="mt-4 text-gray-600">

        {message}

      </p>
    </div>
  );
};

export default Loader;