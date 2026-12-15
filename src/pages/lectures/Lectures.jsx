
import { useEffect, useMemo, useState } from "react";
import {
    Plus, Search, Pencil, Trash2, X, BookOpen,
    CalendarDays, Clock, Filter, Loader2
} from "lucide-react";
import { toast } from "react-toastify";

import {
    getLectures,
    addLecture,
    updateLecture,
    deleteLecture
} from "../../services/lectureService";

import { getDivisions } from "../../services/divisionService";
import { getSubjects } from "../../services/subjectService";
import { getTopics } from "../../services/topicService";

const emptyForm = {
    division: "",
    subject: "",
    topics: [],
    lectureDate: new Date().toLocaleDateString("en-CA"),
    durationMinutes: "",
    covered: "",
    homework: "",
    nextPlan: "",
    remarks: ""
};

const getList = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.topics)) return response.topics;
    if (Array.isArray(response?.lectures)) return response.lectures;
    return [];
};

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const toInputDate = (date) => {
    if (!date) return new Date().toLocaleDateString("en-CA");

    const parsed = new Date(date);
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const Lectures = () => {
    const [lectures, setLectures] = useState([]);
    const [divisions, setDivisions] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [topics, setTopics] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [search, setSearch] = useState("");
    const [filterDivision, setFilterDivision] = useState("");
    const [filterSubject, setFilterSubject] = useState("");
    const [filterDate, setFilterDate] = useState("");

    const [form, setForm] = useState(emptyForm);

    // Load initial data
    const loadInitialData = async () => {
        try {
            setLoading(true);

            const [lectureRes, divisionRes, subjectRes] =
                await Promise.all([
                    getLectures(),
                    getDivisions(),
                    getSubjects()
                ]);

            setLectures(getList(lectureRes));
            setDivisions(getList(divisionRes));
            setSubjects(getList(subjectRes));

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load lecture data"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInitialData();
    }, []);

    // Load topics whenever subject changes
    useEffect(() => {
        const loadSubjectTopics = async () => {
            if (!form.subject) {
                setTopics([]);
                return;
            }

            try {
                const response = await getTopics(form.subject);
                setTopics(getList(response));
            } catch (error) {
                setTopics([]);
                toast.error(
                    error.response?.data?.message ||
                    "Failed to load topics"
                );
            }
        };

        loadSubjectTopics();
    }, [form.subject]);

    // Update form fields
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,

            // Clear selected topics when subject changes
            ...(name === "subject" ? { topics: [] } : {})
        }));
    };

    // Multiple topic selection
    const handleTopicToggle = (topicId) => {
        setForm((prev) => ({
            ...prev,
            topics: prev.topics.includes(topicId)
                ? prev.topics.filter((id) => id !== topicId)
                : [...prev.topics, topicId]
        }));
    };

    const openAddModal = () => {
        setEditingId(null);
        setForm({ ...emptyForm });
        setIsModalOpen(true);
    };

    const openEditModal = (lecture) => {
        setEditingId(lecture._id);

        setForm({
            division: lecture.division?._id || lecture.division || "",
            subject: lecture.subject?._id || lecture.subject || "",
            topics: (lecture.topics || []).map((topic) =>
                typeof topic === "object" ? topic._id : topic
            ),
            lectureDate: toInputDate(lecture.lectureDate),
            durationMinutes: lecture.durationMinutes || "",
            covered: lecture.covered || "",
            homework: lecture.homework || "",
            nextPlan: lecture.nextPlan || "",
            remarks: lecture.remarks || ""
        });

        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
        setForm({ ...emptyForm });
        setTopics([]);
    };

    // Save lecture
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.division || !form.subject) {
            toast.error("Please select division and subject");
            return;
        }

        if (form.topics.length === 0) {
            toast.error("Please select at least one topic");
            return;
        }

        if (
            form.durationMinutes &&
            Number(form.durationMinutes) < 1
        ) {
            toast.error("Duration must be at least 1 minute");
            return;
        }

        const lectureData = {
            ...form,
            durationMinutes: form.durationMinutes
                ? Number(form.durationMinutes)
                : undefined
        };

        try {
            setSaving(true);

            if (editingId) {
                await updateLecture(editingId, lectureData);
                toast.success("Lecture updated successfully");
            } else {
                await addLecture(lectureData);
                toast.success("Lecture added successfully");
            }

            closeModal();
            await loadInitialData();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to save lecture"
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete lecture
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this lecture?"
        );

        if (!confirmed) return;

        try {
            await deleteLecture(id);
            toast.success("Lecture deleted successfully");
            await loadInitialData();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to delete lecture"
            );
        }
    };

    // Search and filters
    const filteredLectures = useMemo(() => {
        return lectures.filter((lecture) => {
            const divisionName = lecture.division?.name || "";
            const subjectName = lecture.subject?.name || "";

            const topicNames = (lecture.topics || [])
                .map((topic) =>
                    typeof topic === "object" ? topic.name : ""
                )
                .join(" ");

            const searchText = [
                divisionName,
                subjectName,
                topicNames,
                lecture.covered,
                lecture.homework,
                lecture.nextPlan,
                lecture.remarks
            ].join(" ").toLowerCase();

            const matchesSearch = searchText.includes(
                search.toLowerCase()
            );

            const matchesDivision =
                !filterDivision ||
                (lecture.division?._id || lecture.division) === filterDivision;

            const matchesSubject =
                !filterSubject ||
                (lecture.subject?._id || lecture.subject) === filterSubject;

            const matchesDate =
                !filterDate ||
                toInputDate(lecture.lectureDate) === filterDate;

            return (
                matchesSearch &&
                matchesDivision &&
                matchesSubject &&
                matchesDate
            );
        });
    }, [
        lectures,
        search,
        filterDivision,
        filterSubject,
        filterDate
    ]);

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Lecture Management
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage your daily lectures and teaching progress.
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition"
                >
                    <Plus size={19} />
                    Add Lecture
                </button>
            </div>

            {/* Search and filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

                    <div className="relative">
                        <Search
                            size={18}
                            className="absolute left-3 top-3 text-gray-400"
                        />
                        <input
                            type="text"
                            placeholder="Search lectures..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <select
                        value={filterDivision}
                        onChange={(e) => setFilterDivision(e.target.value)}
                        className="border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100"
                    >
                        <option value="">All Divisions</option>
                        {divisions.map((division) => (
                            <option key={division._id} value={division._id}>
                                {division.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filterSubject}
                        onChange={(e) => setFilterSubject(e.target.value)}
                        className="border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100"
                    >
                        <option value="">All Subjects</option>
                        {subjects.map((subject) => (
                            <option key={subject._id} value={subject._id}>
                                {subject.name}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100"
                    />
                </div>

                {(filterDivision || filterSubject || filterDate || search) && (
                    <button
                        onClick={() => {
                            setSearch("");
                            setFilterDivision("");
                            setFilterSubject("");
                            setFilterDate("");
                        }}
                        className="text-sm text-indigo-600 hover:text-indigo-800 mt-3"
                    >
                        Clear all filters
                    </button>
                )}
            </div>

            {/* Lecture table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                {loading ? (
                    <div className="flex justify-center items-center py-16">
                        <Loader2 className="animate-spin text-indigo-600" size={30} />
                    </div>
                ) : filteredLectures.length === 0 ? (
                    <div className="text-center py-16">
                        <BookOpen
                            size={42}
                            className="mx-auto text-gray-300 mb-3"
                        />
                        <h3 className="font-semibold text-gray-700">
                            No lectures found
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                            Add a lecture or change your filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Date</th>
                                    <th className="px-5 py-4">Division</th>
                                    <th className="px-5 py-4">Subject</th>
                                    <th className="px-5 py-4">Topics Covered</th>
                                    <th className="px-5 py-4">Duration</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filteredLectures.map((lecture) => (
                                    <tr
                                        key={lecture._id}
                                        className="hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {formatDate(lecture.lectureDate)}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-gray-800">
                                            {lecture.division?.name || "-"}
                                        </td>

                                        <td className="px-5 py-4">
                                            {lecture.subject?.name || "-"}
                                        </td>

                                        <td className="px-5 py-4 min-w-48">
                                            <div className="flex flex-wrap gap-1">
                                                {(lecture.topics || []).map((topic, index) => (
                                                    <span
                                                        key={topic._id || index}
                                                        className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md text-xs"
                                                    >
                                                        {topic.name || "Topic"}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {lecture.durationMinutes
                                                ? `${lecture.durationMinutes} min`
                                                : "-"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => openEditModal(lecture)}
                                                    title="Edit"
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(lecture._id)}
                                                    title="Delete"
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && (
                    <div className="border-t border-gray-100 px-5 py-3 text-sm text-gray-500">
                        Showing {filteredLectures.length} of {lectures.length} lectures
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">

                        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">
                                    {editingId ? "Edit Lecture" : "Add New Lecture"}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    Enter your lecture details below.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="p-2 hover:bg-gray-100 rounded-lg"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">

                            {/* Division and Subject */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Division *
                                    </label>

                                    <select
                                        name="division"
                                        value={form.division}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100"
                                    >
                                        <option value="">Select Division</option>
                                        {divisions.map((division) => (
                                            <option key={division._id} value={division._id}>
                                                {division.name} - Sem {division.semester}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Subject *
                                    </label>

                                    <select
                                        name="subject"
                                        value={form.subject}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100"
                                    >
                                        <option value="">Select Subject</option>
                                        {subjects.map((subject) => (
                                            <option key={subject._id} value={subject._id}>
                                                {subject.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Topics */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Topics *
                                </label>

                                {!form.subject ? (
                                    <p className="text-sm text-gray-400 border border-dashed rounded-lg p-4">
                                        First select a subject to load its topics.
                                    </p>
                                ) : topics.length === 0 ? (
                                    <p className="text-sm text-gray-500 border border-dashed rounded-lg p-4">
                                        No topics found for this subject. Please add topics first.
                                    </p>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto">
                                        {topics.map((topic) => (
                                            <label
                                                key={topic._id}
                                                className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={form.topics.includes(topic._id)}
                                                    onChange={() => handleTopicToggle(topic._id)}
                                                    className="accent-indigo-600 w-4 h-4"
                                                />
                                                <span className="text-sm text-gray-700">
                                                    {topic.name}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                )}

                                <p className="text-xs text-gray-500 mt-2">
                                    {form.topics.length} topic(s) selected
                                </p>
                            </div>

                            {/* Date and Duration */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Lecture Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="lectureDate"
                                        value={form.lectureDate}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Duration (Minutes)
                                    </label>
                                    <input
                                        type="number"
                                        name="durationMinutes"
                                        value={form.durationMinutes}
                                        onChange={handleChange}
                                        min="1"
                                        placeholder="e.g. 60"
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100"
                                    />
                                </div>
                            </div>

                            {/* Teaching details */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    What did you cover?
                                </label>
                                <textarea
                                    name="covered"
                                    value={form.covered}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Describe what you taught in this lecture..."
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100 resize-y"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Homework
                                </label>
                                <textarea
                                    name="homework"
                                    value={form.homework}
                                    onChange={handleChange}
                                    rows="2"
                                    placeholder="Homework or assignment given..."
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100 resize-y"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Next Lecture Plan
                                </label>
                                <textarea
                                    name="nextPlan"
                                    value={form.nextPlan}
                                    onChange={handleChange}
                                    rows="2"
                                    placeholder="What will you teach next time?"
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100 resize-y"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Remarks
                                </label>
                                <textarea
                                    name="remarks"
                                    value={form.remarks}
                                    onChange={handleChange}
                                    rows="2"
                                    placeholder="Additional notes..."
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-100 resize-y"
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-5 py-2.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-lg font-medium flex items-center gap-2"
                                >
                                    {saving && (
                                        <Loader2 size={17} className="animate-spin" />
                                    )}
                                    {editingId ? "Update Lecture" : "Save Lecture"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Lectures;
