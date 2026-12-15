
import api from "./api";

export const getLectures = async (filters = {}) => {
    const response = await api.get("/lectures", {
        params: filters
    });
    return response.data;
};

export const getLectureById = async (id) => {
    const response = await api.get(`/lectures/${id}`);
    return response.data;
};

export const addLecture = async (lectureData) => {
    const response = await api.post("/lectures", lectureData);
    return response.data;
};

export const updateLecture = async (id, lectureData) => {
    const response = await api.put(`/lectures/${id}`, lectureData);
    return response.data;
};

export const deleteLecture = async (id) => {
    const response = await api.delete(`/lectures/${id}`);
    return response.data;
};
