const axios = require('axios');
const config = require('../config/env');

class AIService {
  constructor() {
    this.provider = config.ai.provider;
    console.log(`🤖 AI Provider configurado: ${this.provider}`);
  }

  // ============================================
  // método que o aiController chama
  
  async processAICommand(command, context = '') {
    try {
      console.log(`🤖 Processando comando: ${command.substring(0, 50)}...`);
      
      const response = await this.generateResponse(command, context);
      
      return {
        success: true,
        response
      };
    } catch (error) {
      console.error('❌ Erro ao processar comando IA:', error.message);
      return {
        success: false,
        message: error.message || 'Erro ao processar comando. Tente novamente.',
        response: 'Desculpe, não consegui processar sua mensagem. Verifique se a chave da API está configurada corretamente.'
      };
    }
  }

  // ============================================
  // MÉTODO PARA ANÁLISE DE PRODUTIVIDADE
  
  async analyzeProductivity(userData) {
    try {
      const context = `
        Dados do usuário:
        - Total de tarefas: ${userData.totalTasks}
        - Tarefas concluídas: ${userData.completedTasks}
        - Taxa de conclusão: ${((userData.completedTasks / userData.totalTasks) * 100).toFixed(1)}%
        - Gastos totais: R$ ${userData.totalExpenses}
        - Páginas criadas: ${userData.totalPages}
        - Palavras escritas: ${userData.totalWords}
        
        Forneça uma análise breve e objetiva da produtividade (máximo 3 parágrafos):
        1. Análise geral do desempenho
        2. Pontos positivos
        3. Sugestões de melhoria
      `;
      
      return await this.generateResponse('Analise minha produtividade', context);
    } catch (error) {
      console.error('❌ Erro ao analisar produtividade:', error.message);
      throw error;
    }
  }

  // ============================================
  // MÉTODO PARA GERAR RESPOSTA (INTERNO)
  
  async generateResponse(prompt, context = '') {
    try {
      console.log(`🤖 Gerando resposta com ${this.provider}...`);
      
      if (this.provider === 'openai') {
        return await this.openaiGenerate(prompt, context);
      } else if (this.provider === 'llama') {
        return await this.llamaGenerate(prompt, context);
      } else {
        throw new Error('Provedor de IA não configurado corretamente. Use "openai" ou "llama".');
      }
    } catch (error) {
      console.error('❌ Erro na geração de resposta IA:', error.message);
      
      // Se for erro de API key, retorna mensagem mais clara
      if (error.response?.status === 401) {
        throw new Error('API Key inválida. Verifique sua chave OpenAI no arquivo .env');
      }
      
      if (error.code === 'ECONNREFUSED') {
        throw new Error('Não foi possível conectar ao serviço de IA. Verifique sua conexão.');
      }
      
      throw error;
    }
  }

  // ============================================
  // OPENAI - GERAÇÃO DE RESPOSTA
  
  async openaiGenerate(prompt, context) {
    try {
      if (!config.ai.openai.apiKey) {
        throw new Error('OPENAI_API_KEY não configurada no arquivo .env. Adicione sua chave da OpenAI.');
      }

      if (config.ai.openai.apiKey === 'sk-sua-chave-aqui' || config.ai.openai.apiKey.length < 20) {
        throw new Error('Chave OpenAI inválida. Substitua "sk-sua-chave-aqui" pela sua chave real em backend/.env');
      }

      console.log('🔑 Usando OpenAI API...');
      
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4o-mini', // Modelo mais barato e rápido
          messages: [
            {
              role: 'system',
              content: 'Você é um assistente de produtividade inteligente e prestativo. Ajude o usuário com organização, criação de tarefas, análise de gastos e planejamento. Seja direto, objetivo e amigável nas respostas. Use emojis ocasionalmente para deixar a conversa mais leve, E se ele começar com um "Olá" ou "Oi", responda com um cumprimento semelhante no início da resposta.'
            },
            ...(context ? [{ role: 'system', content: context }] : []),
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 500
        },
        {
          headers: {
            'Authorization': `Bearer ${config.ai.openai.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000 // 30 segundos
        }
      );

      console.log('✅ Resposta recebida da OpenAI');
      return response.data.choices[0].message.content;
      
    } catch (error) {
      console.error('❌ Erro OpenAI:', error.response?.data || error.message);
      
      if (error.response?.status === 401) {
        throw new Error('API Key OpenAI inválida. Verifique sua chave em backend/.env');
      } else if (error.response?.status === 429) {
        throw new Error('Limite de requisições excedido. Tente novamente em alguns segundos.');
      } else if (error.response?.status === 402) {
        throw new Error('Sem créditos na conta OpenAI. Adicione créditos em https://platform.openai.com/account/billing');
      }
      
      throw new Error('Erro ao processar com OpenAI: ' + error.message);
    }
  }

  // ============================================
  // LLAMA - GERAÇÃO DE RESPOSTA (LOCAL)
  
  async llamaGenerate(prompt, context) {
    try {
      console.log('🦙 Usando LLaMA local...');
      
      const fullPrompt = context 
        ? `${context}\n\nUsuário: ${prompt}\nAssistente:` 
        : `Usuário: ${prompt}\nAssistente:`;

      const response = await axios.post(
        config.ai.llama.apiUrl, 
        {
          model: config.ai.llama.model,
          prompt: fullPrompt,
          stream: false
        },
        {
          timeout: 60000 // 60 segundos
        }
      );

      console.log('✅ Resposta recebida do LLaMA');
      return response.data.response;
      
    } catch (error) {
      console.error('❌ Erro LLaMA:', error.message);
      throw new Error('Erro ao conectar com LLaMA local. Certifique-se de que Ollama está rodando: ollama serve');
    }
  }
}

module.exports = new AIService();