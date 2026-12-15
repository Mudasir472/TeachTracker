
import {
    LayoutDashboard,
    BookOpen,
    GraduationCap,
    Layers,
    CalendarDays,
    X
} from "lucide-react";

import { NavLink } from "react-router-dom";

const Sidebar = ({ isOpen, setIsOpen }) => {

    const menuItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Subjects",
            path: "/subjects",
            icon: BookOpen
        },
        {
            name: "Divisions",
            path: "/divisions",
            icon: GraduationCap
        },
        {
            name: "Topics",
            path: "/topics",
            icon: Layers
        },
        {
            name: "Lectures",
            path: "/lectures",
            icon: CalendarDays
        }
    ];

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <aside className={`
                fixed lg:static inset-y-0 left-0 z-50
                w-64 bg-slate-950 text-white
                transform transition-transform duration-300
                ${isOpen ? "translate-x-0" : "-translate-x-full"}
                lg:translate-x-0
                flex flex-col
            `}>

                <div className="h-20 px-6 flex items-center justify-between border-b border-slate-800">
                    <h1 className="text-2xl font-bold text-white">
                        Teach<span className="text-blue-400">Track</span>
                    </h1>

                    <button
                        onClick={() => setIsOpen(false)}
                        className="lg:hidden"
                    >
                        <X size={22} />
                    </button>
                </div>

                <nav className="p-4 space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsOpen(false)}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 rounded-lg transition ${isActive
                                        ? "bg-blue-600 text-white"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                    }`
                                }
                            >
                                <Icon size={20} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="mt-auto p-5 text-xs text-slate-500">
                    TeachTrack © 2026
                </div>

            </aside>
        </>
    );
};

export default Sidebar;
