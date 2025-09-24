import React, { useState } from "react";
import { login } from "../services/authService";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // New: Loading state
  const navigate = useNavigate();

  const handleLogin = async () => {
    // Trim inputs to avoid whitespace issues
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();
    
    if (!trimmedUsername || !trimmedPassword) {
      alert("Please enter both username and password!");
      return;
    }

    setLoading(true);
    try {
      await login(trimmedUsername, trimmedPassword);
      localStorage.setItem("isAuthenticated", "true");
      window.dispatchEvent(new Event("storage"));
      navigate("/");
    } catch (error) {
      // Enhanced logging: Check console for full details
      console.error("Login error details:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        fullError: error
      });
      
      // More specific alerts based on error type
      if (error.response?.status === 401) {
        alert("Invalid credentials! Check your username or password.");
      } else if (error.response?.status === 404) {
        alert("Login endpoint not found. Check if backend is running on port 8081.");
      } else if (error.code === 'ERR_NETWORK') {
        alert("Network error! Ensure backend server is running.");
      } else {
        alert(`Login failed: ${error.message || "Unknown error. Check console for details."}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center-layout">
      <div className="auth-container">
        <h2>Login</h2>
        <input 
          type="text" 
          placeholder="Username" 
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
          disabled={loading}
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          disabled={loading}
        />
        <button onClick={handleLogin} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <p>Don't have an account? <Link to="/signup">Sign up</Link></p>
      </div>
    </div>
  );
};

export default Login;