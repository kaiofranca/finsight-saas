import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X, User, Settings, Sun, LogOut, ChevronRight, Activity } from 'lucide-react';

/**
 * Componente do Menu Hambúrguer com Gaveta Lateral (Drawer) - Light Theme
 */
const HeaderDrawer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const navigate = useNavigate();

  // Fecha o drawer ao pressionar a tecla Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem('finsight_token');
    setIsOpen(false);
    navigate('/auth');
  };

  const menuItems = [
    {
      id: 'profile',
      label: 'Meu Perfil',
      icon: <User className="w-5 h-5 text-indigo-600" />,
      action: () => showToast('Funcionalidade "Meu Perfil" em desenvolvimento.')
    },
    {
      id: 'settings',
      label: 'Configurações',
      icon: <Settings className="w-5 h-5 text-gray-600" />,
      action: () => showToast('Funcionalidade "Configurações" em desenvolvimento.')
    },
    {
      id: 'theme',
      label: 'Alterar Tema',
      icon: <Sun className="w-5 h-5 text-amber-500" />,
      action: () => showToast('Tema claro (Light Theme) está ativo por padrão.')
    }
  ];

  return (
    <>
      {/* Botão Hambúrguer */}
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-label="Abrir menu lateral"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Overlay Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs z-50 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer Panel */}
      <div
        className={`fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-white border-r border-gray-200 text-gray-900 z-50 shadow-2xl flex flex-col h-full transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
          <div className="flex items-center gap-2 text-gray-900">
            <Activity className="h-7 w-7 text-indigo-600" />
            <div>
              <h2 className="font-bold text-gray-900 text-base tracking-tight leading-none">FinSight</h2>
              <p className="text-xs text-gray-500 mt-0.5">Painel Financeiro</p>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Fechar menu lateral"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toast Notificação Placeholder */}
        {toastMessage && (
          <div className="mx-4 mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-800 text-xs font-medium animate-in fade-in">
            {toastMessage}
          </div>
        )}

        {/* List Menu Items - Flex-1 Scrollable */}
        <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={item.action}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-gray-900 font-medium text-sm transition-all group"
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>

        {/* Drawer Footer (Sair) - Anchored at Bottom */}
        <div className="p-4 border-t border-gray-200 bg-gray-50/50 mt-auto flex-shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between p-3 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-semibold text-sm transition-all group"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5 text-red-600" />
              <span>Sair da Conta</span>
            </div>
            <ChevronRight className="w-4 h-4 text-red-400 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </>
  );
};

export default HeaderDrawer;
