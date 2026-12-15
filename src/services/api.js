import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

console.log("API BASE URL:", api.defaults.baseURL);

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("teachtrack_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    console.log("REQUEST:", config.method, config.baseURL, config.url);

    return config;
});

export default api;