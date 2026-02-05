import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, AlertTriangle, FileText, FolderOpen, Clock, 
  Type, TrendingUp, DollarSign, Activity, ArrowRight, Zap 
} from 'lucide-react';
import {
  LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';
import Sidebar from '../components/Layout/Sidebar';
import Header from '../components/Layout/Header';
import QuickActions from '../components/Dashboard/QuickActions'; // Mantenha ou crie este componente se não tiver
import api from '../services/api';

const Dashboard = () => {
  const [realMetrics, setRealMetrics] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [expenseDistribution, setExpenseDistribution] = useState([]);
  const [urgentTasks, setUrgentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartFilter, setChartFilter] = useState('all');

  // Cores Neon Premium
  const COLORS = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      await Promise.all([
        loadDashboardMetrics(),
        loadWeeklyProductivity(),
        loadExpenseDistribution(),
        loadUrgentTasks()
      ]);
    } catch (error) {
      console.error('❌ Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardMetrics = async () => {
    try {
      const response = await api.get('/analytics/dashboard-metrics');
      setRealMetrics(response.data.data);
    } catch (error) {
      console.error('❌ Erro metrics:', error);
    }
  };

  const loadWeeklyProductivity = async () => {
    try {
      const response = await api.get('/analytics/weekly-productivity');
      if (response.data.success) setWeeklyData(response.data.data);
    } catch (error) { console.error('❌ Erro productivity:', error); }
  };

  const loadExpenseDistribution = async () => {
    try {
      const response = await api.get('/expenses/analytics?period=month');
      if (response.data.success) setExpenseDistribution(response.data.data.distribution || []);
    } catch (error) { console.error('❌ Erro expenses:', error); }
  };

  const loadUrgentTasks = async () => {
    try {
      const response = await api.get('/tasks', { params: { priority: 'high', status: 'todo' } });
      if (response.data.success) setUrgentTasks(response.data.data.slice(0, 5));
    } catch (error) { console.error('❌ Erro tasks:', error); }
  };

  const handleToggleTask = async (taskId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'done' ? 'todo' : 'done';
      await api.patch(`/tasks/${taskId}`, {
        status: newStatus,
        completed: newStatus === 'done',
        completedAt: newStatus === 'done' ? new Date() : null
      });
      loadUrgentTasks(); // Recarrega apenas as tarefas
    } catch (error) { console.error('❌ Erro update task:', error); }
  };

  // Tooltip Customizado
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#121212] border border-white/10 p-3 rounded-xl shadow-2xl">
          <p className="text-gray-400 text-xs mb-1">{label}</p>
          <p className="text-white font-bold text-sm">
            {payload[0].value} {payload[0].name}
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

  const metrics = realMetrics || {
    totalExpenses: 0, pendingTasks: 0, urgentTasks: 0, totalPages: 0, totalFolders: 0, totalWords: 0, totalFocusTime: 0
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden font-sans selection:bg-red-500/30">
      <Sidebar />
      
      <div className="flex-1 ml-0 lg:ml-20 flex flex-col overflow-hidden relative">
        {/* Header Fixo */}
        <div className="z-30 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5 sticky top-0">
           <Header title="Rafael Hedlund - MicroSaaS de Produtividade" subtitle="Visão geral" />
        </div>

        {/* Fundo Decorativo */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
           <div className="absolute top-0 right-0 w-[800px] h-[600px] bg-red-900/5 blur-[150px] rounded-full mix-blend-screen" />
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 z-10 scrollbar-thin scrollbar-thumb-gray-800">

          {/* 1. HUD DE MÉTRICAS (Grid Premium) */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <MetricCard icon={CheckSquare} label="Pendentes" value={metrics.pendingTasks} color="text-blue-500" />
            <MetricCard icon={AlertTriangle} label="Urgentes" value={metrics.urgentTasks} color="text-red-500" highlight />
            <MetricCard icon={FileText} label="Páginas" value={metrics.totalPages} color="text-purple-500" />
            <MetricCard icon={Type} label="Palavras" value={metrics.totalWords?.toLocaleString()} color="text-green-500" />
            <MetricCard icon={Clock} label="Foco (h)" value={metrics.totalFocusTime} color="text-yellow-500" />
            <MetricCard icon={DollarSign} label="Gastos" value={`R$${metrics.totalExpenses}`} color="text-pink-500" />
          </div>

          {/* 2. ÁREA DE GRÁFICOS (Bento Grid) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Gráfico de Produtividade (2/3) */}
            <div className="lg:col-span-2 bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden flex flex-col min-h-[350px]">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Activity size={20} className="text-red-500" /> Produtividade Semanal
                  </h3>
                  <select 
                    value={chartFilter}
                    onChange={(e) => setChartFilter(e.target.value)}
                    className="bg-[#1a1a1a] border border-white/10 text-xs text-gray-400 rounded-lg px-3 py-1.5 focus:outline-none focus:border-red-500"
                  >
                    <option value="all">Geral</option>
                    <option value="tasks">Tarefas</option>
                    <option value="words">Palavras</option>
                  </select>
               </div>
               
               <div className="flex-1 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={weeklyData}>
                     <defs>
                       <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                         <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                       </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                     <XAxis dataKey="day" stroke="#555" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                     <YAxis stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                     <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#EF4444', strokeWidth: 1 }} />
                     
                     {(chartFilter === 'all' || chartFilter === 'tasks') && (
                       <Area type="monotone" dataKey="tasksCompleted" stroke="#EF4444" strokeWidth={3} fill="url(#colorProd)" name="Tarefas" />
                     )}
                     {(chartFilter === 'all' || chartFilter === 'words') && (
                       <Area type="monotone" dataKey="words" stroke="#3B82F6" strokeWidth={3} fill="transparent" name="Palavras" />
                     )}
                   </AreaChart>
                 </ResponsiveContainer>
               </div>
            </div>

            {/* Distribuição de Gastos (1/3) */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 flex flex-col">
               <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                 <TrendingUp size={20} className="text-blue-500" /> Fluxo de Caixa
               </h3>
               <p className="text-xs text-gray-500 mb-6">Distribuição mensal por categoria</p>
               
               <div className="flex-1 relative min-h-[200px]">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expenseDistribution}
                          cx="50%" cy="50%"
                          innerRadius={60} outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                          stroke="none"
                        >
                          {expenseDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                   </ResponsiveContainer>
                   <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <DollarSign size={24} className="text-gray-600 mb-1" />
                      <span className="text-xs text-gray-500 uppercase tracking-widest">Total</span>
                   </div>
               </div>
            </div>
          </div>

          {/* 3. SEÇÃO INFERIOR (Tarefas Urgentes + Ações) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Lista de Urgência (2/3) */}
            <div className="lg:col-span-2 bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
               <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Zap size={20} className="text-yellow-500" /> Prioridade Alta
                  </h3>
                  <span className="bg-red-500/10 text-red-500 text-xs px-3 py-1 rounded-full border border-red-500/20">
                    {urgentTasks.length} pendentes
                  </span>
               </div>

               <div className="space-y-3">
                 {urgentTasks.length > 0 ? (
                   urgentTasks.map(task => (
                     <div 
                       key={task._id}
                       className="group flex items-center justify-between p-3 rounded-xl bg-[#1a1a1a] border border-white/5 hover:border-red-500/30 transition-all duration-300"
                     >
                        <div className="flex items-center gap-4">
                           <button 
                             onClick={() => handleToggleTask(task._id, task.status)}
                             className="w-5 h-5 rounded border-2 border-gray-600 hover:border-red-500 flex items-center justify-center transition-colors"
                           >
                             <div className="w-2.5 h-2.5 bg-red-500 rounded-sm opacity-0 hover:opacity-100 transition-opacity" />
                           </button>
                           <div>
                              <p className="text-white font-medium text-sm">{task.title}</p>
                              {task.dueDate && (
                                <p className="text-xs text-red-400 mt-0.5 flex items-center gap-1">
                                  <Clock size={10} /> Vence: {new Date(task.dueDate).toLocaleDateString()}
                                </p>
                              )}
                           </div>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                           <ArrowRight size={16} className="text-gray-500" />
                        </div>
                     </div>
                   ))
                 ) : (
                   <div className="py-8 text-center text-gray-500 text-sm">
                     Tudo limpo! Nenhuma urgência no radar. 🚀
                   </div>
                 )}
               </div>
            </div>

            {/* Ações Rápidas (1/3) */}
            <div className="lg:col-span-1">
               {/* Se não tiver o componente QuickActions, ele renderiza um fallback bonito */}
               {QuickActions ? <QuickActions /> : (
                 <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 h-full">
                    <h3 className="text-lg font-bold text-white mb-4">Acesso Rápido</h3>
                    <div className="grid grid-cols-2 gap-3">
                       {['Nova Tarefa', 'Novo Gasto', 'Nova Nota', 'Relatório'].map((action, i) => (
                         <button key={i} className="p-4 bg-[#1a1a1a] hover:bg-[#222] border border-white/5 rounded-xl text-sm text-gray-300 hover:text-white hover:border-red-500/30 transition-all flex flex-col items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-red-500">
                               <Zap size={16} />
                            </div>
                            {action}
                         </button>
                       ))}
                    </div>
                 </div>
               )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

// Componente de Card de Métrica
const MetricCard = ({ icon: Icon, label, value, color, highlight }) => (
  <div className={`
    p-4 rounded-xl border transition-all duration-300 group
    ${highlight 
      ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20' 
      : 'bg-[#121212] border-white/5 hover:border-white/10 hover:-translate-y-1'
    }
  `}>
    <div className="flex items-start justify-between mb-2">
       <div className={`p-2 rounded-lg bg-white/5 ${color} group-hover:scale-110 transition-transform`}>
          <Icon size={18} />
       </div>
       {highlight && <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_#EF4444]" />}
    </div>
    <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">{label}</p>
    <p className="text-xl sm:text-2xl font-black text-white">{value}</p>
  </div>
);

export default Dashboard;