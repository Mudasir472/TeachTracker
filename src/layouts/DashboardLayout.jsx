
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";


const DashboardLayout = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 flex">

            <Sidebar
                isOpen={isOpen}
                setIsOpen={setIsOpen}
            />

            <div className="flex-1 min-w-0">
                <Navbar setIsOpen={setIsOpen} />

                <main className="p-5 md:p-8">
                    <Outlet />
                </main>
            </div>

        </div>
    );
};

export default DashboardLayout;
