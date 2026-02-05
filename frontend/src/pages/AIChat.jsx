import React, { useState, useRef, useEffect } from 'react';
import { 
  TrendingUp, PieChart as PieIcon, BarChart2, Bot, Sparkles, Send 
} from 'lucide-react';
import {
  LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import Sidebar from '../components/Layout/Sidebar';
import Header from '../components/Layout/Header';
import ChatMessage from '../components/AI/ChatMessage';
import api from '../services/api';

// Cores Neon para os Gráficos
const COLORS = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

// --- COMPONENTE DE GRÁFICO DENTRO DO CHAT ---
const ChartMessage = ({ data }) => {
  if (!data) return null;

  return (
    <div className="mb-6 mr-auto max-w-3xl w-full animate-fade-in">
      <div className="flex items-center gap-3 mb-2 ml-1">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center shadow-lg shadow-red-900/20">
           <Bot size={16} className="text-white" />
        </div>
        <span className="text-xs font-bold text-gray-400">Analysis Bot</span>
      </div>

      <div className="bg-[#121212] border border-white/10 rounded-2xl rounded-tl-none p-4 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-lg text-red-500">
                 <Sparkles size={20} />
              </div>
              <div>
                 <h3 className="text-white font-bold text-sm sm:text-base">Análise em Tempo Real</h3>
                 <p className="text-[10px] sm:text-xs text-gray-500">Dados financeiros atualizados</p>
              </div>
           </div>
           <div className="text-right">
              <span className="text-xl sm:text-2xl font-black text-white block">
                 R$ {data.total?.toFixed(2)}
              </span>
              <span className="text-[10px] text-gray-500 uppercase tracking-wider">Total Gasto</span>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de Linha */}
          <div className="bg-[#1a1a1a] rounded-xl p-4 border border-white/5">
             <h4 className="text-xs font-bold text-gray-400 uppercase mb-4 flex items-center gap-2">
               <TrendingUp size={14} className="text-blue-500" /> Fluxo Diário
             </h4>
             <div className="h-[180px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={data.lineChart}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                   <XAxis dataKey="date" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                     itemStyle={{ color: '#fff' }}
                     formatter={(value) => [`R$ ${value}`, 'Valor']}
                   />
                   <Line type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                 </LineChart>
               </ResponsiveContainer>
             </div>
          </div>

          {/* Gráfico de Pizza */}
          <div className="bg-[#1a1a1a] rounded-xl p-4 border border-white/5">
             <h4 className="text-xs font-bold text-gray-400 uppercase mb-4 flex items-center gap-2">
               <PieIcon size={14} className="text-purple-500" /> Por Categoria
             </h4>
             <div className="h-[180px] w-full flex items-center justify-center">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={data.pieChart}
                     cx="50%" cy="50%"
                     innerRadius={40} outerRadius={60}
                     paddingAngle={5}
                     dataKey="amount"
                     stroke="none"
                   >
                     {data.pieChart?.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                     ))}
                   </Pie>
                   <Tooltip 
                     contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                     itemStyle={{ color: '#fff' }}
                     formatter={(value) => [`R$ ${value.toFixed(2)}`, 'Valor']}
                   />
                 </PieChart>
               </ResponsiveContainer>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- CONTAINER PRINCIPAL ---
const AIChat = () => {
  // Agora as mensagens podem ter type: 'text' ou 'chart'
  const [messages, setMessages] = useState([
    {
      type: 'text',
      text: `Olá! Sou seu copiloto financeiro. 🚀\n\nPosso te ajudar a registrar gastos, analisar tendências ou criar tarefas.\n\nTente: "Gastei 50 no Uber" ou "Faça uma task".`,
      isUser: false
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Função auxiliar para buscar dados
  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/analytics/dashboard?period=month');
      if (response.data.success) {
        return response.data.data;
      }
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    }
    return null;
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setInputValue(''); // Limpa input
    
    // 1. Adiciona mensagem do usuário
    setMessages(prev => [...prev, { type: 'text', text: userText, isUser: true }]);
    setLoading(true);

    try {
      // 2. Chama API de Chat
      const response = await api.post('/ai/chat', { message: userText });
      
      if (response.data.success) {
        const aiResponse = response.data.data?.response || "Processado.";
        
        // 3. Adiciona resposta de texto da IA
        setMessages(prev => [...prev, { type: 'text', text: aiResponse, isUser: false }]);
        
        // 4. VERIFICAÇÃO DE GRÁFICOS (Lógica recuperada)
        // Se o backend mandar flag showCharts OU se tiver palavras-chave
        const shouldShowCharts = response.data.data?.showCharts || 
                                 userText.toLowerCase().match(/(gráfico|dashboard|relatório|gastei|gastos)/);

        if (shouldShowCharts) {
           const chartData = await fetchDashboardData();
           if (chartData) {
             // 5. Adiciona o GRÁFICO como uma nova mensagem
             setMessages(prev => [...prev, { type: 'chart', data: chartData, isUser: false }]);
           }
        }
      } else {
        setMessages(prev => [...prev, { type: 'text', text: `Erro: ${response.data.error}`, isUser: false }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { type: 'text', text: "Erro de conexão. Verifique o servidor.", isUser: false }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden font-sans selection:bg-red-500/30">
      <Sidebar />
      
      <div className="flex-1 ml-0 lg:ml-20 flex flex-col overflow-hidden relative">
        <div className="z-20 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5 sticky top-0">
           <Header title="Assistente IA" subtitle="Converse com seus dados." />
        </div>

        {/* Área de Chat */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin scrollbar-thumb-gray-800">
          <div className="max-w-3xl mx-auto pb-4">
            
            {messages.map((msg, index) => (
              <React.Fragment key={index}>
                {msg.type === 'chart' ? (
                  <ChartMessage data={msg.data} />
                ) : (
                  <ChatMessage message={msg.text} isUser={msg.isUser} />
                )}
              </React.Fragment>
            ))}
            
            {/* Loading Animado */}
            {loading && (
              <div className="flex gap-4 animate-pulse">
                 <div className="w-8 h-8 rounded-full bg-[#1a1a1a] flex items-center justify-center">
                    <Bot size={16} className="text-gray-500" />
                 </div>
                 <div className="bg-[#121212] border border-white/5 rounded-2xl rounded-tl-none p-4 flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-75"></div>
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-150"></div>
                 </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>
        
        {/* Input Area */}
        <div className="p-4 bg-[#0a0a0a] border-t border-white/5">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSendMessage} className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500 to-red-900 rounded-xl opacity-0 group-focus-within:opacity-20 transition duration-500 blur-md"></div>
              
              <div className="relative flex items-center bg-[#121212] border border-white/10 rounded-xl overflow-hidden focus-within:border-red-500/30 transition-colors">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Digite sua mensagem (ex: 'Gastei 50 no almoço')..."
                  disabled={loading}
                  className="flex-1 bg-transparent text-white px-4 py-4 focus:outline-none placeholder-gray-600"
                  autoFocus
                />
                
                <button
                  type="submit"
                  disabled={loading || !inputValue.trim()}
                  className="mr-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? (
                    <Sparkles size={20} className="animate-spin text-red-500" />
                  ) : (
                    <Send size={20} className={inputValue.trim() ? 'text-red-500' : ''} />
                  )}
                </button>
              </div>
            </form>
            <p className="text-[10px] text-gray-600 mt-2 text-center">
              Pressione Enter para enviar
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;