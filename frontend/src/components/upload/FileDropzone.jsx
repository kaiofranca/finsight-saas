import React, { useState } from 'react';

const FileDropzone = ({ onFileSelect }) => {
    const [dragActive, setDragActive] = useState(false);
    const [selectedType, setSelectedType] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (file) => {
        setSelectedFile(file);
    };

    const handleUploadClick = () => {
        if (!selectedType) {
            alert('Por favor, selecione o tipo de planilha primeiro.');
            return;
        }
        if (!selectedFile) {
            alert('Por favor, selecione um arquivo.');
            return;
        }
        onFileSelect(selectedFile, selectedType);
    };

    return (
        <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <label className="text-base font-medium text-gray-700">Tipo de Planilha</label>
                <select
                    className="p-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-lg"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                >
                    <option value="" disabled>Selecione...</option>
                    <option value="cash_flow">Fluxo de Caixa (Mensal)</option>
                    <option value="billing">Faturamento (Notas)</option>
                </select>
            </div>

            <div 
                className={`relative flex flex-col items-center justify-center p-16 min-h-[400px] border-2 border-dashed rounded-xl transition-colors ${dragActive ? 'border-indigo-600 bg-indigo-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input 
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleChange}
                    accept=".csv, .xls, .xlsx"
                />
                
                <div className="flex flex-col items-center gap-2 pointer-events-none">
                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    {selectedFile ? (
                        <p className="text-sm font-medium text-indigo-600">Arquivo selecionado: {selectedFile.name}</p>
                    ) : (
                        <>
                            <p className="text-base font-semibold text-gray-700">Clique para enviar ou arraste o arquivo até aqui</p>
                            <p className="text-sm text-gray-500">CSV, XLS, XLSX até 10MB</p>
                        </>
                    )}
                </div>
            </div>

            <button
                className="w-full mt-4 bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
                onClick={handleUploadClick}
                disabled={!selectedFile || !selectedType}
            >
                Enviar Arquivo
            </button>
        </div>
    );
};

export default FileDropzone;
