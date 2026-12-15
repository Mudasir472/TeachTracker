
import api from "./api";

// Get all subjects
export const getSubjects = async () => {
    const response = await api.get("/subjects");
    return response.data;
};

// Add subject
export const addSubject = async (subjectData) => {
    const response = await api.post("/subjects", subjectData);
    return response.data;
};

// Update subject
export const updateSubject = async (id, subjectData) => {
    const response = await api.put(`/subjects/${id}`, subjectData);
    return response.data;
};

// Delete subject
export const deleteSubject = async (id) => {
    const response = await api.delete(`/subjects/${id}`);
    return response.data;
};
