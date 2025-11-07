import React from "react";
import { useNavigate } from "react-router-dom";

export default function InfluencerPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-gray-900 px-6">
      <h1 className="text-4xl font-bold mb-6">Welcome, Influencer ✨</h1>
      <p className="text-gray-600 mb-8 max-w-md text-center">
        Connect with top brands and get discovered for your creativity and reach.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          className="bg-black text-white px-6 py-3 rounded-full hover:bg-gray-800 transition"
          onClick={() => navigate("/")}
        >
          ← Back
        </button>
        <button
          onClick={() => navigate("/influencer/auth")}
          className="border border-black text-black px-6 py-3 rounded-full hover:bg-gray-100 transition"
        >
          Continue as Influencer
        </button>
      </div>
    </div>
  );
}
