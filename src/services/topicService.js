
import api from "./api";

export const getTopics = async (subjectId = "") => {
    const response = await api.get("/topics", {
        params: subjectId ? { subject: subjectId } : {}
    });

    return response.data;
};

export const addTopic = async (topicData) => {
    const response = await api.post("/topics", topicData);
    return response.data;
};

export const getTopicById = async (id) => {
    const response = await api.get(`/topics/${id}`);
    return response.data;
};

export const updateTopic = async (id, topicData) => {
    const response = await api.put(`/topics/${id}`, topicData);
    return response.data;
};

export const deleteTopic = async (id) => {
    const response = await api.delete(`/topics/${id}`);
    return response.data;
};
