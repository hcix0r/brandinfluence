import React from "react";

export default function Login() {
  const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

  const handleGoogle = () => {
    // IMPORTANT: do a full-page navigation, not fetch()
    window.location.href = `${API}/auth/google`;
  };

  return (
    <div style={{display:"grid",placeItems:"center",height:"100vh",gap:16}}>
      <h1>Sign in</h1>
      <button onClick={handleGoogle}>Continue with Google</button>
    </div>
  );
}
