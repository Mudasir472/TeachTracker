
import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../layouts/DashboardLayout";
import Dashboard from "../pages/dashboard/Dashboard";
import Login from "../pages/auth/Login";
import Signup from "../pages/auth/Signup";
import Subjects from "../pages/subjects/Subjects";
import Divisions from "../pages/divisions/Divisions";
import Topics from "../pages/topics/Topics";
import Lectures from "../pages/lectures/Lectures";
// import Dashboard from "../pages/dashboard/Dashboard";

const ProtectedRoute = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="page-loader">Loading TeachTrack...</div>;
    }

    return user ? <Outlet /> : <Navigate to="/login" replace />;
};

const PublicRoute = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="page-loader">Loading TeachTrack...</div>;
    }

    return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
};

const AppRoutes = () => {
    return (
        <Routes>
            <Route element={<PublicRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
            </Route>

            {/* <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
            </Route> */}
            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/subjects" element={<Subjects />} />
                    <Route path="/divisions" element={<Divisions />} />
                    <Route path="/topics" element={<Topics />} />
                    <Route path="/lectures" element={<Lectures />} />
                </Route>
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default AppRoutes;
