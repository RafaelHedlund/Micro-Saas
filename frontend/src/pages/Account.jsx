import React, { useState } from 'react';
import { Mail, User, Shield, Lock, Save, KeyRound } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import Header from '../components/Layout/Header';
import Input from '../components/Common/Input'; // Assumindo que seu Input aceita props de estilo
import { useAuth } from '../context/AuthContext';

const Account = () => {
  const { user } = useAuth();
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setLoadingProfile(true);
    
    // Simulação de delay de API
    setTimeout(() => {
      console.log('Update profile:', { name: formData.name, email: formData.email });
      alert('Perfil atualizado com sucesso!');
      setLoadingProfile(false);
    }, 1000);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      alert('As senhas não coincidem!');
      return;
    }

    setLoadingPassword(true);
    
    // Simulação de delay de API
    setTimeout(() => {
      console.log('Change password sent');
      setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
      alert('Senha alterada com sucesso!');
      setLoadingPassword(false);
    }, 1000);
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden font-sans selection:bg-red-500/30">
      <Sidebar />
      
      <div className="flex-1 ml-0 lg:ml-20 flex flex-col overflow-hidden relative">
        {/* Header Fixo */}
        <div className="z-20 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5 sticky top-0">
           <Header title="Minha Conta" subtitle="Gerencie seus dados pessoais." />
        </div>

        {/* Fundo Decorativo */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
           <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-red-900/5 blur-[120px] rounded-full mix-blend-screen" />
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 z-10 scrollbar-thin scrollbar-thumb-gray-800">
          <div className="max-w-4xl mx-auto space-y-8 pb-10">

            {/* SEÇÃO 1: INFORMAÇÕES DO PERFIL */}
            <section className="bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
              <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                <div className="p-2 bg-red-500/10 rounded-lg text-red-500">
                  <User size={20} />
                </div>
                <h2 className="text-lg font-bold text-white">Dados Pessoais</h2>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Nome Completo</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full bg-[#1a1a1a] border border-[#333] rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-red-500 transition-all placeholder-gray-600"
                        placeholder="Seu nome"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full bg-[#1a1a1a] border border-[#333] rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-red-500 transition-all placeholder-gray-600"
                        placeholder="seu@email.com"
                        required
                      />
                    </div>
                  </div>
                </div>

              </form>
            </section>



          </div>
        </div>
      </div>
    </div>
  );
};

export default Account;