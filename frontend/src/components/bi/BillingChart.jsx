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
  PieChart,
  Pie,
  Cell
} from 'recharts';

/**
 * Gráficos para extrato de Faturamento (Recharts) - Light Theme
 */
export const BillingMonthlyChart = ({ monthlyReport }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs flex flex-col justify-between h-full">
      <div>
        <h3 className="text-base font-bold text-gray-900 mb-1">Demonstrativo Mensal de Notas Fiscais</h3>
        <p className="text-xs text-gray-500 mb-6">Detalhamento de notas emitidas, acertadas e eliminadas por período.</p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyReport} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
            <Tooltip
              formatter={(val, name) => [
                new Intl.NumberFormat('pt-BR').format(val),
                name === 'settled' ? 'Notas Acertadas' : name === 'cancelled' ? 'Notas Eliminadas' : 'Total'
              ]}
              contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend
              formatter={(value) => {
                if (value === 'settled') return 'Notas Acertadas';
                if (value === 'cancelled') return 'Notas Eliminadas';
                if (value === 'total') return 'Total Emitido';
                return value;
              }}
            />
            <Bar dataKey="settled" name="settled" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="cancelled" name="cancelled" fill="#f43f5e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const BillingDistributionChart = ({ kpis }) => {
  const settled = kpis.settledInvoices || 0;
  const cancelled = kpis.cancelledInvoices || 0;
  const totalEvaluated = settled + cancelled;

  const successRate = kpis.successRate !== undefined ? kpis.successRate : (totalEvaluated > 0 ? ((settled / totalEvaluated) * 100).toFixed(2) : 0);
  const errorRate = kpis.errorRate !== undefined ? kpis.errorRate : (totalEvaluated > 0 ? ((cancelled / totalEvaluated) * 100).toFixed(2) : 0);

  const data = [
    { name: `Acertos (${successRate}%)`, value: settled, rate: successRate, color: '#10b981' },
    { name: `Erros (${errorRate}%)`, value: cancelled, rate: errorRate, color: '#f43f5e' }
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs flex flex-col justify-between h-full">
      <div>
        <h3 className="text-base font-bold text-gray-900 mb-1">Taxa de Acerto vs Erro</h3>
        <p className="text-xs text-gray-500 mb-4">Distribuição percentual entre notas processadas com sucesso (acerto) e eliminadas (erro).</p>
      </div>

      <div className="relative h-64 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name, item) => [
                `${new Intl.NumberFormat('pt-BR').format(value)} notas (${item.payload.rate}%)`,
                name
              ]}
              contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
