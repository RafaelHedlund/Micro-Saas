import React, { useState, useEffect } from 'react';
import { 
  Plus, Wallet, TrendingUp, Clock, Calendar, 
  DollarSign, ShoppingBag, Coffee, Car, Home, 
  Zap, Smile, Archive 
} from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import Header from '../components/Layout/Header';
import ExpenseForm from '../components/Expenses/ExpenseForm';
import Modal from '../components/Common/Modal';
import api from '../services/api';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadExpenses();
    loadStats();
  }, []);

  const loadExpenses = async () => {
    try {
      const response = await api.get('/expenses');
      setExpenses(response.data.data);
    } catch (error) {
      console.error('Error loading expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await api.get('/expenses/stats');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleCreateExpense = async (expenseData) => {
    try {
      const response = await api.post('/expenses', expenseData);
      setExpenses([response.data.data, ...expenses]);
      setShowModal(false);
      loadStats();
    } catch (error) {
      console.error('Error creating expense:', error);
    }
  };

  // Mapeamento de Labels e Ícones
  const categoryConfig = {
    food: { label: 'Alimentação', icon: Coffee, color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/20' },
    transport: { label: 'Transporte', icon: Car, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20' },
    utilities: { label: 'Contas', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20' },
    entertainment: { label: 'Lazer', icon: Smile, color: 'text-pink-400', bg: 'bg-pink-400/10', border: 'border-pink-400/20' },
    cleaning: { label: 'Limpeza', icon: Home, color: 'text-cyan-400', bg: 'bg-cyan-400/10', border: 'border-cyan-400/20' },
    shopping: { label: 'Compras', icon: ShoppingBag, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' },
    others: { label: 'Outros', icon: Archive, color: 'text-gray-400', bg: 'bg-gray-400/10', border: 'border-gray-400/20' }
  };

  const getCategoryDetails = (key) => {
    return categoryConfig[key] || categoryConfig.others;
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden font-sans selection:bg-red-500/30">
      <Sidebar />
      
      <div className="flex-1 ml-0 sm:ml-20 flex flex-col overflow-hidden relative">
        {/* Header Glass */}
        <div className="z-20 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5 sticky top-0">
           <Header title="Gestão de Despesas" subtitle="Controle cada centavo do seu fluxo." />
        </div>

        {/* Fundo Decorativo */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
           <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-red-900/5 blur-[120px] rounded-full mix-blend-screen" />
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 z-10 scrollbar-thin scrollbar-thumb-gray-800">
          
          {/* 1. STATUS CARDS (KPIs) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {/* Total Spend */}
            <div className="bg-[#121212] border border-white/5 rounded-xl p-5 relative overflow-hidden group hover:border-red-500/30 transition-all">
               <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-red-500/10 rounded-lg text-red-500 group-hover:scale-110 transition-transform">
                    <Wallet size={24} />
                  </div>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Mês Atual</span>
               </div>
               <h3 className="text-3xl font-black text-white">
                 R$ {stats?.total?.toFixed(2) || '0.00'}
               </h3>
            </div>

            {/* Top Category */}
            <div className="bg-[#121212] border border-white/5 rounded-xl p-5 relative overflow-hidden group hover:border-white/20 transition-all">
               <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500 group-hover:scale-110 transition-transform">
                    <TrendingUp size={24} />
                  </div>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Maior Gasto</span>
               </div>
               <h3 className="text-xl font-bold text-white truncate">
                 {stats?.byCategory?.[0] ? getCategoryDetails(stats.byCategory[0]._id).label : '-'}
               </h3>
               <p className="text-sm text-gray-500 mt-1">Categoria principal</p>
            </div>

            {/* Last Expense */}
            <div className="bg-[#121212] border border-white/5 rounded-xl p-5 relative overflow-hidden group hover:border-white/20 transition-all">
               <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-green-500/10 rounded-lg text-green-500 group-hover:scale-110 transition-transform">
                    <Clock size={24} />
                  </div>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Último Registro</span>
               </div>
               <h3 className="text-xl font-bold text-white">
                 R$ {expenses[0]?.amount?.toFixed(2) || '0.00'}
               </h3>
               <p className="text-sm text-gray-500 mt-1 truncate">
                 {expenses[0]?.description || 'Nenhum registro'}
               </p>
            </div>
          </div>

          {/* 2. HEADER DA LISTA E AÇÃO */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <DollarSign className="text-red-500" size={20} /> Histórico de Transações
            </h2>
            
            <button 
              onClick={() => setShowModal(true)} 
              className="bg-red-600 hover:bg-red-500 text-white px-6 py-2.5 rounded-lg font-bold shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] transition-all flex items-center justify-center gap-2"
            >
              <Plus size={18} /> Novo Gasto
            </button>
          </div>

          {/* 3. LISTA DE DESPESAS (Data Grid Style) */}
          <div className="bg-[#121212] border border-white/5 rounded-xl overflow-hidden shadow-2xl">
            {loading ? (
              <div className="p-12 flex flex-col items-center justify-center text-gray-500">
                <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p>Carregando dados...</p>
              </div>
            ) : expenses.length === 0 ? (
              <div className="p-12 flex flex-col items-center justify-center text-gray-500 opacity-60">
                <Wallet size={48} className="mb-4 text-gray-700" />
                <p className="text-lg font-medium">Nenhum gasto registrado</p>
                <p className="text-sm">Comece adicionando uma nova despesa.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <th className="px-6 py-4">Descrição</th>
                      <th className="px-6 py-4">Categoria</th>
                      <th className="px-6 py-4">Data</th>
                      <th className="px-6 py-4 text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {expenses.map((expense) => {
                      const cat = getCategoryDetails(expense.category);
                      const CatIcon = cat.icon;

                      return (
                        <tr key={expense._id} className="group hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4">
                            <div className="text-white font-medium">{expense.description || 'Sem descrição'}</div>
                          </td>
                          
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium ${cat.bg} ${cat.color} ${cat.border}`}>
                              <CatIcon size={12} />
                              {cat.label}
                            </span>
                          </td>
                          
                          <td className="px-6 py-4 text-gray-400 text-sm flex items-center gap-2">
                            <Calendar size={14} />
                            {new Date(expense.date).toLocaleDateString()}
                          </td>
                          
                          <td className="px-6 py-4 text-right">
                            <span className="text-white font-bold tracking-wide">
                              R$ {expense.amount.toFixed(2)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Modal - Mantido funcional, apenas renderizado sobre o novo layout */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Registrar Despesa"
      >
        <ExpenseForm
          onSubmit={handleCreateExpense}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
};

export default Expenses;