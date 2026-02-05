import React from 'react';
import { Bot, User } from 'lucide-react';

const ChatMessage = ({ message, isUser }) => {
  return (
    <div className={`flex gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      
      {/* Avatar IA (Esquerda) */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center flex-shrink-0 shadow-lg shadow-red-900/20 mt-1">
          <Bot size={16} className="text-white" />
        </div>
      )}
      
      {/* Balão de Mensagem */}
      <div className={`
        max-w-[80%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-sm
        ${isUser 
          ? 'bg-white text-black rounded-tr-none' // Estilo usuário (Claro para contraste)
          : 'bg-[#121212] border border-white/10 text-gray-200 rounded-tl-none' // Estilo IA (Dark)
        }
      `}>
        <p className="whitespace-pre-wrap">{message}</p>
      </div>
      
      {/* Avatar Usuário (Direita) */}
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-[#222] border border-white/10 flex items-center justify-center flex-shrink-0 mt-1">
          <User size={16} className="text-gray-400" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;