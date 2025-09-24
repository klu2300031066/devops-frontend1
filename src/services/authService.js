import axios from "axios";

const API_URL = "http://ec2-3-94-194-135.compute-1.amazonaws.com:8081/auth";

export const login = async (username, password) => {
    try {
        const response = await axios.post(`${API_URL}/login`, { username, password });
        
        // Log the full response for debugging
        console.log("Login response:", response.data);
        
        // Handle different possible token structures
        let token = null;
        
        if (response.data && response.data.token) {
            token = response.data.token;
        } else if (response.data && response.data.accessToken) {
            token = response.data.accessToken;
        } else if (response.data && response.data.jwt) {
            token = response.data.jwt;
        } else if (response.data && typeof response.data === 'string') {
            // If backend returns token as plain string
            token = response.data;
        } else if (response.data && response.data.user) {
            // If backend returns user object without token, store user info
            console.warn("No token found, storing user data instead");
            localStorage.setItem("user", JSON.stringify(response.data.user));
            return response.data;
        }
        
        if (token) {
            localStorage.setItem("token", token);
        } else {
            console.error("No valid token found in response:", response.data);
            throw new Error("Invalid token received from server - check console for response details");
        }
        
        return response.data;
    } catch (error) {
        console.error("Login failed:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            username: username // Log username for debugging
        });
        throw error;
    }
};

export const signup = async (username, email, password) => {
    try {
        const response = await axios.post(`${API_URL}/signup`, { username, email, password });
        console.log("Signup response:", response.data); // Log for debugging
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
    localStorage.removeItem("user"); // Also remove user data if stored
    localStorage.removeItem("isAuthenticated");
};
