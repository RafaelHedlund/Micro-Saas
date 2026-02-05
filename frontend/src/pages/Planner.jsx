import React, { useState, useEffect } from 'react';
import { 
  Plus, CheckCircle, Circle, Target, Clock, Activity, 
  Calendar
} from 'lucide-react';
import {
  AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, 
  ResponsiveContainer
} from 'recharts';
import Sidebar from '../components/Layout/Sidebar';
import Header from '../components/Layout/Header';
import Modal from '../components/Common/Modal';
import api from '../services/api';

const Planner = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Estados para o Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const daysOfWeek = [
    { key: 'monday', label: 'Segunda', short: 'Seg' },
    { key: 'tuesday', label: 'Terça', short: 'Ter' },
    { key: 'wednesday', label: 'Quarta', short: 'Qua' },
    { key: 'thursday', label: 'Quinta', short: 'Qui' },
    { key: 'friday', label: 'Sexta', short: 'Sex' },
    { key: 'saturday', label: 'Sábado', short: 'Sáb' },
    { key: 'sunday', label: 'Domingo', short: 'Dom' }
  ];

  const todayKey = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  useEffect(() => {
    loadTasks();
    loadStats();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await api.get('/planner');
      setTasks(response.data.data);
    } catch (error) { console.error('Error:', error); } 
    finally { setLoading(false); }
  };

  const loadStats = async () => {
    try {
      const response = await api.get('/planner/stats');
      setStats(response.data.data);
    } catch (error) { console.error('Error:', error); }
  };

  const openAddTaskModal = (day) => {
    setSelectedDay(day);
    setNewTaskTitle('');
    setIsModalOpen(true);
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const response = await api.post('/planner', {
        title: newTaskTitle,
        dayOfWeek: selectedDay
      });
      setTasks([...tasks, response.data.data]);
      loadStats();
      setIsModalOpen(false);
    } catch (error) { console.error('Error:', error); }
  };

  const handleToggleTask = async (taskId, completed) => {
    const updatedTasks = tasks.map(t => t._id === taskId ? { ...t, completed: !completed } : t);
    setTasks(updatedTasks);

    try {
      await api.put(`/planner/${taskId}`, { completed: !completed });
      loadStats();
    } catch (error) { console.error('Error:', error); }
  };

  const getTasksForDay = (day) => tasks.filter(t => t.dayOfWeek === day);

  const chartData = daysOfWeek.map(day => {
    const dayTasks = getTasksForDay(day.key);
    return {
      name: day.short,
      total: dayTasks.length,
      completed: dayTasks.filter(t => t.completed).length,
      isToday: day.key === todayKey
    };
  });

  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden font-sans selection:bg-red-500/30">
      <Sidebar />
      
      <div className="flex-1 ml-0 sm:ml-20 flex flex-col overflow-hidden relative">
        <div className="z-20 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5 sticky top-0">
          <Header 
            title="Planejamento Tático" 
            subtitle="Visão estratégica da sua semana inteira."
          />
        </div>

        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
           <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-red-900/5 blur-[120px] rounded-full mix-blend-screen" />
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 z-10 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
          
          {/* SEÇÃO 1: ANALYTICS (INVERTIDA) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            
            {/* 1. GRÁFICO (AGORA NA ESQUERDA - Ocupa 9 colunas) */}
            <div className="lg:col-span-9 bg-[#121212] border border-white/5 rounded-xl p-6 relative overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Activity size={18} className="text-red-500" /> Fluxo de Produtividade
                    </h3>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-right">
                    <span className="text-xs text-gray-400 block uppercase">Taxa de Sucesso</span>
                    <span className="text-xl font-bold text-white">{stats?.completionRate || 0}%</span>
                  </div>
                </div>

                <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                      <XAxis dataKey="name" stroke="#555" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#121212', borderColor: '#333', borderRadius: '8px', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                        cursor={{ stroke: '#EF4444', strokeWidth: 1, strokeDasharray: '4 4' }}
                      />
                      <Area type="monotone" dataKey="completed" stroke="#EF4444" strokeWidth={3} fillOpacity={1} fill="url(#colorCompleted)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
            </div>

            {/* 2. KPIs (AGORA NA DIREITA - Ocupa 3 colunas) */}
            <div className="lg:col-span-3 space-y-4">
               <div className="bg-[#121212] border border-white/5 rounded-xl p-5 flex items-center justify-between group hover:border-white/10 transition-all">
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider font-bold mb-1">Total Semanal</p>
                    <p className="text-3xl font-bold text-white">{stats?.totalTasks || 0}</p>
                  </div>
                  <div className="p-3 bg-red-500/10 rounded-lg text-red-500 group-hover:scale-110 transition-transform">
                    <Target size={24} />
                  </div>
               </div>

               <div className="bg-[#121212] border border-white/5 rounded-xl p-5 flex items-center justify-between group hover:border-white/10 transition-all">
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider font-bold mb-1">Executadas</p>
                    <p className="text-3xl font-bold text-white">{stats?.completedTasks || 0}</p>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-lg text-green-500 group-hover:scale-110 transition-transform">
                    <CheckCircle size={24} />
                  </div>
               </div>

               <div className="bg-[#121212] border border-white/5 rounded-xl p-5 flex items-center justify-between group hover:border-white/10 transition-all">
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider font-bold mb-1">Horas de Foco</p>
                    <p className="text-3xl font-bold text-white">{stats?.focusHours || 0}h</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500 group-hover:scale-110 transition-transform">
                    <Clock size={24} />
                  </div>
               </div>
            </div>

          </div>

          {/* SEÇÃO 2: GRID TÁTICO (7 DIAS) */}
          <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
            <Calendar size={18} className="text-gray-500" /> Cronograma Semanal
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 pb-10">
            {daysOfWeek.map((day) => {
              const dayTasks = getTasksForDay(day.key);
              const completedCount = dayTasks.filter(t => t.completed).length;
              const totalCount = dayTasks.length;
              const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
              const isToday = day.key === todayKey;

              return (
                <div 
                  key={day.key} 
                  className={`flex flex-col rounded-xl border transition-all duration-300 relative overflow-hidden h-[400px] ${
                    isToday 
                      ? 'bg-[#121212] border-red-500/50 shadow-[0_0_20px_rgba(220,38,38,0.15)] ring-1 ring-red-500/20' 
                      : 'bg-[#121212] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className={`p-3 border-b ${isToday ? 'border-red-500/20 bg-red-500/5' : 'border-white/5'}`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className={`font-bold text-sm lg:text-base truncate ${isToday ? 'text-red-400' : 'text-white'}`}>
                        {day.label}
                      </span>
                      {isToday && (
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#EF4444]"></div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 text-[10px] text-gray-500">
                      <div className="flex-1 h-1 bg-[#222] rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${isToday ? 'bg-red-500' : 'bg-gray-600'}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span>{completedCount}/{totalCount}</span>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin scrollbar-thumb-gray-800 hover:scrollbar-thumb-gray-700">
                    {dayTasks.length > 0 ? (
                      dayTasks.map(task => (
                        <div 
                          key={task._id}
                          onClick={() => handleToggleTask(task._id, task.completed)}
                          className="group flex items-start gap-2 p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors border border-transparent hover:border-white/5"
                        >
                          <button className={`mt-0.5 flex-shrink-0 transition-colors ${task.completed ? 'text-green-500' : 'text-gray-600 group-hover:text-white'}`}>
                             {task.completed ? <CheckCircle size={14} /> : <Circle size={14} />}
                          </button>
                          <span className={`text-xs leading-tight transition-all break-words ${
                            task.completed ? 'text-gray-600 line-through' : 'text-gray-300 group-hover:text-white'
                          }`}>
                            {task.title}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-gray-800 opacity-40">
                         <div className="w-8 h-8 border-2 border-dashed border-gray-800 rounded-lg mb-2" />
                         <span className="text-[10px] uppercase tracking-wider">Livre</span>
                      </div>
                    )}
                  </div>

                  <div className="p-2 border-t border-white/5 bg-[#121212]">
                    <button 
                      onClick={() => openAddTaskModal(day.key)}
                      className="w-full py-2 rounded-lg border border-dashed border-gray-800 text-gray-500 text-xs hover:border-red-500/50 hover:text-red-400 hover:bg-red-500/5 transition-all flex items-center justify-center gap-1"
                    >
                      <Plus size={12} /> <span className="hidden xl:inline">Adicionar</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Nova Missão: ${daysOfWeek.find(d => d.key === selectedDay)?.label}`}
        size="md"
      >
        <form onSubmit={handleAddTask} className="mt-4">
          <div className="mb-6">
            <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Título da Tarefa</label>
            <input 
              autoFocus
              type="text"
              className="w-full bg-[#1a1a1a] border border-[#333] text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all placeholder-gray-600"
              placeholder="Ex: Reunião com investidores..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
             <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">Cancelar</button>
             <button type="submit" className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-bold rounded-lg shadow-lg shadow-red-900/20 transition-all">Adicionar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Planner;