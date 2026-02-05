import React from 'react';

const MetricCard = ({ icon: Icon, label, value, color = 'text-white', highlight = false, className = '' }) => {
  // Define estilos baseados se é destaque ou não
  const containerStyle = highlight
    ? 'bg-red-900/10 border-red-500/30 shadow-[0_0_15px_rgba(220,38,38,0.1)]'
    : 'bg-[#121212] border-white/5 hover:border-white/10 hover:bg-[#151515]';

  const iconContainerStyle = highlight
    ? 'bg-red-500 text-white shadow-[0_0_10px_#EF4444]'
    : `bg-white/5 ${color}`;

  return (
    <div className={`
      relative border rounded-2xl p-5 
      transition-all duration-300 hover:-translate-y-1 
      group ${containerStyle} ${className}
    `}>
      <div className="flex items-start justify-between mb-3">
        {/* Ícone */}
        <div className={`p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-110 ${iconContainerStyle}`}>
          <Icon size={20} />
        </div>
        
        {/* Indicador de Destaque (Ponto Pulsante) */}
        {highlight && (
          <div className="relative">
             <div className="w-2 h-2 bg-red-500 rounded-full animate-ping absolute" />
             <div className="w-2 h-2 bg-red-500 rounded-full relative" />
          </div>
        )}
      </div>
      
      {/* Dados */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 truncate">{label}</p>
        <p className="text-2xl font-black text-white truncate tracking-tight">{value}</p>
      </div>
      
      {/* Barra Decorativa Inferior (Só aparece no hover) */}
      <div className={`
        absolute bottom-0 left-4 right-4 h-0.5 rounded-t-full 
        transition-all duration-500 opacity-0 group-hover:opacity-100
        ${highlight ? 'bg-red-500' : 'bg-white/20'}
      `} />
    </div>
  );
};

export default MetricCard;