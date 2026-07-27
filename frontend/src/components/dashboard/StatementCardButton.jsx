import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ChevronRight, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

/**
 * Componente que renderiza um card/linha interativo para um extrato
 */
const StatementCardButton = ({ statement }) => {
  const navigate = useNavigate();

  const isCompleted = statement.status === 'completed';

  const handleClick = () => {
    if (isCompleted) {
      navigate(`/dashboard/statement/${statement.id}`);
    }
  };

  const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(new Date(dateString));
  };

  const getStatusBadge = () => {
    switch (statement.status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle2 className="w-3.5 h-3.5" /> Concluído
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <AlertCircle className="w-3.5 h-3.5" /> Falhou
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 animate-pulse">
            <Clock className="w-3.5 h-3.5" /> Processando
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {statement.status}
          </span>
        );
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={!isCompleted}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between group ${isCompleted
          ? 'bg-white border-gray-200 hover:border-indigo-300 hover:bg-gray-50/80 cursor-pointer shadow-xs hover:shadow-sm'
          : 'bg-gray-50 border-gray-200/60 opacity-75 cursor-not-allowed'
        }`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className={`p-2.5 rounded-lg ${isCompleted ? 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white' : 'bg-gray-100 text-gray-400'} transition-colors`}>
          <FileText className="w-5 h-5" />
        </div>

        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
            {statement.original_filename}
          </h4>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
            <span className="font-medium text-gray-600">
              {statement.type === 'cash_flow' ? 'Fluxo de Caixa' : statement.type === 'billing' ? 'Faturamento' : statement.type}
            </span>
            <span>•</span>
            <span>{formatDate(statement.created_at)}</span>
          </div>
          {statement.error_message && (
            <p className="mt-1 text-xs text-red-600 truncate max-w-sm" title={statement.error_message}>
              {statement.error_message}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 flex-shrink-0 ml-4">
        {getStatusBadge()}
        {isCompleted && (
          <div className="flex items-center text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
            <span>Ver BI</span>
            <ChevronRight className="w-4 h-4 ml-0.5" />
          </div>
        )}
      </div>
    </button>
  );
};

export default StatementCardButton;
