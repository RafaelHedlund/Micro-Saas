import React, { useState, useEffect } from 'react';
import { 
  Plus, CheckCircle, Circle, AlertCircle, ListTodo, Calendar, 
  Flag, Clock, Target, BarChart2, TrendingUp, Filter, MoreVertical, Search
} from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import Header from '../components/Layout/Header';
import TaskForm from '../components/Tasks/TaskForm'; // Mantendo seus imports
import Modal from '../components/Common/Modal';
import Button from '../components/Common/Button';
import api from '../services/api';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');

  // --- LÓGICA (Mantida igual para não quebrar nada) ---
  useEffect(() => { loadTasks(); }, []);

  const loadTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data.data);
    } catch (error) { console.error('Error loading tasks:', error); } 
    finally { setLoading(false); }
  };

  const handleCreateTask = async (taskData) => {
    try {
      const response = await api.post('/tasks', taskData);
      setTasks([response.data.data, ...tasks]);
      setShowModal(false);
    } catch (error) { console.error('Error creating task:', error); }
  };

  const handleUpdateTask = async (id, updates) => {
    try {
      const response = await api.put(`/tasks/${id}`, updates);
      setTasks(tasks.map(t => t._id === id ? response.data.data : t));
    } catch (error) { console.error('Error updating task:', error); }
  };

  const handleDeleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (error) { console.error('Error deleting task:', error); }
  };

  const handleToggleTask = async (taskId, completed) => {
    try {
      await api.put(`/tasks/${taskId}`, { completed: !completed });
      setTasks(tasks.map(t => t._id === taskId ? { ...t, completed: !completed } : t));
    } catch (error) { console.error('Error updating task:', error); }
  };

  // --- CÁLCULOS E FILTROS ---
  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    if (filter === 'todo') return !task.completed;
    if (filter === 'done') return task.completed;
    if (filter === 'high') return task.priority === 'high';
    return true;
  });

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed).length;
  const highPriorityTasks = tasks.filter(t => t.priority === 'high' && !t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getPriorityColor = (p) => {
    if (p === 'high') return 'text-red-500 bg-red-500/10 border-red-500/20';
    if (p === 'medium') return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    return 'text-green-500 bg-green-500/10 border-green-500/20';
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden font-sans selection:bg-red-500/30">
      <Sidebar />
      
      <div className="flex-1 ml-0 sm:ml-20 flex flex-col overflow-hidden relative">
        {/* Header Customizado com Glassmorphism */}
        <div className="z-20 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5 sticky top-0">
            <Header 
              title="Central de Comando" 
              subtitle="Gerencie suas missões e produtividade."
            />
        </div>

        {/* Fundo Decorativo Sutil (O mesmo da Login) */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
             <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-red-900/10 blur-[120px] rounded-full mix-blend-screen" />
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 z-10 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
          
          {/* 1. STATUS HUD (Barra Superior Slim) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-[#121212] border border-white/5 rounded-xl p-4 flex items-center gap-4 hover:border-red-500/30 transition-all duration-300 group shadow-lg shadow-black/40">
              <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400 group-hover:text-blue-300 group-hover:scale-110 transition-all">
                <Target size={20} />
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider font-bold">Total</p>
                <p className="text-2xl font-bold text-white">{totalTasks}</p>
              </div>
            </div>

            <div className="bg-[#121212] border border-white/5 rounded-xl p-4 flex items-center gap-4 hover:border-green-500/30 transition-all duration-300 group shadow-lg shadow-black/40">
              <div className="p-3 bg-green-500/10 rounded-lg text-green-400 group-hover:text-green-300 group-hover:scale-110 transition-all">
                <CheckCircle size={20} />
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider font-bold">Concluídas</p>
                <p className="text-2xl font-bold text-white">{completedTasks}</p>
              </div>
            </div>

            <div className="bg-[#121212] border border-white/5 rounded-xl p-4 flex items-center gap-4 hover:border-yellow-500/30 transition-all duration-300 group shadow-lg shadow-black/40">
              <div className="p-3 bg-yellow-500/10 rounded-lg text-yellow-400 group-hover:text-yellow-300 group-hover:scale-110 transition-all">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider font-bold">Pendentes</p>
                <p className="text-2xl font-bold text-white">{pendingTasks}</p>
              </div>
            </div>

            <div className="bg-[#121212] border border-white/5 rounded-xl p-4 flex items-center gap-4 hover:border-red-500/30 transition-all duration-300 group shadow-lg shadow-black/40">
              <div className="p-3 bg-red-500/10 rounded-lg text-red-400 group-hover:text-red-300 group-hover:scale-110 transition-all">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider font-bold">Eficiência</p>
                <p className="text-2xl font-bold text-white">{completionRate}%</p>
              </div>
            </div>
          </div>

          {/* MAIN GRID LAYOUT */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            
            {/* ESQUERDA: LISTA DE TAREFAS (8 colunas) */}
            <div className="xl:col-span-8 space-y-6">
              
              {/* Barra de Ferramentas (Filtros + Create) */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-[#121212] p-2 rounded-xl border border-white/5">
                <div className="flex p-1 bg-[#0a0a0a] rounded-lg border border-white/5 w-full sm:w-auto overflow-x-auto">
                   {[
                     { id: 'all', label: 'Todas', icon: ListTodo },
                     { id: 'todo', label: 'A Fazer', icon: Circle },
                     { id: 'high', label: 'Prioridade', icon: AlertCircle },
                     { id: 'done', label: 'Feito', icon: CheckCircle },
                   ].map(tab => (
                     <button
                        key={tab.id}
                        onClick={() => setFilter(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                          filter === tab.id 
                            ? 'bg-[#222] text-white shadow-sm ring-1 ring-white/10' 
                            : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                        }`}
                     >
                       <tab.icon size={14} />
                       {tab.label}
                     </button>
                   ))}
                </div>

                <Button 
                  onClick={() => setShowModal(true)}
                  className="bg-red-600 hover:bg-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)] border-none w-full sm:w-auto px-6"
                >
                  <Plus size={18} className="mr-2" /> Nova Missão
                </Button>
              </div>

              {/* Lista de Cards */}
              <div className="space-y-3">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                    <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mb-4"/>
                    Carregando missões...
                  </div>
                ) : filteredTasks.length === 0 ? (
                  <div className="text-center py-20 bg-[#121212] rounded-2xl border border-dashed border-white/10">
                    <ListTodo className="mx-auto h-12 w-12 text-gray-700 mb-4" />
                    <h3 className="text-lg font-medium text-gray-300">Nenhuma tarefa encontrada</h3>
                    <p className="text-gray-500 text-sm mt-1">Sua lista está limpa ou sem filtros correspondentes.</p>
                  </div>
                ) : (
                  filteredTasks.map(task => (
                    <div 
                      key={task._id}
                      className={`group relative bg-[#121212] hover:bg-[#161616] border border-white/5 rounded-xl p-5 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,0,0,0.5)] hover:border-white/10 ${task.completed ? 'opacity-60' : ''}`}
                    >
                      {/* Glow lateral baseado na prioridade */}
                      <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${
                        task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`} />

                      <div className="flex items-start gap-4">
                        <button 
                          onClick={() => handleToggleTask(task._id, task.completed)}
                          className={`mt-1 flex-shrink-0 transition-colors ${task.completed ? 'text-green-500' : 'text-gray-600 group-hover:text-red-500'}`}
                        >
                          {task.completed ? <CheckCircle size={22} className="fill-green-500/10" /> : <Circle size={22} />}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className={`text-base font-semibold truncate pr-4 ${task.completed ? 'text-gray-500 line-through' : 'text-gray-100'}`}>
                              {task.title}
                            </h3>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleDeleteTask(task._id)} className="p-1.5 hover:bg-red-500/10 rounded text-gray-500 hover:text-red-500 transition-colors">
                                  <AlertCircle size={14} /> {/* Icone de delete provisorio */}
                                </button>
                            </div>
                          </div>
                          
                          {task.description && (
                            <p className="text-sm text-gray-500 line-clamp-1 mb-3">{task.description}</p>
                          )}

                          <div className="flex items-center gap-3 text-xs">
                             <span className={`px-2 py-0.5 rounded border ${getPriorityColor(task.priority)} flex items-center gap-1 uppercase tracking-wide font-bold text-[10px]`}>
                               <Flag size={10} /> {task.priority}
                             </span>
                             
                             {task.dueDate && (
                               <span className="flex items-center gap-1 text-gray-400">
                                 <Calendar size={12} /> {new Date(task.dueDate).toLocaleDateString()}
                               </span>
                             )}

                             {task.tags?.map((tag, i) => (
                               <span key={i} className="text-gray-500 bg-white/5 px-2 py-0.5 rounded border border-white/5">#{tag}</span>
                             ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* DIREITA: INSIGHTS & FOCO (4 colunas) */}
            <div className="xl:col-span-4 space-y-6">
              
              {/* Card de Foco Prioritário */}
              {highPriorityTasks > 0 && (
                <div className="bg-gradient-to-br from-red-900/20 to-black border border-red-500/30 rounded-2xl p-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/20 blur-[50px] rounded-full group-hover:bg-red-500/30 transition-all" />
                  
                  <div className="flex items-center gap-3 mb-4 text-red-400">
                    <AlertCircle size={24} className="animate-pulse" />
                    <h3 className="font-bold text-lg text-white tracking-tight">Atenção Necessária</h3>
                  </div>
                  
                  <p className="text-gray-300 text-sm mb-4">
                    Você tem <strong className="text-white">{highPriorityTasks} tarefas</strong> de alta prioridade pendentes. Otimize seu tempo e resolva isso agora.
                  </p>

                  <button 
                    onClick={() => setFilter('high')}
                    className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm font-medium transition-all"
                  >
                    Focar na Prioridade
                  </button>
                </div>
              )}

              {/* Card de Progresso */}
              <div className="bg-[#121212] border border-white/5 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-white">Progresso Geral</h3>
                  <BarChart2 size={18} className="text-gray-500" />
                </div>

                <div className="relative w-40 h-40 mx-auto mb-6 flex items-center justify-center">
                   {/* Simulação de Chart Circular com CSS */}
                   <svg className="w-full h-full transform -rotate-90">
                      <circle cx="80" cy="80" r="70" stroke="#222" strokeWidth="12" fill="transparent" />
                      <circle 
                        cx="80" cy="80" r="70" 
                        stroke="#EF4444" 
                        strokeWidth="12" 
                        fill="transparent" 
                        strokeDasharray={440} 
                        strokeDashoffset={440 - (440 * completionRate) / 100}
                        className="transition-all duration-1000 ease-out"
                        strokeLinecap="round"
                      />
                   </svg>
                   <div className="absolute text-center">
                      <span className="text-3xl font-black text-white block">{completionRate}%</span>
                      <span className="text-xs text-gray-500 uppercase tracking-widest">Concluído</span>
                   </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Pendentes</span>
                    <span className="text-white font-medium">{pendingTasks}</span>
                  </div>
                  <div className="w-full bg-[#222] h-1 rounded-full overflow-hidden">
                    <div className="bg-gray-600 h-full rounded-full" style={{ width: `${100 - completionRate}%` }}></div>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Finalizadas</span>
                    <span className="text-white font-medium">{completedTasks}</span>
                  </div>
                  <div className="w-full bg-[#222] h-1 rounded-full overflow-hidden">
                     <div className="bg-red-500 h-full rounded-full" style={{ width: `${completionRate}%` }}></div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Modal permanece funcional */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Nova Missão"
        size="lg"
      >
        <TaskForm
          onSubmit={handleCreateTask}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
};

export default Tasks;