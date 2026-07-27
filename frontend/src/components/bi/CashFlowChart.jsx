import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';

/**
 * Gráfico 1: Proporção Receitas vs Despesas (BarChart) - Light Theme
 */
export const CashFlowBreakdownChart = ({ breakdown }) => {
  const formatBRL = (value) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs flex flex-col justify-between h-full">
      <div>
        <h3 className="text-base font-bold text-gray-900 mb-1">Proporção Receitas vs Despesas</h3>
        <p className="text-xs text-gray-500 mb-6">Comparativo de total de entradas vs total de saídas no extrato.</p>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={breakdown} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="type" stroke="#64748b" fontSize={12} tickLine={false} />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(val) => (val >= 1000 ? `R$ ${(val / 1000).toFixed(1)}k` : `R$ ${val}`)}
              tickLine={false}
            />
            <Tooltip
              formatter={(value) => [formatBRL(value), 'Valor Total']}
              contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]} fill="#4f46e5" barSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

/**
 * Gráfico 2: Evolução Temporal do Fluxo de Caixa (AreaChart por dia) - Light Theme
 */
export const CashFlowTimeSeriesChart = ({ timeSeries }) => {
  const formatBRL = (value) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

  const formatDateLabel = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
    return dateStr;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs">
      <h3 className="text-base font-bold text-gray-900 mb-1">Evolução Temporal do Fluxo de Caixa</h3>
      <p className="text-xs text-gray-500 mb-6">Linha do tempo comparativa de Entradas (Verde) e Saídas (Vermelho) por data.</p>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={timeSeries} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorInflowLight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorOutflowLight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              tickFormatter={formatDateLabel}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(val) => (val >= 1000 ? `R$ ${(val / 1000).toFixed(1)}k` : `R$ ${val}`)}
              tickLine={false}
            />
            <Tooltip
              labelFormatter={(label) => `Data: ${formatDateLabel(label)}`}
              formatter={(value, name) => [formatBRL(value), name === 'inflow' ? 'Entradas (Receitas)' : 'Saídas (Despesas)']}
              contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend formatter={(value) => (value === 'inflow' ? 'Entradas' : 'Saídas')} />
            <Area type="monotone" dataKey="inflow" stroke="#10b981" fillOpacity={1} fill="url(#colorInflowLight)" strokeWidth={2.5} />
            <Area type="monotone" dataKey="outflow" stroke="#ef4444" fillOpacity={1} fill="url(#colorOutflowLight)" strokeWidth={2.5} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
