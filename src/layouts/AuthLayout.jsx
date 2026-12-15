
import { GraduationCap, BookOpen, CalendarCheck, Layers } from "lucide-react";

const AuthLayout = ({ children }) => {
    return (
        <div className="auth-layout">
            <div className="auth-left">
                <div className="auth-brand">
                    <div className="brand-icon">
                        <GraduationCap size={27} />
                    </div>
                    <span>TeachTrack</span>
                </div>

                <div className="auth-hero">
                    <span className="hero-label">YOUR TEACHING WORKSPACE</span>

                    <h1>
                        Teach smarter.
                        <br />
                        Stay organized.
                        <br />
                        <span>Make every lecture count.</span>
                    </h1>

                    <p>
                        Manage your divisions, subjects, topics and lectures
                        from one simple workspace.
                    </p>

                    <div className="hero-features">
                        <div>
                            <BookOpen />
                            <span>Organize your subjects</span>
                        </div>

                        <div>
                            <Layers />
                            <span>Manage multiple divisions</span>
                        </div>

                        <div>
                            <CalendarCheck />
                            <span>Track your lectures</span>
                        </div>
                    </div>
                </div>

                <div className="auth-footer">
                    © 2026 TeachTrack. All rights reserved.
                </div>
            </div>

            <div className="auth-right">
                {children}
            </div>
        </div>
    );
};

export default AuthLayout;
