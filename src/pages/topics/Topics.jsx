
import { useEffect, useState } from "react";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    BookOpen,
    Loader2,
    Filter
} from "lucide-react";

import { toast } from "react-toastify";

import {
    getTopics,
    addTopic,
    updateTopic,
    deleteTopic
} from "../../services/topicService";

import { getSubjects } from "../../services/subjectService";

const Topics = () => {
    const [topics, setTopics] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        subject: "",
        description: "",
        isActive: true
    });

    // Fetch Subjects
    const fetchSubjects = async () => {
        try {
            const response = await getSubjects();

            const list =
                response.data?.subjects ||
                response.data ||
                response.subjects ||
                [];

            setSubjects(Array.isArray(list) ? list : []);

        } catch (error) {
            console.error("Fetch subjects error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to load subjects"
            );
        }
    };

    // Fetch Topics
    const fetchTopics = async () => {
        try {
            setLoading(true);

            const response = await getTopics(selectedSubject);

            const list =
                response.data?.topics ||
                response.data ||
                response.topics ||
                [];

            setTopics(Array.isArray(list) ? list : []);

        } catch (error) {
            console.error("Fetch topics error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to load topics"
            );
        } finally {
            setLoading(false);
        }
    };

    // Initial subjects load
    useEffect(() => {
        fetchSubjects();
    }, []);

    // Fetch topics when subject filter changes
    useEffect(() => {
        fetchTopics();
    }, [selectedSubject]);

    // Reset form
    const resetForm = () => {
        setFormData({
            name: "",
            subject: "",
            description: "",
            isActive: true
        });

        setEditingId(null);
    };

    // Open Add Modal
    const openAddModal = () => {
        resetForm();
        setShowModal(true);
    };

    // Open Edit Modal
    const openEditModal = (topic) => {
        setEditingId(topic._id);

        setFormData({
            name: topic.name || "",
            subject: topic.subject?._id || topic.subject || "",
            description: topic.description || "",
            isActive: topic.isActive ?? true
        });

        setShowModal(true);
    };

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    // Add / Update Topic
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            toast.error("Topic name is required");
            return;
        }

        if (!formData.subject) {
            toast.error("Please select a subject");
            return;
        }

        const payload = {
            name: formData.name.trim(),
            subject: formData.subject,
            description: formData.description.trim()
        };

        if (editingId) {
            payload.isActive = formData.isActive;
        }

        try {
            setSaving(true);

            if (editingId) {
                await updateTopic(editingId, payload);
                toast.success("Topic updated successfully");
            } else {
                await addTopic(payload);
                toast.success("Topic added successfully");
            }

            setShowModal(false);
            resetForm();

            await fetchTopics();

        } catch (error) {
            console.error(
                "Save topic error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete Topic
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this topic?"
        );

        if (!confirmed) return;

        try {
            await deleteTopic(id);

            toast.success("Topic deleted successfully");

            await fetchTopics();

        } catch (error) {
            console.error(
                "Delete topic error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                "Failed to delete topic"
            );
        }
    };

    // Search Topics
    const filteredTopics = topics.filter((topic) => {
        const searchText = search.toLowerCase();

        const subjectName =
            typeof topic.subject === "object"
                ? topic.subject?.name || ""
                : "";

        return (
            topic.name?.toLowerCase().includes(searchText) ||
            subjectName.toLowerCase().includes(searchText) ||
            topic.description?.toLowerCase().includes(searchText)
        );
    });

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Topics
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Manage topics under your subjects
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    disabled={subjects.length === 0}
                    className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Plus size={18} />
                    Add Topic
                </button>

            </div>

            {/* Search and Filter */}
            <div className="bg-white p-4 rounded-xl border border-gray-200">

                <div className="flex flex-col md:flex-row gap-4">

                    <div className="relative flex-1">

                        <Search
                            className="absolute left-3 top-3 text-gray-400"
                            size={18}
                        />

                        <input
                            type="text"
                            placeholder="Search topics..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                        />

                    </div>

                    <div className="relative md:w-64">

                        <Filter
                            className="absolute left-3 top-3 text-gray-400"
                            size={18}
                        />

                        <select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                            <option value="">All Subjects</option>

                            {subjects.map((subject) => (
                                <option
                                    key={subject._id}
                                    value={subject._id}
                                >
                                    {subject.name}
                                </option>
                            ))}

                        </select>

                    </div>

                </div>

            </div>

            {/* Topics Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

                <div className="p-5 border-b border-gray-200 flex items-center justify-between">

                    <h2 className="font-semibold text-gray-800">
                        All Topics
                    </h2>

                    <span className="text-sm text-gray-500">
                        {filteredTopics.length} topics
                    </span>

                </div>

                {loading ? (

                    <div className="flex justify-center py-16">
                        <Loader2
                            className="animate-spin text-indigo-600"
                            size={30}
                        />
                    </div>

                ) : filteredTopics.length === 0 ? (

                    <div className="text-center py-16">

                        <BookOpen
                            size={40}
                            className="mx-auto text-gray-300 mb-3"
                        />

                        <p className="text-gray-600 font-medium">
                            No topics found
                        </p>

                        <p className="text-sm text-gray-400 mt-1">
                            Add a topic or change your search/filter.
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-500 text-sm">

                                <tr>
                                    <th className="px-6 py-4">#</th>
                                    <th className="px-6 py-4">Topic Name</th>
                                    <th className="px-6 py-4">Subject</th>
                                    <th className="px-6 py-4">Description</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>

                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {filteredTopics.map((topic, index) => (

                                    <tr
                                        key={topic._id}
                                        className="hover:bg-gray-50"
                                    >

                                        <td className="px-6 py-4 text-gray-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {topic.name}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {typeof topic.subject === "object"
                                                ? topic.subject?.name || "—"
                                                : "—"}
                                        </td>

                                        <td className="px-6 py-4 text-gray-500 max-w-xs truncate">
                                            {topic.description || "—"}
                                        </td>

                                        <td className="px-6 py-4">

                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${topic.isActive
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-gray-100 text-gray-600"
                                                    }`}
                                            >
                                                {topic.isActive ? "Active" : "Inactive"}
                                            </span>

                                        </td>

                                        <td className="px-6 py-4">

                                            <div className="flex justify-end gap-2">

                                                <button
                                                    onClick={() => openEditModal(topic)}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                    title="Edit"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(topic._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Delete"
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

            </div>

            {/* Add / Edit Modal */}
            {showModal && (

                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

                    <div className="bg-white w-full max-w-md rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-5 border-b">

                            <h2 className="text-lg font-semibold text-gray-800">
                                {editingId ? "Edit Topic" : "Add Topic"}
                            </h2>

                            <button
                                onClick={() => setShowModal(false)}
                                disabled={saving}
                                className="text-gray-400 hover:text-gray-700"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {/* Modal Form */}
                        <form
                            onSubmit={handleSubmit}
                            className="p-5 space-y-4"
                        >

                            {/* Topic Name */}
                            <div>

                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Topic Name *
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Introduction to Arrays"
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                                />

                            </div>

                            {/* Subject */}
                            <div>

                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Subject *
                                </label>

                                <select
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                                >

                                    <option value="">
                                        Select Subject
                                    </option>

                                    {subjects.map((subject) => (
                                        <option
                                            key={subject._id}
                                            value={subject._id}
                                        >
                                            {subject.name}
                                            {subject.code ? ` (${subject.code})` : ""}
                                        </option>
                                    ))}

                                </select>

                            </div>

                            {/* Description */}
                            <div>

                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Optional description"
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                />

                            </div>

                            {/* Active Status - Edit only */}
                            {editingId && (

                                <div className="flex items-center gap-3">

                                    <input
                                        type="checkbox"
                                        id="isActive"
                                        name="isActive"
                                        checked={formData.isActive}
                                        onChange={handleChange}
                                        className="w-4 h-4 accent-indigo-600"
                                    />

                                    <label
                                        htmlFor="isActive"
                                        className="text-sm text-gray-700"
                                    >
                                        Active Topic
                                    </label>

                                </div>

                            )}

                            {/* Buttons */}
                            <div className="flex justify-end gap-3 pt-2">

                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    disabled={saving}
                                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-60"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving || subjects.length === 0}
                                    className="flex items-center gap-2 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-60"
                                >

                                    {saving && (
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update"
                                            : "Save"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
};

export default Topics;
