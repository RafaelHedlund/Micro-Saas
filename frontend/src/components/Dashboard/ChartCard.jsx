import React from 'react';

const ChartCard = ({ title, children, action, className = '' }) => {
  return (
    <div className={`
      relative bg-[#121212] border border-white/5 rounded-2xl p-6 
      transition-all duration-300 hover:border-white/10 shadow-lg shadow-black/20 
      flex flex-col
      ${className}
    `}>
      {/* Header do Card */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4 border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          {/* Indicador Visual (Pílula) */}
          <div className="w-1 h-5 bg-red-500 rounded-full shadow-[0_0_8px_#EF4444]" />
          <h3 className="text-lg font-bold text-white truncate">{title}</h3>
        </div>
        
        {/* Ações (Selects, Botões, etc) */}
        {action && (
          <div className="relative z-10">
            {action}
          </div>
        )}
      </div>
      
      {/* Conteúdo (Gráfico) */}
      <div className="relative w-full flex-1 min-h-[200px]">
        {children}
      </div>
      
      {/* Glow Sutil no Fundo */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-red-500/5 blur-[60px] rounded-full pointer-events-none" />
    </div>
  );
};

export default ChartCard;