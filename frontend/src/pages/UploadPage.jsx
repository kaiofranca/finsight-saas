import React, { useState } from 'react';
import FileDropzone from '../components/upload/FileDropzone';
import { uploadFile } from '../services/upload.service';

const UploadPage = () => {
    const [statusMessage, setStatusMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const handleFileSelect = async (file, type) => {
        try {
            setIsUploading(true);
            setStatusMessage('Enviando...');
            setIsError(false);
            
            const response = await uploadFile(file, type);
            setStatusMessage(response.message || 'Arquivo recebido com sucesso. Processamento em segundo plano.');
            setIsError(false);
        } catch (error) {
            setIsError(true);
            if (error.response && error.response.data && error.response.data.error) {
                setStatusMessage(error.response.data.error);
            } else {
                setStatusMessage(error.message || 'Ocorreu um erro ao enviar o arquivo.');
            }
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-bold text-gray-900">Importação de Dados</h2>
                    <p className="mt-2 text-gray-600">Envie suas planilhas para que o FinSight processe automaticamente.</p>
                </div>

                <FileDropzone onFileSelect={handleFileSelect} />

                {statusMessage && (
                    <div className={`mt-6 p-4 rounded-md text-sm font-medium text-center ${
                        isError ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'
                    }`}>
                        {statusMessage}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UploadPage;
