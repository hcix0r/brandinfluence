import React from "react";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col items-center px-6 py-10">
      {/* Hero Section */}
      <section className="text-center mt-10">
        <h2 className="text-5xl sm:text-6xl font-bold mb-6 leading-tight">
          Discover <span className="italic">Collabs</span>
        </h2>
        <p className="text-lg text-gray-600 mb-12 max-w-xl mx-auto">
          Connect brands and influencers for meaningful collaborations and authentic campaigns.
        </p>
      </section>

      {/* Stats & Highlights */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-5xl mt-10">
        <div className="bg-gradient-to-r from-indigo-500 to-blue-400 text-white rounded-3xl p-6 shadow-md flex flex-col justify-between">
          <p className="text-sm">Verified Influencers</p>
          <h3 className="text-3xl font-bold mt-3">4.9K+</h3>
        </div>

        <div className="bg-gradient-to-r from-purple-400 to-pink-400 text-white rounded-3xl p-6 shadow-md flex flex-col justify-between">
          <p className="text-sm">Active Brands</p>
          <h3 className="text-3xl font-bold mt-3">1.2K+</h3>
        </div>

        <div className="bg-green-500 text-white rounded-3xl p-6 shadow-md flex flex-col justify-between">
          <p className="text-sm">Successful Collaborations</p>
          <h3 className="text-3xl font-bold mt-3">3K+</h3>
        </div>
      </section>

      {/* CTA */}
      <div className="mt-16 text-center">
        <h3 className="text-2xl font-semibold mb-6">Start your journey today</h3>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate("/brand")}
            className="bg-black text-white px-6 py-3 rounded-full hover:bg-gray-800 transition"
          >
            I am a Brand
          </button>
          <button
            onClick={() => navigate("/influencer")}
            className="border border-black text-black px-6 py-3 rounded-full hover:bg-gray-100 transition"
          >
            I am an Influencer
          </button>
        </div>
      </div>
    </div>
  );
}
