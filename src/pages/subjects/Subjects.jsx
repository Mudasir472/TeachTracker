
import { useEffect, useState } from "react";
import {
    Plus, Search, Edit, Trash2, BookOpen, X
} from "lucide-react";

import { toast } from "react-toastify";

import {
    getSubjects,
    addSubject,
    updateSubject,
    deleteSubject
} from "../../services/subjectService";

const initialForm = {
    name: "",
    code: "",
    description: ""
};

const Subjects = () => {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(initialForm);
    const [saving, setSaving] = useState(false);

    const fetchSubjects = async () => {
        try {
            setLoading(true);

            const response = await getSubjects();

            setSubjects(
                response.data?.subjects ||
                response.data ||
                []
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load subjects"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubjects();
    }, []);

    const openAddForm = () => {
        setEditingId(null);
        setForm(initialForm);
        setShowForm(true);
    };

    const openEditForm = (subject) => {
        setEditingId(subject._id);

        setForm({
            name: subject.name || "",
            code: subject.code || "",
            description: subject.description || ""
        });

        setShowForm(true);
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.name.trim()) {
            toast.error("Subject name is required");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                name: form.name.trim(),
                code: form.code.trim(),
                description: form.description.trim()
            };

            if (editingId) {
                await updateSubject(editingId, payload);
                toast.success("Subject updated successfully");
            } else {
                await addSubject(payload);
                toast.success("Subject added successfully");
            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);

            await fetchSubjects();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this subject?"
        );

        if (!confirmed) return;

        try {
            await deleteSubject(id);

            toast.success("Subject deleted successfully");

            await fetchSubjects();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to delete subject"
            );
        }
    };

    const filteredSubjects = subjects.filter((subject) => {
        const query = search.toLowerCase();

        return (
            subject.name?.toLowerCase().includes(query) ||
            subject.code?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Subjects
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Manage all your teaching subjects.
                    </p>
                </div>

                <button
                    onClick={openAddForm}
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
                >
                    <Plus size={19} />
                    Add Subject
                </button>

            </div>

            {/* Search and count */}
            <div className="bg-white border border-gray-200 rounded-xl p-5">

                <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">

                    <div className="relative w-full sm:max-w-sm">
                        <Search
                            className="absolute left-3 top-3 text-gray-400"
                            size={19}
                        />

                        <input
                            type="text"
                            placeholder="Search by subject name or code..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <p className="text-sm text-gray-500">
                        Total Subjects: <strong>{subjects.length}</strong>
                    </p>

                </div>

            </div>

            {/* Subject Table */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

                {loading ? (
                    <div className="p-10 text-center text-gray-500">
                        Loading subjects...
                    </div>
                ) : filteredSubjects.length === 0 ? (
                    <div className="p-12 text-center">

                        <BookOpen
                            size={42}
                            className="mx-auto text-gray-300 mb-3"
                        />

                        <h3 className="font-semibold text-gray-700">
                            No subjects found
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                            Add your first subject to get started.
                        </p>

                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">
                                        Subject Name
                                    </th>

                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">
                                        Subject Code
                                    </th>

                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">
                                        Description
                                    </th>

                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {filteredSubjects.map((subject) => (
                                    <tr
                                        key={subject._id}
                                        className="hover:bg-gray-50"
                                    >

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                                    <BookOpen size={19} />
                                                </div>

                                                <span className="font-medium text-gray-800">
                                                    {subject.name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {subject.code || "-"}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                                            {subject.description || "-"}
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">

                                                <button
                                                    onClick={() => openEditForm(subject)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                    title="Edit"
                                                >
                                                    <Edit size={18} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(subject._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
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

            {/* Add/Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

                    <div className="bg-white w-full max-w-lg rounded-xl shadow-xl">

                        <div className="flex items-center justify-between p-5 border-b">

                            <h2 className="text-lg font-bold text-gray-800">
                                {editingId ? "Edit Subject" : "Add New Subject"}
                            </h2>

                            <button
                                onClick={() => setShowForm(false)}
                                className="text-gray-500 hover:text-red-500"
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit} className="p-5 space-y-4">

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Subject Name *
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Data Structures"
                                    required
                                    className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Subject Code
                                </label>

                                <input
                                    type="text"
                                    name="code"
                                    value={form.code}
                                    onChange={handleChange}
                                    placeholder="e.g. CS301"
                                    className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Enter subject description..."
                                    className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3">

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="px-4 py-2.5 border border-gray-200 rounded-lg text-gray-600"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Subject"
                                            : "Save Subject"
                                    }
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
};

export default Subjects;
