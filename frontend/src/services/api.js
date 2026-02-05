import axios from 'axios';

// ========================================
// CONFIGURAÇÃO DA URL DA API
// ========================================
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

console.log('========================================');
console.log('🔗 API URL configurada:', API_URL);
console.log('========================================');

// ========================================
// CRIAR INSTÂNCIA DO AXIOS
// ========================================
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 segundos de timeout
});

// ========================================
// INTERCEPTOR DE REQUEST
// Adiciona o token automaticamente
// ========================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log da requisição
    console.log(`📤 Request: ${config.method.toUpperCase()} ${config.url}`);
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// ========================================
// INTERCEPTOR DE RESPONSE
// Trata erros e refresh token
// ========================================
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Response: ${response.config.url} - Status ${response.status}`);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // ========================================
    // ERRO DE CONEXÃO (Backend não respondendo)
    // ========================================
    if (!error.response) {
      console.error('========================================');
      console.error('❌ ERRO DE CONEXÃO');
      console.error('========================================');
      console.error('Backend não está respondendo!');
      console.error('URL tentada:', API_URL);
      console.error('');
      console.error('Verifique:');
      console.error('1. Backend está rodando? (npm run dev)');
      console.error('2. Porta correta? (5000)');
      console.error('3. CORS configurado?');
      console.error('========================================');
      
      return Promise.reject(
        new Error('Não foi possível conectar ao servidor. Verifique se o backend está rodando.')
      );
    }

    // ========================================
    // LOG DE ERRO
    // ========================================
    console.error('❌ Response Error:', {
      status: error.response.status,
      url: error.config.url,
      data: error.response.data
    });

    // ========================================
    // ERRO 401 - Tentar refresh token
    // ========================================
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');

        if (!refreshToken) {
          throw new Error('Refresh token não encontrado');
        }

        console.log('🔄 Tentando renovar token...');

        const response = await axios.post(
          `${API_URL}/auth/refresh`,
          { refreshToken },
          { timeout: 10000 }
        );

        const { accessToken } = response.data.data;
        localStorage.setItem('accessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        
        console.log('✅ Token renovado com sucesso');
        return api(originalRequest);
        
      } catch (refreshError) {
        console.error('❌ Erro ao renovar token:', refreshError.message);
        
        // Limpar storage e redirecionar
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;