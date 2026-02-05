import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { 
  TrendingUp, Calendar, DollarSign, PieChart as PieIcon, 
  CreditCard, Activity, ArrowUpRight, BarChart2 
} from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import Header from '../components/Layout/Header';
import api from '../services/api';

const Reports = () => {
  const [period, setPeriod] = useState('this-month');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);

  // PALETA DE CORES VIBRANTE (Neon/Cyberpunk)
  const CHART_COLORS = [
    '#EF4444', // Red (Principal)
    '#3B82F6', // Blue Neon
    '#10B981', // Emerald Neon
    '#F59E0B', // Amber Neon
    '#8B5CF6', // Violet Neon
    '#EC4899', // Pink Neon
    '#06B6D4', // Cyan Neon
  ];

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const response = await api.get('/expenses/analytics?period=month');
      if (response.data.success) {
        setAnalyticsData(response.data.data);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const periods = [
    { value: 'this-month', label: 'Este Mês' },
    { value: 'last-month', label: 'Mês Passado' },
    { value: 'year-to-date', label: 'Ano Atual' }
  ];

  const expenseDistribution = analyticsData?.distribution?.length > 0
    ? analyticsData.distribution
    : [{ name: 'Sem dados', value: 100 }];

  const weeklyTrend = analyticsData?.weeklyComparison?.length > 0
    ? analyticsData.weeklyComparison
    : [];

  const topCategories = analyticsData?.topCategories?.length > 0
    ? analyticsData.topCategories
    : [];

  const totalAmount = analyticsData?.total || 0;
  const expenseCount = analyticsData?.count || 0;
  const averageTicket = expenseCount > 0 ? totalAmount / expenseCount : 0;

  const CustomTooltip = ({ active, payload, label, prefix = 'R$ ' }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1a1a] border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-md z-50">
          <p className="text-gray-400 text-xs mb-1">{label || payload[0].name}</p>
          <p className="text-white font-bold text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0].payload.fill || payload[0].color }} />
            {prefix}{payload[0].value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="w-12 h-12 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a0a0a] overflow-hidden font-sans selection:bg-red-500/30">
      <Sidebar />
      
      <div className="flex-1 ml-0 lg:ml-20 flex flex-col min-h-screen relative">
        <div className="z-30 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5 sticky top-0">
           <Header title="Analytics Financeiro" subtitle="Visão estratégica do seu fluxo de caixa." />
        </div>

        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
           <div className="absolute top-0 right-0 w-[800px] h-[600px] bg-red-900/5 blur-[150px] rounded-full mix-blend-screen" />
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 z-10 scrollbar-thin scrollbar-thumb-gray-800">
          
          {/* 1. BARRA DE CONTROLE */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
             <div className="bg-[#121212] p-1 rounded-xl border border-white/5 inline-flex">
                {periods.map(p => (
                  <button
                    key={p.value}
                    onClick={() => setPeriod(p.value)}
                    className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-300 ${
                      period === p.value
                        ? 'bg-[#222] text-white shadow-lg border border-white/5'
                        : 'text-gray-500 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
             </div>
             <div className="flex items-center gap-2 text-xs text-green-500 bg-green-500/10 px-3 py-1.5 rounded-full border border-green-500/20">
                <Activity size={14} className="animate-pulse" />
                Atualizado agora
             </div>
          </div>

          {/* 2. KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden group hover:border-red-500/30 transition-all duration-500">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                   <DollarSign size={48} className="text-white" />
                </div>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Gasto Total</p>
                <h3 className="text-3xl font-black text-white mb-2">
                   {totalAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </h3>
                <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 w-fit px-2 py-1 rounded">
                   <ArrowUpRight size={14} /> Alto volume
                </div>
             </div>

             <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden group hover:border-blue-500/30 transition-all duration-500">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                   <CreditCard size={48} className="text-blue-500" />
                </div>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Transações</p>
                <h3 className="text-3xl font-black text-white mb-2">{expenseCount}</h3>
                <div className="flex items-center gap-2 text-xs text-blue-400 bg-blue-500/10 w-fit px-2 py-1 rounded">
                   Registros
                </div>
             </div>

             <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden group hover:border-green-500/30 transition-all duration-500">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                   <TrendingUp size={48} className="text-green-500" />
                </div>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Ticket Médio</p>
                <h3 className="text-3xl font-black text-white mb-2">
                   {averageTicket.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </h3>
                <div className="flex items-center gap-2 text-xs text-green-400 bg-green-500/10 w-fit px-2 py-1 rounded">
                   Por compra
                </div>
             </div>
          </div>

          {/* 3. ÁREA PRINCIPAL: GRÁFICOS (Layout Invertido: Pizza agora em cima/destaque) */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* Esquerda (2/3): Gráfico de Tendência (Mantém largura para visualização temporal) */}
            <div className="xl:col-span-2 bg-[#121212] border border-white/5 rounded-2xl p-6 flex flex-col min-h-[400px]">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <TrendingUp size={20} className="text-red-500" /> Tendência de Gastos
                  </h3>
               </div>
               
               <div className="flex-1 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={weeklyTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                     <defs>
                       <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4}/>
                         <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                       </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                     <XAxis dataKey="week" stroke="#555" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                     <YAxis stroke="#555" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `R$${val}`} />
                     <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#EF4444', strokeWidth: 1, strokeDasharray: '5 5' }} />
                     <Area 
                       type="monotone" 
                       dataKey="spending" 
                       stroke="#EF4444" 
                       strokeWidth={3}
                       fillOpacity={1} 
                       fill="url(#colorSpend)" 
                       activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }}
                     />
                   </AreaChart>
                 </ResponsiveContainer>
               </div>
            </div>

            {/* Direita (1/3): PIZZA (Agora aqui no topo!) */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 flex flex-col min-h-[400px]">
               <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                 <PieIcon size={20} className="text-purple-500" /> Distribuição
               </h3>
               <p className="text-xs text-gray-500 mb-4">Composição por categoria</p>
               
               <div className="flex-1 relative min-h-[200px]">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expenseDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius="60%"
                          outerRadius="80%"
                          paddingAngle={5}
                          dataKey="value"
                          stroke="none"
                        >
                          {expenseDistribution.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={CHART_COLORS[index % CHART_COLORS.length]} 
                              className="hover:opacity-80 transition-all cursor-pointer outline-none"
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                   </ResponsiveContainer>
                   {/* Texto Central */}
                   <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-black text-white">{expenseDistribution.length}</span>
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest">Tipos</span>
                   </div>
               </div>

               {/* Legenda Compacta Abaixo da Pizza */}
               <div className="mt-4 space-y-2 max-h-[150px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-800 pr-2">
                   {expenseDistribution.map((item, index) => (
                     <div key={index} className="flex items-center justify-between text-xs p-2 rounded hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-2">
                           <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                           <span className="text-gray-300 truncate max-w-[100px]">{item.name}</span>
                        </div>
                        <span className="font-bold text-white">{item.value.toFixed(1)}%</span>
                     </div>
                   ))}
               </div>
            </div>
          </div>

          {/* 4. SEÇÃO INFERIOR: TOP CATEGORIAS (Agora Full Width) */}
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-6">
             <div className="flex items-center justify-between mb-6">
               <h3 className="text-lg font-bold text-white flex items-center gap-2">
                 <BarChart2 size={20} className="text-blue-500" /> Detalhamento de Gastos
               </h3>
               <span className="text-xs text-gray-500 uppercase tracking-widest">Top Categorias</span>
             </div>
             
             {/* Grid de Barras de Progresso */}
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {topCategories.map((cat, index) => {
                 const maxVal = Math.max(...topCategories.map(c => c.amount));
                 const percent = (cat.amount / maxVal) * 100;
                 const color = CHART_COLORS[index % CHART_COLORS.length];

                 return (
                   <div key={index} className="group bg-[#1a1a1a] p-4 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                      <div className="flex justify-between items-center mb-2">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 text-white font-bold text-xs" style={{ color: color }}>
                               {index + 1}
                            </div>
                            <span className="text-gray-200 font-medium text-sm">{cat.category}</span>
                         </div>
                         <span className="text-white font-bold text-sm">
                            {cat.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                         </span>
                      </div>
                      
                      <div className="w-full h-1.5 bg-[#222] rounded-full overflow-hidden mt-3">
                         <div 
                           className="h-full rounded-full transition-all duration-1000 group-hover:shadow-[0_0_8px]"
                           style={{ 
                             width: `${percent}%`,
                             backgroundColor: color,
                             boxShadowColor: color
                           }}
                         />
                      </div>
                   </div>
                 )
               })}
               {topCategories.length === 0 && (
                  <div className="col-span-full py-10 text-center text-gray-500">Sem dados de categorias para exibir.</div>
               )}
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Reports;