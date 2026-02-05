import React, { useState } from 'react';
import { 
  DollarSign, Calendar, AlignLeft, 
  Coffee, Car, Zap, Smile, Home, ShoppingBag, Archive 
} from 'lucide-react';

const ExpenseForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    amount: '',
    category: 'food',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Configuração Visual das Categorias (Para manter consistência com a lista)
  const categories = [
    { value: 'food', label: 'Alimentação', icon: Coffee },
    { value: 'transport', label: 'Transporte', icon: Car },
    { value: 'utilities', label: 'Contas', icon: Zap },
    { value: 'entertainment', label: 'Lazer', icon: Smile },
    { value: 'cleaning', label: 'Limpeza', icon: Home },
    { value: 'shopping', label: 'Compras', icon: ShoppingBag },
    { value: 'others', label: 'Outros', icon: Archive }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // 1. Validação Básica
    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      alert("Por favor, insira um valor válido.");
      return;
    }

    // 2. Preparar dados para envio (Converter String para Number)
    const payload = {
      ...formData,
      amount: parseFloat(formData.amount) // Garante que vai como número
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* 1. INPUT DE VALOR (DESTAQUE) */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
          Valor da Despesa
        </label>
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors">
            <DollarSign size={24} />
          </div>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            required
            autoFocus
            className="w-full pl-12 pr-4 py-4 bg-[#1a1a1a] border border-[#333] rounded-xl text-3xl font-bold text-white placeholder-gray-700 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
          />
        </div>
      </div>

      {/* 2. SELETOR DE CATEGORIA (VISUAL) */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
          Categoria
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = formData.category === cat.value;
            
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, category: cat.value }))}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 ${
                  isSelected 
                    ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-900/20' 
                    : 'bg-[#1a1a1a] border-[#333] text-gray-400 hover:border-gray-500 hover:text-gray-200'
                }`}
              >
                <Icon size={20} className="mb-1" />
                <span className="text-[10px] font-medium">{cat.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3. DATA E DESCRIÇÃO (GRID) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            Descrição (Opcional)
          </label>
          <div className="relative group">
            <AlignLeft className="absolute left-3 top-3 text-gray-500 group-focus-within:text-white transition-colors" size={18} />
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Ex: Almoço com cliente..."
              rows={2}
              className="w-full pl-10 pr-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-red-500 transition-all resize-none"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            Data
          </label>
          <div className="relative group">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-white transition-colors" size={18} />
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full pl-10 pr-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-xl text-white text-sm focus:outline-none focus:border-red-500 transition-all [color-scheme:dark]"
            />
          </div>
        </div>
      </div>

      {/* 4. ACTIONS */}
      <div className="flex gap-3 pt-2 border-t border-white/5 mt-4">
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
          Salvar Despesa
        </button>
      </div>
    </form>
  );
};

export default ExpenseForm;