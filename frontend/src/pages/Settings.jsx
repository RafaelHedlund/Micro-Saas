import React from 'react';
import Sidebar from '../components/Layout/Sidebar';
import Header from '../components/Layout/Header';

const Settings = () => {
  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden font-sans selection:bg-red-500/30">
      <Sidebar />
      
      <div className="flex-1 ml-0 lg:ml-20 flex flex-col overflow-hidden relative">
        {/* Header Glass */}
        <div className="z-20 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5 sticky top-0">
           <Header title="Configurações" />
        </div>

        {/* Fundo Decorativo */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
           <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-red-900/5 blur-[120px] rounded-full mix-blend-screen" />
        </div>
        
        {/* Área de Conteúdo Vazia */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 z-10 scrollbar-thin scrollbar-thumb-gray-800">
          {/* Conteúdo removido conforme solicitado */}
        </div>
      </div>
    </div>
  );
};

export default Settings;