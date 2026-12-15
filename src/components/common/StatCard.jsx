
import { ArrowUpRight } from "lucide-react";

const StatCard = ({ title, value, icon: Icon, color }) => {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>

                    <h2 className="text-3xl font-bold text-gray-800 mt-2">
                        {value ?? 0}
                    </h2>
                </div>

                <div className={`p-3 rounded-xl ${color}`}>
                    <Icon size={24} />
                </div>
            </div>

            <div className="flex items-center gap-1 mt-4 text-xs text-gray-500">
                <ArrowUpRight size={14} />
                Your total {title.toLowerCase()}
            </div>
        </div>
    );
};

export default StatCard;
