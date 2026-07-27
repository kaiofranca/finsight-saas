import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadModal from '../components/upload/UploadModal';
import MetricCard from '../components/dashboard/MetricCard';
import { getStatementsHistory } from '../services/upload.service';
import { getDashboardSummary } from '../services/dashboard.service';
import { DollarSign, Wallet, FileText, Layers } from 'lucide-react';

const DashboardPage = () => {
    const navigate = useNavigate();
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [statements, setStatements] = useState([]);
    const [summary, setSummary] = useState({
        totalVolume: 0,
        netBalance: 0,
        totalTransactions: 0,
        processedStatementsCount: 0
    });
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = async () => {
        try {
            setIsLoading(true);
            const [historyData, summaryData] = await Promise.all([
                getStatementsHistory(),
                getDashboardSummary()
            ]);
            setStatements(historyData);
            setSummary(summaryData);
        } catch (error) {
            console.error('Erro ao buscar dados do dashboard:', error);
            if (error.response && error.response.status === 401) {
                navigate('/auth');
            }
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(val || 0);
    };

    const formatNumber = (val) => {
        return new Intl.NumberFormat('pt-BR').format(val || 0);
    };

    const formatDate = (dateString) => {
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }).format(new Date(dateString));
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'completed':
                return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Concluído</span>;
            case 'failed':
                return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Falhou</span>;
            case 'processing':
                return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Processando</span>;
            default:
                return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">{status}</span>;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-xl leading-none">F</span>
                        </div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">FinSight</h1>
                    </div>
                    
                    <button
                        onClick={() => setIsUploadModalOpen(true)}
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    >
                        <svg className="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Nova Importação
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                
                {/* Seção de Métricas Gerais Consolidadas */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Visão Geral Consolidada</h2>
                        <p className="text-xs text-gray-500">Métricas agregadas acumuladas de todos os extratos processados no sistema.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <MetricCard
                            title="Volume Movimentado"
                            value={formatCurrency(summary.totalVolume)}
                            explanation="Soma total das entradas/receitas e faturamento acumulado de todas as planilhas processadas."
                            icon={<DollarSign className="w-5 h-5" />}
                            badgeColor="text-emerald-400"
                        />
                        <MetricCard
                            title="Balanço Acumulado"
                            value={formatCurrency(summary.netBalance)}
                            explanation="Diferença entre o total de receitas e o total de despesas cadastradas no sistema."
                            icon={<Wallet className="w-5 h-5" />}
                            badgeColor="text-indigo-400"
                        />
                        <MetricCard
                            title="Total de Transações"
                            value={formatNumber(summary.totalTransactions)}
                            explanation="Contagem total de registros de movimentações e notas inseridos no sistema."
                            icon={<FileText className="w-5 h-5" />}
                            badgeColor="text-cyan-400"
                        />
                        <MetricCard
                            title="Extratos Processados"
                            value={formatNumber(summary.processedStatementsCount)}
                            explanation="Quantidade de planilhas/extratos armazenados com status Concluído."
                            icon={<Layers className="w-5 h-5" />}
                            badgeColor="text-purple-400"
                        />
                    </div>
                </section>

                {/* Tabela de Histórico de Importações */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Histórico de Importações</h2>
                            <p className="mt-1 text-sm text-gray-500">Visualize todas as planilhas processadas pelo sistema.</p>
                        </div>
                    </div>

                    <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
                        {isLoading ? (
                            <div className="p-8 text-center text-gray-500">Carregando histórico...</div>
                        ) : statements.length === 0 ? (
                            <div className="p-12 text-center flex flex-col items-center">
                                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-medium text-gray-900">Nenhum upload encontrado</h3>
                                <p className="mt-1 text-sm text-gray-500">Comece importando sua primeira planilha.</p>
                                <button
                                    onClick={() => setIsUploadModalOpen(true)}
                                    className="mt-4 text-indigo-600 font-medium hover:text-indigo-500"
                                >
                                    Fazer Importação &rarr;
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Arquivo</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {statements.map((stmt) => (
                                            <tr key={stmt.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <svg className="flex-shrink-0 h-5 w-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                        <div className="text-sm font-medium text-gray-900">{stmt.original_filename}</div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">
                                                        {stmt.type === 'cash_flow' ? 'Fluxo de Caixa' : stmt.type === 'billing' ? 'Faturamento' : stmt.type}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {formatDate(stmt.created_at)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {getStatusBadge(stmt.status)}
                                                    {stmt.error_message && (
                                                        <p className="mt-1 text-xs text-red-500 truncate max-w-xs" title={stmt.error_message}>
                                                            {stmt.error_message}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <button className="text-indigo-600 hover:text-indigo-900 transition-colors">Ver Detalhes</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </section>
            </main>

            {/* Modal */}
            <UploadModal 
                isOpen={isUploadModalOpen} 
                onClose={() => setIsUploadModalOpen(false)}
                onUploadSuccess={fetchData} // Recarrega extratos e resumo
            />
        </div>
    );
};

export default DashboardPage;
