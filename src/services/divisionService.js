
import api from "./api";

export const getDivisions = async () => {
    const response = await api.get("/divisions");
    return response.data;
};

export const addDivision = async (divisionData) => {
    const response = await api.post("/divisions", divisionData);
    return response.data;
};

export const updateDivision = async (id, divisionData) => {
    const response = await api.put(`/divisions/${id}`, divisionData);
    return response.data;
};

export const deleteDivision = async (id) => {
    const response = await api.delete(`/divisions/${id}`);
    return response.data;
};
