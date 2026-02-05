import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  MessageSquare, 
  Wallet, 
  BarChart3, 
  FolderOpen, 
  CheckSquare, 
  Calendar, 
  Settings, 
  User,
  Menu,
  X
} from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard' },
    { icon: MessageSquare, label: 'Chat IA', path: '/ai-chat' },
    { icon: Wallet, label: 'Gastos', path: '/expenses' },
    { icon: BarChart3, label: 'Relatórios', path: '/reports' },
    { icon: FolderOpen, label: 'Pastas & Páginas', path: '/pages' },
    { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
    { icon: Calendar, label: 'Planner', path: '/planner' },
    { icon: Settings, label: 'Configurações', path: '/settings' },
    { icon: User, label: 'Conta', path: '/account' }
  ];

  // Detecta se é mobile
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

  const handleNavigate = (path) => {
    navigate(path);
    if (isMobile) {
      setIsMobileMenuOpen(false);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Sidebar Desktop */}
      <div className="hidden md:flex fixed left-0 top-0 h-screen w-20 bg-dark-lighter border-r border-dark-border flex-col items-center py-6 z-40">

        <div className="mb-8 w-10 h-10 flex items-center justify-center">
          <div className="w-8 h-8 rounded-lg bg-dark-border flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </div>
        </div>

        {/* Menu Items Desktop */}
        <nav className="flex-1 flex flex-col gap-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`
                  w-12 h-12 rounded-lg flex items-center justify-center
                  transition-all duration-200 group relative
                  ${active 
                    ? 'bg-primary text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-dark-border'
                  }
                `}
                title={item.label}
              >
                <Icon size={24} />
                
                {/* Tooltip */}
                <div className="absolute left-full ml-4 px-3 py-2 bg-dark-lighter border border-dark-border rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                  {item.label}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-dark-lighter rounded-lg border border-dark-border text-gray-400 hover:text-white hover:bg-dark-border transition-colors duration-200"
        aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Sidebar Overlay */}
      {isMobile && isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-200"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Sidebar */}
      <div 
        className={`
          md:hidden fixed left-0 top-0 h-screen bg-dark-lighter border-r border-dark-border 
          flex flex-col py-6 z-40 transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          w-64
        `}
      >
        {/* Logo Mobile */}
        <div className="mb-8 px-4">
          <div className="w-10 h-10 rounded-lg bg-dark-border flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </div>
        </div>

        {/* Menu Items Mobile */}
        <nav className="flex-1 w-full flex flex-col items-center gap-4 overflow-y-auto px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`
                  w-full h-12 rounded-lg flex items-center justify-start
                  transition-all duration-200
                  ${active 
                    ? 'bg-primary text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-dark-border'
                  }
                `}
              >
                <div className="flex items-center justify-start w-full px-3">
                  <Icon size={24} className="shrink-0" />
                  <span className={`ml-3 ${active ? 'font-medium' : 'font-normal'}`}>
                    {item.label}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;