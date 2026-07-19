import axios from 'axios';

const API_URL = 'http://localhost:4000/api/statements';

export const uploadFile = async (file, type) => {
    const token = localStorage.getItem('finsight_token');
    
    if (!token) {
        throw new Error('Usuário não autenticado');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
        }
    });

    return response.data;
};
