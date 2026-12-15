
import { useEffect, useState } from "react";

import {
    BookOpen,
    GraduationCap,
    Layers,
    CalendarDays,
    Clock,
    NotebookPen,
    ArrowRight,
    ClipboardList
} from "lucide-react";

import { getDashboardStats } from "../../services/dashboardService";
import StatCard from "../../components/common/StatCard";

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await getDashboardStats();
                setStats(data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center py-16 text-gray-500">
                Loading dashboard...
            </div>
        );
    }

    if (error) {
        return <p className="text-red-600">{error}</p>;
    }

    const totals = stats?.totals || {};
    const recentLectures = stats?.recentLectures || [];
    const upcomingPlans = stats?.upcomingPlans || [];
    const divisionStats = stats?.divisionStats || [];

    const cards = [
        {
            title: "Subjects",
            value: totals.subjects || 0,
            icon: BookOpen,
            color: "bg-blue-100 text-blue-600"
        },
        {
            title: "Divisions",
            value: totals.divisions || 0,
            icon: GraduationCap,
            color: "bg-purple-100 text-purple-600"
        },
        {
            title: "Topics",
            value: totals.topics || 0,
            icon: Layers,
            color: "bg-orange-100 text-orange-600"
        },
        {
            title: "Lectures",
            value: totals.lectures || 0,
            icon: CalendarDays,
            color: "bg-green-100 text-green-600"
        }
    ];

    return (
        <div className="space-y-8">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Dashboard Overview
                </h1>

                <p className="text-gray-500 mt-1">
                    Track your teaching activities and upcoming lecture plans.
                </p>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {cards.map((card) => (
                    <StatCard
                        key={card.title}
                        {...card}
                    />
                ))}
            </div>

            {/* Teaching Activity and Upcoming Plans */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* Recent Lectures */}
                <div className="bg-white border border-gray-200 rounded-xl p-6">

                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <Clock className="text-blue-600" size={21} />
                            <h2 className="font-semibold text-gray-800">
                                Recent Lectures
                            </h2>
                        </div>

                        <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                            Latest 5
                        </span>
                    </div>

                    {recentLectures.length > 0 ? (
                        <div className="space-y-5">

                            {recentLectures.map((lecture) => (
                                <div
                                    key={lecture._id}
                                    className="border-b border-gray-100 pb-5 last:border-0 last:pb-0"
                                >

                                    <div className="flex flex-col sm:flex-row sm:justify-between gap-2">

                                        <div>
                                            <h3 className="font-semibold text-gray-800">
                                                {lecture.subject?.name || "Subject"}
                                            </h3>

                                            <p className="text-sm text-indigo-600 font-medium mt-1">
                                                {lecture.division?.name || "Division"}
                                            </p>
                                        </div>

                                        <span className="text-xs text-gray-400 whitespace-nowrap">
                                            {formatDate(lecture.lectureDate)}
                                        </span>

                                    </div>

                                    {/* Topics */}
                                    <div className="mt-3">
                                        <p className="text-xs font-semibold text-gray-500 mb-2">
                                            TOPICS COVERED
                                        </p>

                                        <div className="flex flex-wrap gap-2">
                                            {(lecture.topics || []).length > 0 ? (
                                                lecture.topics.map((topic) => (
                                                    <span
                                                        key={topic._id}
                                                        className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md"
                                                    >
                                                        {topic.name}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-xs text-gray-400">
                                                    No topics recorded
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Covered */}
                                    {lecture.covered && (
                                        <div className="mt-3 bg-gray-50 rounded-lg p-3">
                                            <p className="text-xs font-semibold text-gray-500 mb-1">
                                                WHAT WAS TAUGHT?
                                            </p>

                                            <p className="text-sm text-gray-700 whitespace-pre-line">
                                                {lecture.covered}
                                            </p>
                                        </div>
                                    )}

                                </div>
                            ))}

                        </div>
                    ) : (
                        <div className="text-center py-10">
                            <BookOpen
                                size={35}
                                className="mx-auto text-gray-300 mb-3"
                            />

                            <p className="text-sm text-gray-500">
                                No lectures recorded yet.
                            </p>
                        </div>
                    )}

                </div>

                {/* Upcoming Teaching Plans */}
                <div className="bg-white border border-gray-200 rounded-xl p-6">

                    <div className="flex items-center gap-2 mb-6">
                        <NotebookPen className="text-purple-600" size={21} />

                        <h2 className="font-semibold text-gray-800">
                            What To Teach Next?
                        </h2>
                    </div>

                    {upcomingPlans.length > 0 ? (
                        <div className="space-y-4">

                            {upcomingPlans.map((plan) => (
                                <div
                                    key={plan._id}
                                    className="border border-purple-100 bg-purple-50/40 rounded-xl p-4"
                                >

                                    <div className="flex items-start justify-between gap-3">

                                        <div>
                                            <h3 className="font-semibold text-gray-800">
                                                {plan.subject?.name || "Subject"}
                                            </h3>

                                            <p className="text-sm text-purple-700 font-medium mt-1">
                                                {plan.division?.name || "Division"}
                                            </p>
                                        </div>

                                        <span className="text-xs text-gray-400 whitespace-nowrap">
                                            Last class: {formatDate(plan.lectureDate)}
                                        </span>

                                    </div>

                                    <div className="mt-4">
                                        <p className="text-xs font-semibold text-purple-700 mb-2">
                                            NEXT LECTURE PLAN
                                        </p>

                                        <div className="flex items-start gap-2">
                                            <ArrowRight
                                                size={17}
                                                className="text-purple-600 mt-0.5 shrink-0"
                                            />

                                            <p className="text-sm text-gray-700 whitespace-pre-line">
                                                {plan.nextPlan}
                                            </p>
                                        </div>
                                    </div>

                                </div>
                            ))}

                        </div>
                    ) : (
                        <div className="text-center py-10">
                            <ClipboardList
                                size={35}
                                className="mx-auto text-gray-300 mb-3"
                            />

                            <p className="text-sm font-medium text-gray-600">
                                No upcoming plans available.
                            </p>

                            <p className="text-xs text-gray-400 mt-1">
                                Add a Next Lecture Plan while recording a lecture.
                            </p>
                        </div>
                    )}

                </div>

            </div>

            {/* Division Statistics */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">

                <h2 className="font-semibold text-gray-800 mb-6">
                    Division-wise Lectures
                </h2>

                {divisionStats.length > 0 ? (
                    <div className="space-y-5">

                        {divisionStats.map((item) => {
                            const percentage = totals.lectures
                                ? (item.totalLectures / totals.lectures) * 100
                                : 0;

                            return (
                                <div key={item.divisionId}>

                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="font-medium text-gray-700">
                                            {item.divisionName}
                                        </span>

                                        <span className="text-gray-500">
                                            {item.totalLectures} lectures
                                        </span>
                                    </div>

                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-600 rounded-full"
                                            style={{
                                                width: `${percentage}%`
                                            }}
                                        />
                                    </div>

                                </div>
                            );
                        })}

                    </div>
                ) : (
                    <p className="text-sm text-gray-500">
                        No division statistics available.
                    </p>
                )}

            </div>

        </div>
    );
};

export default Dashboard;
