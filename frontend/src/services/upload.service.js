import axios from 'axios';

const API_URL = 'http://localhost:4000/api/statements';

export const uploadFile = async (file, type) => {
    const token = localStorage.getItem('finsight_token');
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    return await axios.post(`${API_URL}/upload`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
        }
    }).then(res => res.data);
};

export const getStatementsHistory = async () => {
    const token = localStorage.getItem('finsight_token');
    
    return await axios.get(`${API_URL}/`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    }).then(res => res.data);
};
