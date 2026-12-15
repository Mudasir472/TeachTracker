
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

const getPayload = (response) => {
    let data = response?.data;

    // Handle commonly used nested API responses
    while (data?.data) {
        data = data.data;
    }

    return data;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const logout = () => {
        localStorage.removeItem("teachtrack_token");
        setUser(null);
    };


    const login = async (credentials) => {
        try {
            const response = await api.post("/auth/login", credentials);

            const { token, data } = response.data;

            if (!token) {
                throw new Error("Token missing from login response");
            }

            localStorage.setItem("teachtrack_token", token);

            setUser(data);

            return data;

        } catch (error) {
            localStorage.removeItem("teachtrack_token");

            throw new Error(
                error.response?.data?.message || error.message
            );
        }
    };

    const signup = async (userData) => {
        const response = await api.post("/auth/signup", userData);
        console.log("Signup response:", response);
        return getPayload(response);
    };

    const getProfile = async () => {
        const response = await api.get("/auth/profile");
        const profile = getPayload(response);

        setUser(profile?.user || profile);
    };

    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem("teachtrack_token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                await getProfile();
            } catch (error) {
                logout();
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                signup,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
};
