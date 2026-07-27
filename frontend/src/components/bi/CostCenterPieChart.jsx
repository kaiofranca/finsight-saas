import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6', '#64748b'];

/**
 * Gráfico de Pizza/Rosca de Distribuição de Gastos por Centro de Custo (Light Theme)
 */
export const CostCenterPieChart = ({ costCenterBreakdown }) => {
  const formatBRL = (value) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

  const totalExpense = (costCenterBreakdown || []).reduce((acc, curr) => acc + (curr.value || 0), 0);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs flex flex-col justify-between h-full">
      <div>
        <h3 className="text-base font-bold text-gray-900 mb-1">Gastos por Centro de Custo</h3>
        <p className="text-xs text-gray-500 mb-4">Divisão proporcional das despesas entre unidades e filiais.</p>
      </div>

      {!costCenterBreakdown || costCenterBreakdown.length === 0 ? (
        <div className="h-60 flex items-center justify-center text-xs text-gray-400">
          Nenhum centro de custo registrado.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={costCenterBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {costCenterBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#ffffff" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [
                  `${formatBRL(value)} (${totalExpense > 0 ? ((value / totalExpense) * 100).toFixed(1) : 0}%)`,
                  'Despesa Total'
                ]}
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend
                formatter={(value, entry) => {
                  const item = costCenterBreakdown.find(c => c.name === value);
                  const pct = item && totalExpense > 0 ? ((item.value / totalExpense) * 100).toFixed(0) : 0;
                  return <span className="text-xs text-gray-700 font-medium">{value} ({pct}%)</span>;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
