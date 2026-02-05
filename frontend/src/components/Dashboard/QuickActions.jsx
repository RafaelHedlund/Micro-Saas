import React from 'react';
import { Plus, MessageSquare, Wallet, Calendar, FileText, Zap, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    { 
      icon: Plus, 
      label: 'Nova Tarefa', 
      desc: 'Organize seu dia',
      path: '/tasks', 
      color: 'text-blue-400', 
      gradient: 'from-blue-500/20 to-blue-600/5',
      border: 'hover:border-blue-500/50'
    },
    { 
      icon: Wallet, 
      label: 'Novo Gasto', 
      desc: 'Registre saída',
      path: '/expenses', 
      color: 'text-green-400', 
      gradient: 'from-green-500/20 to-green-600/5',
      border: 'hover:border-green-500/50'
    },
    { 
      icon: MessageSquare, 
      label: 'Chat IA', 
      desc: 'Tire dúvidas',
      path: '/ai-chat', 
      color: 'text-purple-400', 
      gradient: 'from-purple-500/20 to-purple-600/5',
      border: 'hover:border-purple-500/50'
    },
    { 
      icon: Calendar, 
      label: 'Agenda', 
      desc: 'Ver semana',
      path: '/planner', 
      color: 'text-orange-400', 
      gradient: 'from-orange-500/20 to-orange-600/5',
      border: 'hover:border-orange-500/50'
    }
  ];

  return (
    <div className="h-full flex flex-col bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-yellow-500/10 rounded-lg">
             <Zap size={16} className="text-yellow-500" />
          </div>
          <h3 className="text-lg font-bold text-white">Ações Rápidas</h3>
        </div>
      </div>
      
      {/* Grid de Launchpad */}
      <div className="grid grid-cols-2 gap-3 flex-1 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-800">
        
        {/* Botão Principal (Destaque) */}
        <button
          onClick={() => navigate('/pages')}
          className="col-span-2 group relative p-4 rounded-xl border border-white/5 bg-[#1a1a1a] hover:bg-[#202020] hover:border-red-500/50 transition-all duration-300 text-left overflow-hidden"
        >
           <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
           
           <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                    <FileText size={20} />
                 </div>
                 <div>
                    <span className="block text-white font-bold text-sm">Criar Página</span>
                    <span className="block text-gray-500 text-xs">Escrever nota ou doc</span>
                 </div>
              </div>
              <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-gray-500 group-hover:text-white group-hover:border-red-500 transition-colors">
                 <ArrowUpRight size={16} />
              </div>
           </div>
        </button>

        {/* Outros Botões */}
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              onClick={() => navigate(action.path)}
              className={`
                group relative p-3 rounded-xl border border-white/5 bg-[#1a1a1a] 
                transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/20
                ${action.border}
                flex flex-col justify-center gap-3 text-left
              `}
            >
              {/* Gradiente no Hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-100 transition-opacity`} />
              
              {/* Ícone */}
              <div className={`relative z-10 w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 ${action.color} group-hover:scale-110 transition-transform`}>
                <Icon size={18} />
              </div>
              
              {/* Texto */}
              <div className="relative z-10">
                <span className="block text-gray-200 font-bold text-xs sm:text-sm group-hover:text-white">
                  {action.label}
                </span>
                <span className="block text-[10px] text-gray-500 group-hover:text-gray-400">
                  {action.desc}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;