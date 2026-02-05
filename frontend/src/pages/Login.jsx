import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Troquei Brain por Cpu aqui nos imports
import { Mail, Lock, User, Cpu, ArrowRight, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // --- LÓGICA DO EFEITO DE DIGITAÇÃO (TYPEWRITER) ---
  const [loopNum, setLoopNum] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [text, setText] = useState('');
  const [delta, setDelta] = useState(100);
  const [index, setIndex] = useState(1);
  const toRotate = [
    "Automatize o tédio. Otimize seu tempo.",
    "Transforme caos em clareza absoluta.",
    "Sua inteligência, multiplicada por IA.",
    "O fim das tarefas repetitivas."
  ];
  const period = 2000;

  useEffect(() => {
    let ticker = setInterval(() => {
      tick();
    }, delta);

    return () => clearInterval(ticker);
  }, [text, delta]);

  const tick = () => {
    let i = loopNum % toRotate.length;
    let fullText = toRotate[i];
    let updatedText = isDeleting ? fullText.substring(0, text.length - 1) : fullText.substring(0, text.length + 1);

    setText(updatedText);

    if (isDeleting) {
      setDelta(prevDelta => prevDelta / 2);
    }

    if (!isDeleting && updatedText === fullText) {
      setIsDeleting(true);
      setIndex(prevIndex => prevIndex - 1);
      setDelta(period);
    } else if (isDeleting && updatedText === '') {
      setIsDeleting(false);
      setLoopNum(loopNum + 1);
      setIndex(1);
      setDelta(100); 
    } else {
      setIndex(prevIndex => prevIndex + 1);
    }
  };
  // --------------------------------------------------

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        if (formData.name.length < 2) {
          setError('Nome deve ter no mínimo 2 caracteres');
          setLoading(false);
          return;
        }
        await register(formData.name, formData.email, formData.password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Erro ao processar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] p-4 relative overflow-hidden">
      <style>{`
        @keyframes aurora-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -50px) scale(1.2); }
        }
        @keyframes aurora-2 {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.2; }
          50% { transform: translate(-40px, 30px) scale(0.9); opacity: 0.3; }
        }
        @keyframes aurora-3 {
           0%, 100% { transform: translate(0, 0) rotate(0deg) scale(1); }
           50% { transform: translate(20px, 40px) rotate(5deg) scale(1.1); }
        }
        @keyframes blink {
          50% { opacity: 0; }
        }
        .cursor-blink {
          animation: blink 0.8s infinite;
        }
      `}</style>

      {/* FUNDO ANIMADO SUAVE */}
      <div className="absolute inset-0 z-0 pointer-events-none">
          <div 
            className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] rounded-full bg-red-900/30 blur-[150px] mix-blend-screen"
            style={{ animation: 'aurora-1 20s infinite ease-in-out alternate' }}
          />
          <div 
             className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] rounded-full bg-red-800/20 blur-[180px] mix-blend-screen"
             style={{ animation: 'aurora-2 15s infinite ease-in-out alternate-reverse' }}
          />
           <div 
             className="absolute top-[30%] right-[30%] w-[40%] h-[40%] rounded-full bg-red-700/15 blur-[120px] mix-blend-screen"
             style={{ animation: 'aurora-3 25s infinite ease-in-out alternate' }}
          />
      </div>

      {/* Container Principal */}
      <div className="flex max-w-5xl w-full min-h-[400px] bg-[#121212]/80 backdrop-blur-xl border border-[#2a2a2a] rounded-3xl shadow-2xl overflow-hidden z-10 relative">
        
        {/* Lado Esquerdo - Branding com Typewriter */}
        <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-b from-red-700 to-red-900 p-12 flex-col justify-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
             <div className="absolute top-0 left-0 w-full h-full transform scale-150 bg-[radial-gradient(circle,white_1px,transparent_1px)] [background-size:24px_24px]" />
          </div>

          <div className="relative z-10">
            {/* NOVO ÍCONE: CPU (Chip) com efeito de energia interna */}
            <div className="relative w-fit mb-8 group">
                 {/* Glow interno na caixa */}
                <div className="absolute inset-0 bg-red-500/20 blur-md rounded-2xl transition-all duration-500 group-hover:bg-red-500/30"></div>
                 {/* Caixa de vidro */}
                <div className="relative bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/10 shadow-[inset_0_0_20px_rgba(220,38,38,0.2)]">
                  <Cpu size={32} className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
                </div>
            </div>
            
            {/* TÍTULO COM NOVO DESTAQUE EM GRADIENTE */}
            <h1 className="text-5xl font-bold tracking-tight leading-tight drop-shadow-sm">
              <span className="font-black text-white">MicroSaaS</span> de<br />
              Produtividade com{' '}
              {/* Efeito de gradiente no texto "IA." */}
              <span className="font-black bg-gradient-to-r from-red-100 to-red-100 bg-clip-text text-transparent">
                IA.
              </span>
            </h1>
            
            {/* EFEITO DE DIGITAÇÃO AQUI */}
             <div className="mt-8 h-20"> 
                <p className="text-red-100 text-lg font-light leading-relaxed opacity-90">
                  {text}
                  <span className="cursor-blink border-r-2 border-white ml-1"></span>
                </p>
             </div>
          </div>
        </div>

        {/* Lado Direito - Formulário */}
        <div className="w-full lg:w-7/12 p-8 md:p-16 flex flex-col justify-center bg-[#121212]">
          <div className="max-w-md mx-auto w-full">
            
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                {isLogin ? 'Bem-vindo de volta' : 'Comece agora'}
              </h2>
              <p className="text-gray-500 text-sm">
                {isLogin ? 'Acesse seu painel de controle inteligente.' : 'Crie sua conta e potencialize seus resultados.'}
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3 bg-red-500/10 border-l-2 border-red-500 rounded-r text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5 ml-1">Nome Completo</label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-white transition-colors duration-200" size={18} />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Seu nome"
                      required={!isLogin}
                      className="w-full pl-10 pr-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none focus:border-red-500 focus:bg-[#202020] transition-all duration-200"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 ml-1">E-mail</label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-white transition-colors duration-200" size={18} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="nome@exemplo.com"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none focus:border-red-500 focus:bg-[#202020] transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5 ml-1">
                  <label className="block text-xs font-medium text-gray-400">Senha</label>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-white transition-colors duration-200" size={18} />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none focus:border-red-500 focus:bg-[#202020] transition-all duration-200"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 px-4 py-3 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-red-900/20 active:scale-[0.99]"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {isLogin ? 'Entrar' : 'Cadastrar'}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* SEÇÃO DO PORTFÓLIO */}
            <div className="mt-4">
              <a 
                href="https://meuportfolioweb.netlify.app/#home" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full px-4 py-3 border border-[#333] hover:border-red-500/50 hover:bg-[#1a1a1a] text-gray-400 hover:text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2 group"
              >
                <Globe size={16} className="group-hover:text-red-500 transition-colors" />
                Conheça o Desenvolvedor
              </a>
            </div>

            <div className="mt-8 pt-6 border-t border-[#222] text-center">
              <p className="text-gray-500 text-sm">
                {isLogin ? 'Ainda não tem uma conta?' : 'Já possui uma conta?'}
                <button
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                    setFormData({ name: '', email: '', password: '' });
                  }}
                  className="ml-1.5 text-white hover:text-red-500 font-medium transition-colors"
                >
                  {isLogin ? 'Cadastre-se' : 'Faça login'}
                </button>
              </p>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;