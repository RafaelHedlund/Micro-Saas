import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';

const ChatInput = ({ onSend, loading, placeholder }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !loading) {
      onSend(message);
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative group">
      {/* Glow Effect no Foco */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500 to-purple-600 rounded-xl opacity-0 group-focus-within:opacity-20 transition duration-500 blur-md"></div>
      
      <div className="relative flex items-center bg-[#121212] border border-white/10 rounded-xl overflow-hidden focus-within:border-white/20 transition-colors">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder={placeholder}
          disabled={loading}
          className="flex-1 bg-transparent text-white px-4 py-4 focus:outline-none placeholder-gray-600"
          autoFocus
        />
        
        <button
          type="submit"
          disabled={loading || !message.trim()}
          className="mr-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? (
            <Sparkles size={20} className="animate-spin text-red-500" />
          ) : (
            <Send size={20} className={message.trim() ? 'text-red-500' : ''} />
          )}
        </button>
      </div>
      
      <p className="text-[10px] text-gray-600 mt-2 text-center opacity-0 group-focus-within:opacity-100 transition-opacity">
        Pressione Enter para enviar
      </p>
    </form>
  );
};

export default ChatInput;