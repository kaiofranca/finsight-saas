import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadModal from '../components/upload/UploadModal';
import MetricCard from '../components/dashboard/MetricCard';
import StatementCardButton from '../components/dashboard/StatementCardButton';
import HeaderDrawer from '../components/layout/HeaderDrawer';
import { getStatementsHistory } from '../services/upload.service';
import { getDashboardSummary } from '../services/dashboard.service';
import { DollarSign, Wallet, FileText, Layers, Plus, Activity } from 'lucide-react';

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

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <HeaderDrawer />
                        <div className="flex items-center gap-2">
                            <Activity className="h-7 w-7 text-indigo-600" />
                            <h1 className="text-xl font-bold text-gray-900 tracking-tight">FinSight</h1>
                        </div>
                    </div>
                    
                    <button
                        onClick={() => setIsUploadModalOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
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
                            badgeColor="text-emerald-600 bg-emerald-50"
                        />
                        <MetricCard
                            title="Balanço Acumulado"
                            value={formatCurrency(summary.netBalance)}
                            explanation="Diferença entre o total de receitas e o total de despesas cadastradas no sistema."
                            icon={<Wallet className="w-5 h-5" />}
                            badgeColor="text-indigo-600 bg-indigo-50"
                        />
                        <MetricCard
                            title="Total de Transações"
                            value={formatNumber(summary.totalTransactions)}
                            explanation="Contagem total de registros de movimentações e notas inseridos no sistema."
                            icon={<FileText className="w-5 h-5" />}
                            badgeColor="text-cyan-600 bg-cyan-50"
                        />
                        <MetricCard
                            title="Extratos Processados"
                            value={formatNumber(summary.processedStatementsCount)}
                            explanation="Quantidade de planilhas/extratos armazenados com status Concluído."
                            icon={<Layers className="w-5 h-5" />}
                            badgeColor="text-purple-600 bg-purple-50"
                        />
                    </div>
                </section>

                {/* Seção de Lista de Planilhas (Botões Clicáveis para BI) */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Histórico de Importações</h2>
                            <p className="mt-1 text-sm text-gray-500">Clique em qualquer planilha concluída para abrir seu dashboard analítico de BI.</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-4">
                        {isLoading ? (
                            <div className="p-8 text-center text-gray-500 text-sm">Carregando histórico...</div>
                        ) : statements.length === 0 ? (
                            <div className="p-12 text-center flex flex-col items-center">
                                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-400">
                                    <FileText className="w-8 h-8" />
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
                            <div className="grid grid-cols-1 gap-3">
                                {statements.map((stmt) => (
                                    <StatementCardButton key={stmt.id} statement={stmt} />
                                ))}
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
