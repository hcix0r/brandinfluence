import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function InfluencerAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-white px-6">
      <h1 className="text-3xl font-bold mb-2">
        {isLogin ? "Influencer Login" : "Influencer Signup"}
      </h1>
      <p className="text-gray-600 mb-6">
        {isLogin
          ? "Access your influencer dashboard"
          : "Create your influencer account to find brand deals"}
      </p>

      <form className="flex flex-col gap-4 w-full max-w-sm">
        {!isLogin && (
          <input
            type="text"
            placeholder="Influencer Name"
            className="border border-gray-300 rounded-lg px-4 py-2"
          />
        )}
        <input
          type="email"
          placeholder="Email"
          className="border border-gray-300 rounded-lg px-4 py-2"
        />
        <input
          type="password"
          placeholder="Password"
          className="border border-gray-300 rounded-lg px-4 py-2"
        />
        <button className="bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition">
          {isLogin ? "Login" : "Sign Up"}
        </button>
      </form>

      <button
        onClick={() => setIsLogin(!isLogin)}
        className="mt-4 text-sm text-gray-600 underline"
      >
        {isLogin ? "Create new account" : "Already have an account? Login"}
      </button>
      <button
  onClick={() => (window.location.href = "http://localhost:5000/auth/google")}
  className="flex items-center justify-center gap-2 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition"
>
  <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google" className="w-5 h-5" />
  Continue with Google
</button>


      <button
        onClick={() => navigate("/")}
        className="mt-6 text-gray-700 hover:underline"
      >
        ← Back to Home
      </button>
    </div>
  );
}
