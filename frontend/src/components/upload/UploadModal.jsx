import React, { useState } from 'react';
import FileDropzone from './FileDropzone';
import { uploadFile } from '../../services/upload.service';

const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
    const [statusMessage, setStatusMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    if (!isOpen) return null;

    const handleFileSelect = async (file, type) => {
        try {
            setIsUploading(true);
            setStatusMessage('Enviando...');
            setIsError(false);
            
            const response = await uploadFile(file, type);
            setStatusMessage(response.message || 'Arquivo recebido com sucesso. Processamento em segundo plano.');
            setIsError(false);
            
            // Aguarda 1,5s e fecha o modal atualizando a lista
            setTimeout(() => {
                onUploadSuccess();
                onClose();
                setStatusMessage('');
            }, 1500);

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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-opacity">
            <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl p-8 animate-[fadeIn_0.2s_ease-out]">
                <button 
                    onClick={onClose}
                    className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-bold text-gray-900">Nova Importação</h2>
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

export default UploadModal;
