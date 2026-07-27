import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import HeaderDrawer from '../components/layout/HeaderDrawer';
import { getStatementAnalytics } from '../services/dashboard.service';
import { CashFlowBreakdownChart, CashFlowTimeSeriesChart } from '../components/bi/CashFlowChart';
import { CostCenterPieChart } from '../components/bi/CostCenterPieChart';
import { BillingMonthlyChart, BillingDistributionChart } from '../components/bi/BillingChart';
import { ArrowLeft, FileText, Calendar, DollarSign, Wallet, CheckCircle2, XCircle, ListFilter, Activity, Percent, AlertTriangle } from 'lucide-react';

const StatementBiPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getStatementAnalytics(id);
        setAnalytics(data);
      } catch (err) {
        console.error('Erro ao carregar dados do BI:', err);
        setError('Não foi possível carregar os analíticos deste extrato.');
        if (err.response && err.response.status === 401) {
          navigate('/auth');
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAnalyticsData();
    }
  }, [id, navigate]);

  const formatBRL = (val) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);

  const formatNumber = (val) =>
    new Intl.NumberFormat('pt-BR').format(val || 0);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(new Date(dateString));
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      {/* Top Bar Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HeaderDrawer />
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-3.5 py-2 rounded-xl transition-all border border-gray-200"
            >
              <ArrowLeft className="w-4 h-4" /> Voltar ao Dashboard
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-indigo-600" />
            <span className="text-base font-bold text-gray-900 tracking-tight">FinSight BI</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3 text-gray-500">
              <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium">Carregando painel de BI...</span>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center max-w-md mx-auto">
            <p className="text-red-600 font-medium mb-4">{error}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700"
            >
              Retornar ao Dashboard
            </button>
          </div>
        ) : analytics ? (
          <>
            {/* Statement Header info */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                  <FileText className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                    {analytics.statement.filename}
                  </h1>
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                    <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-100">
                      {analytics.statement.type === 'cash_flow' ? 'Fluxo de Caixa' : 'Faturamento'}
                    </span>
                    <span className="flex items-center gap-1 text-gray-500">
                      <Calendar className="w-3.5 h-3.5" /> Importado em: {formatDate(analytics.statement.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Render KPIs */}
            {analytics.statement.type === 'cash_flow' ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Total Receitas</span>
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-2xl font-bold text-emerald-600">{formatBRL(analytics.kpis.totalInflow)}</p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Total Despesas</span>
                      <DollarSign className="w-4 h-4 text-rose-600" />
                    </div>
                    <p className="text-2xl font-bold text-rose-600">{formatBRL(analytics.kpis.totalOutflow)}</p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Saldo Líquido</span>
                      <Wallet className="w-4 h-4 text-indigo-600" />
                    </div>
                    <p className={`text-2xl font-bold ${analytics.kpis.netBalance >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
                      {formatBRL(analytics.kpis.netBalance)}
                    </p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Transações</span>
                      <ListFilter className="w-4 h-4 text-cyan-600" />
                    </div>
                    <p className="text-2xl font-bold text-cyan-600">{formatNumber(analytics.kpis.transactionCount)}</p>
                  </div>
                </div>

                {/* Charts Grid: Breakdown (1 col) + TimeSeries (2 col) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1">
                    <CashFlowBreakdownChart breakdown={analytics.cashFlowBreakdown} />
                  </div>
                  <div className="lg:col-span-2">
                    <CashFlowTimeSeriesChart timeSeries={analytics.timeSeries} />
                  </div>
                </div>

                {/* Second Charts Row: Cost Center Pie Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1">
                    <CostCenterPieChart costCenterBreakdown={analytics.costCenterBreakdown} />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Notas Emitidas</span>
                      <FileText className="w-4 h-4 text-indigo-600" />
                    </div>
                    <p className="text-2xl font-bold text-indigo-600">{formatNumber(analytics.kpis.totalInvoices)}</p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Notas Acertadas</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-2xl font-bold text-emerald-600">{formatNumber(analytics.kpis.settledInvoices)}</p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Notas Eliminadas</span>
                      <XCircle className="w-4 h-4 text-rose-600" />
                    </div>
                    <p className="text-2xl font-bold text-rose-600">{formatNumber(analytics.kpis.cancelledInvoices)}</p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Taxa de Acerto</span>
                      <Percent className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-2xl font-bold text-emerald-600">{analytics.kpis.successRate}%</p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Taxa de Erro</span>
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                    </div>
                    <p className="text-2xl font-bold text-rose-600">{analytics.kpis.errorRate}%</p>
                  </div>
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <BillingMonthlyChart monthlyReport={analytics.monthlyReport} />
                  </div>
                  <div className="lg:col-span-1">
                    <BillingDistributionChart kpis={analytics.kpis} />
                  </div>
                </div>
              </>
            )}
          </>
        ) : null}
      </main>
    </div>
  );
};

export default StatementBiPage;
