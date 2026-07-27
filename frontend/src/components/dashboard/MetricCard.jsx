import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

/**
 * Componente de Cartão de Métrica com Tooltip Explicativo no evento onmouseenter (Light Theme)
 */
const MetricCard = ({ title, value, explanation, icon, badgeColor = 'text-indigo-600 bg-indigo-50' }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative bg-white border border-gray-200 rounded-xl p-5 shadow-xs hover:border-gray-300 transition-all duration-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            {title}
          </span>
          {/* Ícone de informação com evento onmouseenter / onmouseleave */}
          <div
            className="relative cursor-pointer text-gray-400 hover:text-gray-600 transition-colors"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            aria-label={`Informação sobre ${title}`}
          >
            <HelpCircle className="w-4 h-4" />
            
            {/* Tooltip flutuante explicativo */}
            {showTooltip && (
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-xl z-50 pointer-events-none animate-in fade-in duration-150">
                <p className="font-normal leading-relaxed">{explanation}</p>
                {/* Seta do tooltip */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
              </div>
            )}
          </div>
        </div>

        <div className={`p-2 rounded-lg ${badgeColor}`}>
          {icon}
        </div>
      </div>

      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold tracking-tight text-gray-900">
          {value}
        </span>
      </div>
    </div>
  );
};

export default MetricCard;
