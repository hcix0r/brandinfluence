// src/App.js
import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

import HomePage from "./Homepage";
import BrandPage from "./BrandPage";
import InfluencerPage from "./InfluencerPage";
import BrandAuth from "./BrandAuth";
import InfluencerAuth from "./InfluencerAuth";

// If you saved the dashboard as BrandDashboard.js from my earlier message:
import BrandDashboard from "./BrandDashboard";

// Helper: fetch /me with credentials to see if user is logged in
async function fetchMe() {
  const API = process.env.REACT_APP_API_URL || "http://localhost:5000";
  try {
    const res = await fetch(`${API}/me`, { credentials: "include" });
    if (!res.ok) return { loggedIn: false };
    return await res.json();
  } catch {
    return { loggedIn: false };
  }
}

// Guarded route component
function RequireAuth({ children, role }) {
  const [state, setState] = useState({ loading: true, me: null });
  const location = useLocation();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const me = await fetchMe();
      if (mounted) setState({ loading: false, me });
    })();
    return () => { mounted = false; };
  }, []);

  if (state.loading) {
    return (
      <div style={{display:"grid",placeItems:"center",height:"100vh",color:"#444"}}>
        <div>Checking your session…</div>
      </div>
    );
  }

  const loggedIn = !!state.me?.loggedIn;
  const userRole = state.me?.user?.role;

  if (!loggedIn) {
    // Send to the appropriate auth page if a role is specified; otherwise home.
    if (role === "brand") return <Navigate to="/brand/auth" state={{ from: location }} replace />;
    if (role === "influencer") return <Navigate to="/influencer/auth" state={{ from: location }} replace />;
    return <Navigate to="/" replace />;
  }

  if (role && userRole && role !== userRole) {
    // Logged in as wrong role → kick to home (or route you prefer)
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/brand" element={<BrandPage />} />
        <Route path="/influencer" element={<InfluencerPage />} />
        <Route path="/brand/auth" element={<BrandAuth />} />
        <Route path="/influencer/auth" element={<InfluencerAuth />} />

        {/* Protected: Brand-only dashboard */}
        <Route
          path="/brand/dashboard"
          element={
            <RequireAuth role="brand">
              <BrandDashboard />
            </RequireAuth>
          }
        />

        {/* Example placeholder for influencer dashboard (if you add it later) */}
        {/* <Route
          path="/influencer/dashboard"
          element={
            <RequireAuth role="influencer">
              <InfluencerDashboard />
            </RequireAuth>
          }
        /> */}

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
