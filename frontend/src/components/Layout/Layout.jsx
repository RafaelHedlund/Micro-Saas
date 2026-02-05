import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { useLocation } from 'react-router-dom';

const Layout = ({ children }) => {
  const location = useLocation();
  const [pageTitle, setPageTitle] = useState('Dashboard');
  const [pageSubtitle, setPageSubtitle] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detectar se é mobile
  useEffect(() => {
    const checkIsMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setIsMobileMenuOpen(false);
      }
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Definir títulos baseados na rota
  useEffect(() => {
    const getPageInfo = () => {
      switch(location.pathname) {
        case '/dashboard':
          return { title: 'Dashboard', subtitle: 'Visão geral' };
        case '/ai-chat':
          return { title: 'Chat IA', subtitle: 'Assistente virtual' };
        case '/expenses':
          return { title: 'Gastos', subtitle: 'Controle financeiro' };
        case '/reports':
          return { title: 'Relatórios', subtitle: 'Análises e insights' };
        case '/pages':
          return { title: 'Pastas & Páginas', subtitle: 'Organização' };
        case '/tasks':
          return { title: 'Tasks', subtitle: 'Gerenciamento de tarefas' };
        case '/planner':
          return { title: 'Planner', subtitle: 'Planejamento' };
        case '/settings':
          return { title: 'Configurações', subtitle: 'Preferências do sistema' };
        case '/account':
          return { title: 'Conta', subtitle: 'Perfil do usuário' };
        default:
          return { title: 'Dashboard', subtitle: '' };
      }
    };

    const { title, subtitle } = getPageInfo();
    setPageTitle(title);
    setPageSubtitle(subtitle);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-dark text-white">
      {/* Sidebar Desktop */}
      <Sidebar 
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        isMobile={isMobile}
      />

      {/* Main Content Area */}
      <div className="md:ml-20">
        {/* Header Desktop */}
        <div className="hidden md:block">
          <Header title={pageTitle} subtitle={pageSubtitle} />
        </div>

        {/* Mobile Header */}
        <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-dark-lighter border-b border-dark-border flex items-center justify-between px-4 z-40">
          {/* Mobile Header Content */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg border border-dark-border text-gray-400 hover:text-white hover:bg-dark-border transition-colors duration-200"
              aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {isMobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
            
            <div>
              <h1 className="text-lg font-bold text-white">{pageTitle}</h1>
              {pageSubtitle && (
                <p className="text-gray-400 text-xs">{pageSubtitle}</p>
              )}
            </div>
          </div>

          {/* User Info Mobile */}
          <div className="text-right">
            <p className="text-sm font-medium text-white">Usuário</p>
            <p className="text-xs text-gray-400">user@email.com</p>
          </div>
        </div>

        {/* Content */}
        <div className={`pt-16 md:pt-0 ${isMobileMenuOpen ? 'blur-sm' : ''}`}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;