import React, { useState } from 'react';
import { Calendar, AlertCircle, Type, AlignLeft, Flag, CheckCircle2 } from 'lucide-react';

const TaskForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const [formData, setFormData] = useState({
    title: initialData.title || '',
    description: initialData.description || '',
    priority: initialData.priority || 'medium',
    dueDate: initialData.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : '',
    status: initialData.status || 'todo'
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Título é obrigatório';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onSubmit(formData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      
      {/* Título (Destaque) */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Título da Missão</label>
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-white transition-colors">
            <Type size={20} />
          </div>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            autoFocus
            className="w-full pl-12 pr-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-xl text-lg font-semibold text-white placeholder-gray-600 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
            placeholder="Ex: Finalizar relatório..."
          />
        </div>
        {errors.title && <p className="text-red-500 text-xs mt-1 ml-1">{errors.title}</p>}
      </div>

      {/* Grid de Opções (Data, Prioridade, Status) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Data */}
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Prazo</label>
          <div className="relative group">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-white transition-colors">
              <Calendar size={16} />
            </div>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className="w-full pl-10 pr-3 py-2.5 bg-[#1a1a1a] border border-[#333] rounded-lg text-white text-sm focus:outline-none focus:border-red-500 transition-all [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Prioridade */}
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Prioridade</label>
          <div className="relative group">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-white transition-colors">
              <Flag size={16} />
            </div>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full pl-10 pr-3 py-2.5 bg-[#1a1a1a] border border-[#333] rounded-lg text-white text-sm focus:outline-none focus:border-red-500 transition-all appearance-none cursor-pointer"
            >
              <option value="low">Baixa</option>
              <option value="medium">Média</option>
              <option value="high">Alta</option>
            </select>
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Status</label>
          <div className="relative group">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-white transition-colors">
              <CheckCircle2 size={16} />
            </div>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full pl-10 pr-3 py-2.5 bg-[#1a1a1a] border border-[#333] rounded-lg text-white text-sm focus:outline-none focus:border-red-500 transition-all appearance-none cursor-pointer"
            >
              <option value="todo">A Fazer</option>
              <option value="in-progress">Em Andamento</option>
              <option value="done">Concluído</option>
            </select>
          </div>
        </div>
      </div>

      {/* Descrição */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Detalhes</label>
        <div className="relative group">
          <div className="absolute left-4 top-4 text-gray-500 group-focus-within:text-white transition-colors">
            <AlignLeft size={20} />
          </div>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full pl-12 pr-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-red-500 transition-all resize-none text-sm leading-relaxed"
            placeholder="Adicione contexto, links ou subtarefas..."
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t border-white/5">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-3 bg-transparent border border-[#333] hover:bg-white/5 text-gray-400 font-medium rounded-xl transition-all"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-900/20 transition-all active:scale-[0.98]"
        >
          {initialData.title ? 'Salvar Alterações' : 'Criar Missão'}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;