import React from 'react';
import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Header = ({ title, subtitle, onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="bg-dark-lighter border-b border-dark-border px-4 md:px-8 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Botão Menu Hamburguer para Mobile */}
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 rounded-lg border border-dark-border text-gray-400 hover:text-white hover:bg-dark-border transition-colors duration-200"
            aria-label="Abrir menu"
          >
            <Menu size={20} />
          </button>
          
          {/* Título */}
          <div>
            <h1 className="text-lg md:text-2xl font-bold text-white">{title}</h1>
            {subtitle && (
              <p className="text-gray-400 text-xs md:text-sm mt-1">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Logout Button - visível em desktop, oculto no mobile */}
          <button
            onClick={handleLogout}
            className="hidden md:flex p-2 rounded-lg border border-dark-border text-gray-400 hover:text-white hover:bg-dark-border transition-colors duration-200"
            title="Sair"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;