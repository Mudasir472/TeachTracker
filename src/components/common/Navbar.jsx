
import { Menu, LogOut, UserCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Navbar = ({ setIsOpen }) => {

    const { user, logout } = useAuth();

    return (
        <header className="h-20 bg-white border-b border-gray-200 px-5 md:px-8 flex items-center justify-between">

            <button
                onClick={() => setIsOpen(true)}
                className="lg:hidden text-gray-600"
            >
                <Menu size={25} />
            </button>

            <div className="hidden lg:block">
                <h2 className="text-lg font-semibold text-gray-800">
                    Teaching Dashboard
                </h2>
                <p className="text-sm text-gray-500">
                    Manage your teaching activities
                </p>
            </div>

            <div className="flex items-center gap-4">

                <div className="flex items-center gap-2">
                    <UserCircle size={30} className="text-blue-600" />

                    <div>
                        <p className="text-sm font-semibold text-gray-800">
                            {user?.name || "Teacher"}
                        </p>
                        <p className="text-xs text-gray-500">
                            {user?.role || "Teacher"}
                        </p>
                    </div>
                </div>

                <button
                    onClick={logout}
                    className="p-2 text-gray-500 hover:text-red-600"
                    title="Logout"
                >
                    <LogOut size={20} />
                </button>

            </div>

        </header>
    );
};

export default Navbar;
