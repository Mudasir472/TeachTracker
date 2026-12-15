
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";

import AuthLayout from "../../layouts/AuthLayout";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);

            await login(form);

            toast.success("Welcome back!");
            navigate("/dashboard", { replace: true });
        } catch (error) {
            console.error("Login error:", error);
            toast.error(
                error.response?.data?.message || error.message || "Login failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout>
            <div className="auth-card">
                <div className="mobile-brand">TeachTrack</div>

                <span className="form-eyebrow">WELCOME BACK</span>

                <h2>Sign in to your account</h2>

                <p className="form-description">
                    Enter your details to continue to your workspace.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email address</label>

                        <div className="input-wrapper">
                            <Mail size={19} />
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Password</label>

                        <div className="input-wrapper">
                            <Lock size={19} />

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={form.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={submitting}
                    >
                        {submitting ? "Signing in..." : "Sign in"}
                        {!submitting && <ArrowRight size={19} />}
                    </button>
                </form>

                <p className="auth-switch">
                    Don't have an account? <Link to="/signup">Create account</Link>
                </p>
            </div>
        </AuthLayout>
    );
};

export default Login;
