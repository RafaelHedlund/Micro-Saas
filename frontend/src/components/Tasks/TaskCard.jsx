import React from 'react';
import { MoreVertical, Clock, Calendar, Check, Flag } from 'lucide-react';

const TaskCard = ({ task, onUpdate, onDelete }) => {
  
  const priorityConfig = {
    low: { color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20', glow: 'group-hover:shadow-blue-900/20' },
    medium: { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20', glow: 'group-hover:shadow-yellow-900/20' },
    high: { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', glow: 'group-hover:shadow-red-900/20' }
  };

  const style = priorityConfig[task.priority] || priorityConfig.medium;

  const handleToggle = () => {
    onUpdate(task._id, { completed: !task.completed });
  };

  return (
    <div className={`
      relative bg-[#121212] border border-white/5 rounded-xl p-4 
      transition-all duration-300 group hover:border-white/10 hover:-translate-y-1 hover:shadow-xl
      ${style.glow}
    `}>
      {/* Indicador Lateral de Prioridade */}
      <div className={`absolute left-0 top-4 bottom-4 w-1 rounded-r-full ${style.bg.replace('/10', '')}`} />

      <div className="flex items-start justify-between pl-3">
        <div className="flex items-start gap-4 flex-1">
          
          {/* Custom Checkbox */}
          <button
            onClick={handleToggle}
            className={`
              mt-1 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200
              ${task.completed 
                ? 'bg-green-500 border-green-500 text-black' 
                : 'bg-transparent border-gray-600 hover:border-gray-400 text-transparent'
              }
            `}
          >
            <Check size={14} strokeWidth={4} />
          </button>
          
          <div className="flex-1 min-w-0">
            <h3 className={`font-semibold text-base mb-1 transition-all ${task.completed ? 'text-gray-500 line-through' : 'text-gray-100'}`}>
              {task.title}
            </h3>
            
            {task.description && (
              <p className={`text-sm mb-3 line-clamp-2 ${task.completed ? 'text-gray-600' : 'text-gray-400'}`}>
                {task.description}
              </p>
            )}
            
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {/* Priority Badge */}
              <span className={`flex items-center gap-1 px-2 py-0.5 rounded border font-medium uppercase tracking-wide text-[10px] ${style.bg} ${style.color} ${style.border}`}>
                <Flag size={10} />
                {task.priority}
              </span>

              {task.dueDate && (
                <div className="flex items-center gap-1.5 text-gray-500 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                  <Calendar size={12} />
                  {new Date(task.dueDate).toLocaleDateString()}
                </div>
              )}
              
              {task.timeSpent > 0 && (
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Clock size={12} />
                  {Math.floor(task.timeSpent / 60)}h {task.timeSpent % 60}m
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Actions */}
        <div className="relative">
           <button 
             onClick={() => onDelete(task._id)} // Simplificado para deletar direto ou abrir menu
             className="text-gray-600 hover:text-red-500 p-2 rounded-lg hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
             title="Deletar"
           >
             <MoreVertical size={18} />
           </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;