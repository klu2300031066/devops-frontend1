import axios from "axios";

const API_URL = "http://ec2-18-234-219-6.compute-1.amazonaws.com:8081/auth";

// Add a timeout to handle slow AWS responses
const axiosInstance = axios.create({
  timeout: 10000, // 10 seconds timeout
});

export const login = async (username, password) => {
  try {
    const response = await axiosInstance.post(`${API_URL}/login`, { username, password });
    
    // Log the full response for debugging
    console.log("Login response:", {
      data: response.data,
      status: response.status,
      headers: response.headers
    });
    
    let token = null;
    
    if (response.data && response.data.token) {
      token = response.data.token;
    } else if (response.data && response.data.accessToken) {
      token = response.data.accessToken;
    } else if (response.data && response.data.jwt) {
      token = response.data.jwt;
    } else if (response.data && typeof response.data === 'string') {
      token = response.data;
    } else if (response.data && response.data.user) {
      console.warn("No token found, storing user data instead");
      localStorage.setItem("user", JSON.stringify(response.data.user));
      return response.data;
    }
    
    if (!token) {
      console.error("No valid token found in response:", response.data);
      throw new Error("Invalid token received from server - check console for response details");
    }
    
    localStorage.setItem("token", token);
    return response.data;
  } catch (error) {
    console.error("Login failed:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      username: username,
      code: error.code, // e.g., 'ECONNABORTED' for timeout
      request: error.request // Raw request details
    });
    throw error;
  }
};

export const signup = async (username, email, password) => {
  try {
    const response = await axiosInstance.post(`${API_URL}/signup`, { username, email, password });
    console.log("Signup response:", {
      data: response.data,
      status: response.status,
      headers: response.headers
    });
    return response.data;
  } catch (error) {
    console.error("Signup failed:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw error;
  }
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("isAuthenticated");
};
