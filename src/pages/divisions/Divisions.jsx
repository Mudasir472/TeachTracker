
import { useEffect, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Users,
    Loader2
} from "lucide-react";
import { toast } from "react-toastify";

import {
    getDivisions,
    addDivision,
    updateDivision,
    deleteDivision
} from "../../services/divisionService";

const Divisions = () => {
    const [divisions, setDivisions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        semester: "",
        department: ""
    });

    // Fetch all divisions
    const fetchDivisions = async () => {
        try {
            setLoading(true);

            const response = await getDivisions();

            const list =
                response.data?.divisions ||
                response.data ||
                response.divisions ||
                [];

            setDivisions(Array.isArray(list) ? list : []);

        } catch (error) {
            console.error("Fetch divisions error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to load divisions"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDivisions();
    }, []);

    // Open Add Modal
    const openAddModal = () => {
        setEditingId(null);

        setFormData({
            name: "",
            semester: "",
            department: ""
        });

        setShowModal(true);
    };

    // Open Edit Modal
    const openEditModal = (division) => {
        setEditingId(division._id);

        setFormData({
            name: division.name || "",
            semester: division.semester ?? "",
            department: division.department || ""
        });

        setShowModal(true);
    };

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Add / Update Division
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !formData.name.trim() ||
            !formData.semester ||
            !formData.department.trim()
        ) {
            toast.error("All fields are required");
            return;
        }

        const semester = Number(formData.semester);

        if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
            toast.error("Please enter a valid semester between 1 and 8");
            return;
        }

        const payload = {
            name: formData.name.trim(),
            semester,
            department: formData.department.trim()
        };

        try {
            setSaving(true);

            if (editingId) {
                await updateDivision(editingId, payload);
                toast.success("Division updated successfully");
            } else {
                await addDivision(payload);
                toast.success("Division added successfully");
            }

            setShowModal(false);

            await fetchDivisions();

        } catch (error) {
            console.error(
                "Error saving division:",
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

    // Delete Division
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this division?"
        );

        if (!confirmed) return;

        try {
            await deleteDivision(id);

            toast.success("Division deleted successfully");

            await fetchDivisions();

        } catch (error) {
            console.error("Delete division error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to delete division"
            );
        }
    };

    // Search Divisions
    const filteredDivisions = divisions.filter((division) => {
        const searchText = search.toLowerCase();

        return (
            division.name?.toLowerCase().includes(searchText) ||
            division.department?.toLowerCase().includes(searchText) ||
            String(division.semester || "").includes(searchText)
        );
    });

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Divisions
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Manage your teaching divisions
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg transition"
                >
                    <Plus size={18} />
                    Add Division
                </button>

            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-xl border border-gray-200">

                <div className="relative max-w-md">

                    <Search
                        className="absolute left-3 top-3 text-gray-400"
                        size={18}
                    />

                    <input
                        type="text"
                        placeholder="Search by name, semester or department..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                </div>

            </div>

            {/* Division List */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

                <div className="p-5 border-b border-gray-200 flex items-center justify-between">

                    <h2 className="font-semibold text-gray-800">
                        All Divisions
                    </h2>

                    <span className="text-sm text-gray-500">
                        {filteredDivisions.length} divisions
                    </span>

                </div>

                {loading ? (

                    <div className="flex justify-center py-16">
                        <Loader2
                            className="animate-spin text-indigo-600"
                            size={30}
                        />
                    </div>

                ) : filteredDivisions.length === 0 ? (

                    <div className="text-center py-16">

                        <Users
                            size={40}
                            className="mx-auto text-gray-300 mb-3"
                        />

                        <p className="text-gray-600 font-medium">
                            No divisions found
                        </p>

                        <p className="text-sm text-gray-400 mt-1">
                            Add your first division to get started.
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-500 text-sm">

                                <tr>
                                    <th className="px-6 py-4">#</th>
                                    <th className="px-6 py-4">Division Name</th>
                                    <th className="px-6 py-4">Semester</th>
                                    <th className="px-6 py-4">Department</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>

                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {filteredDivisions.map((division, index) => (

                                    <tr
                                        key={division._id}
                                        className="hover:bg-gray-50"
                                    >

                                        <td className="px-6 py-4 text-gray-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {division.name}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {division.semester}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {division.department}
                                        </td>

                                        <td className="px-6 py-4">

                                            <div className="flex justify-end gap-2">

                                                <button
                                                    onClick={() => openEditModal(division)}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                    title="Edit"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(division._id)}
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

                    <div className="bg-white w-full max-w-md rounded-xl shadow-xl">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-5 border-b">

                            <h2 className="text-lg font-semibold text-gray-800">
                                {editingId ? "Edit Division" : "Add Division"}
                            </h2>

                            <button
                                onClick={() => setShowModal(false)}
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

                            {/* Division Name */}
                            <div>

                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Division Name *
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g. 6AIML14"
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                                />

                            </div>

                            {/* Semester */}
                            <div>

                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Semester *
                                </label>

                                <input
                                    type="number"
                                    name="semester"
                                    min="1"
                                    max="8"
                                    value={formData.semester}
                                    onChange={handleChange}
                                    placeholder="e.g. 6"
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                                />

                            </div>

                            {/* Department */}
                            <div>

                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Department *
                                </label>

                                <input
                                    type="text"
                                    name="department"
                                    value={formData.department}
                                    onChange={handleChange}
                                    placeholder="e.g. AIML"
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                                />

                            </div>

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
                                    disabled={saving}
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

export default Divisions;
