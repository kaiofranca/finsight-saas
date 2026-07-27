import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

/**
 * Componente de Cartão de Métrica com Tooltip Explicativo no evento onmouseenter
 * @param {Object} props
 * @param {string} props.title Título da métrica
 * @param {string|number} props.value Valor formatado a ser exibido
 * @param {string} props.explanation Texto explicativo exibido no tooltip
 * @param {React.ReactNode} props.icon Ícone principal do cartão
 * @param {string} props.badgeColor Cor de destaque (ex: text-emerald-400, text-indigo-400)
 */
const MetricCard = ({ title, value, explanation, icon, badgeColor = 'text-blue-400' }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 shadow-lg backdrop-blur-md hover:border-slate-700/60 transition-all duration-300 group">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold uppercase tracking-wider text-slate-400`}>
            {title}
          </span>
          {/* Ícone de informação com evento onmouseenter / onmouseleave */}
          <div
            className="relative cursor-pointer text-slate-500 hover:text-slate-200 transition-colors"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            aria-label={`Informação sobre ${title}`}
          >
            <HelpCircle className="w-4 h-4" />
            
            {/* Tooltip flutuante explicativo */}
            {showTooltip && (
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 p-3 bg-slate-800 text-slate-200 text-xs rounded-xl shadow-xl border border-slate-700 z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-200">
                <p className="font-normal leading-relaxed">{explanation}</p>
                {/* Seta do tooltip */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
              </div>
            )}
          </div>
        </div>

        <div className={`p-2.5 rounded-xl bg-slate-800/60 ${badgeColor}`}>
          {icon}
        </div>
      </div>

      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold tracking-tight text-white">
          {value}
        </span>
      </div>
    </div>
  );
};

export default MetricCard;
