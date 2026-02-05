const aiServiceCore = require('./aiServiceCore'); // ← Importa o serviço que chama OpenAI
const Task = require('../models/Task');
const Expense = require('../models/Expense');
const Page = require('../models/Page');

/**
 * Detecta e processa comandos inteligentes da IA
 */
class AICommandProcessor {
  constructor(userId) {
    this.userId = userId;
  }

  /**
   * Analisa a mensagem e detecta intenções - MELHORADO
   */
  async detectIntent(message) {
    const lowerMessage = message.toLowerCase().trim();
    
    // 🆕 DETECTAR VISUALIZAÇÃO DE DADOS/GRÁFICOS - PRIORIDADE ALTA
    if (this.isDataVisualizationIntent(lowerMessage)) {
      return { type: 'visualization', confidence: 'high' };
    }
    
    // Detecção de gastos
    if (this.isExpenseIntent(lowerMessage)) {
      return { type: 'expense', confidence: 'high' };
    }
    
    // Detecção de tarefas
    if (this.isTaskIntent(lowerMessage)) {
      return { type: 'task', confidence: 'high' };
    }
    
    // Detecção de eventos
    if (this.isEventIntent(lowerMessage)) {
      return { type: 'event', confidence: 'high' };
    }
    
    // Detecção de páginas
    if (this.isPageIntent(lowerMessage)) {
      return { type: 'page', confidence: 'high' };
    }
    
    return { type: 'conversation', confidence: 'low' };
  }

  /**
   * 🆕 DETECTA INTENÇÃO DE VER GRÁFICOS/DADOS
   */
  isDataVisualizationIntent(message) {
    const vizKeywords = [
      // Gráficos
      'grafico', 'gráfico', 'graficos', 'gráficos', 'chart', 'charts',
      // Dashboard
      'dashboard', 'painel', 'resumo', 'visão geral',
      // Análise
      'analise', 'análise', 'analisar', 'estatistica', 'estatística',
      // Visualização
      'mostre', 'mostra', 'exibe', 'exibir', 'visualizar', 'ver',
      // Pergunta sobre gastos
      'quanto gastei', 'quanto gasto', 'total de gastos', 'total gasto',
      'onde gastei', 'em que gastei', 'gastos do mes', 'gastos do mês',
      // Categorias
      'gastos por categoria', 'categorias de gastos', 'distribuição',
      // Relatórios
      'relatorio', 'relatório', 'report', 'balanço'
    ];
    
    return vizKeywords.some(keyword => message.includes(keyword));
  }

  /**
   * Detecta intenção de registrar gasto
   */
  isExpenseIntent(message) {
    const expenseKeywords = [
      'gastei', 'gasto', 'paguei', 'comprei', 'despesa', 
      'custo', 'valor', 'preço', 'dinheiro', 'reais', 'r$',
      'saiu', 'foi', 'custou', 'registrar gasto', 'adicionar gasto'
    ];
    
    return expenseKeywords.some(keyword => message.includes(keyword));
  }

  /**
   * Detecta intenção de criar tarefa
   */
  isTaskIntent(message) {
    const taskKeywords = [
      'tarefa', 'fazer', 'preciso', 'tenho que', 'devo',
      'lembrar', 'pendente', 'afazer', 'to-do', 'task',
      'criar tarefa', 'adicionar tarefa'
    ];
    
    return taskKeywords.some(keyword => message.includes(keyword));
  }

  /**
   * Detecta intenção de criar evento
   */
  isEventIntent(message) {
    const eventKeywords = [
      'reunião', 'compromisso', 'evento', 'agendamento',
      'encontro', 'horário', 'marcar', 'agendar'
    ];
    
    return eventKeywords.some(keyword => message.includes(keyword));
  }

  /**
   * Detecta intenção de criar página
   */
  isPageIntent(message) {
    const pageKeywords = [
      'escrever', 'página', 'documento', 'texto',
      'nota', 'anotação', 'rascunho'
    ];
    
    return pageKeywords.some(keyword => message.includes(keyword));
  }

  /**
   * Extrai valor numérico da mensagem
   */
  extractAmount(message) {
    const patterns = [
      /r\$\s*(\d+(?:[.,]\d+)?)/i,
      /(\d+(?:[.,]\d+)?)\s*reais/i,
      /(\d+(?:[.,]\d+)?)\s*real/i,
      /(\d+(?:[.,]\d+)?)/
    ];
    
    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match) {
        return parseFloat(match[1].replace(',', '.'));
      }
    }
    
    return null;
  }

  /**
   * Extrai categoria de gasto
   */
  extractCategory(message) {
    const categories = {
      food: [
        'comida', 'almoço', 'jantar', 'café', 'restaurante', 'lanche', 'mercado',
        'pizza', 'hamburguer', 'hambúrguer', 'sanduiche', 'sanduíche', 'sushi',
        'churrasco', 'padaria', 'açougue', 'açaí', 'sorvete', 'doce', 'bolo',
        'supermercado', 'feira', 'hortifruti', 'verdura', 'fruta', 'carne',
        'peixe', 'frango', 'massa', 'macarrão', 'arroz', 'feijão',
        'delivery', 'ifood', 'rappi', 'uber eats', 'comendo', 'comer'
      ],
      transport: [
        'uber', 'taxi', 'ônibus', 'onibus', 'metro', 'metrô', 'trem',
        'gasolina', 'transporte', 'combustível', 'combustivel', 'etanol',
        'estacionamento', 'pedágio', 'pedagio', '99', 'cabify',
        'corrida', 'viagem', 'passagem', 'bilhete', 'carona',
        'app de transporte', 'transporte publico', 'transporte público'
      ],
      entertainment: [
        'cinema', 'show', 'jogo', 'diversão', 'entretenimento', 'lazer',
        'teatro', 'parque', 'festa', 'balada', 'bar', 'cerveja',
        'ingresso', 'netflix', 'spotify', 'streaming', 'games',
        'playstation', 'xbox', 'nintendo', 'steam', 'diversao'
      ],
      health: [
        'farmácia', 'farmacia', 'médico', 'medico', 'saúde', 'saude',
        'remédio', 'remedio', 'consulta', 'exame', 'hospital', 'clínica', 'clinica',
        'dentista', 'oftalmologista', 'dermatologista', 'fisioterapia',
        'medicamento', 'vitamina', 'suplemento', 'academia', 'ginastica', 'ginástica'
      ],
      education: [
        'curso', 'livro', 'educação', 'educacao', 'aula', 'faculdade',
        'universidade', 'escola', 'material escolar', 'apostila',
        'udemy', 'coursera', 'alura', 'rocketseat', 'treinamento'
      ],
      shopping: [
        'roupa', 'compra', 'loja', 'shopping', 'vestuário', 'vestuario',
        'sapato', 'tênis', 'tenis', 'camisa', 'calça', 'calca',
        'blusa', 'vestido', 'saia', 'shorts', 'jaqueta',
        'amazon', 'mercado livre', 'shopee', 'aliexpress', 'magazine luiza',
        'presente', 'gift', 'comprei'
      ],
      bills: [
        'conta', 'luz', 'água', 'agua', 'internet', 'aluguel',
        'condomínio', 'condominio', 'telefone', 'celular', 'fatura',
        'boleto', 'pagamento', 'mensalidade', 'assinatura',
        'energia', 'energia elétrica', 'energia eletrica', 'gás', 'gas'
      ],
    };
    
    const lowerMessage = message.toLowerCase();
    
    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => lowerMessage.includes(keyword))) {
        return category;
      }
    }
    
    return 'other';
  }

  /**
   * 🆕 PROCESSAR PEDIDO DE VISUALIZAÇÃO
   */
  async processVisualizationCommand(contextData) {
    try {
      // Verificar se há dados para mostrar
      if (!contextData.expenses || contextData.expenses.count === 0) {
        return {
          success: true,
          response: `📊 Você ainda não tem gastos registrados este mês.

💡 Para começar, experimente dizer:
• "Gastei 50 reais no almoço"
• "Paguei 100 reais de uber"
• "Comprei 200 reais de comida"

Assim que você registrar alguns gastos, poderei mostrar seus gráficos e análises! 😊`,
          showCharts: false
        };
      }

      // Preparar resposta com resumo dos dados
      const totalGasto = contextData.expenses.total;
      const qtdGastos = contextData.expenses.count;
      
      // Top 3 categorias
      const top3Categorias = contextData.expenses.byCategory
        .slice(0, 3)
        .map(cat => {
          const labels = {
            food: '🍔 Alimentação',
            transport: '🚗 Transporte',
            entertainment: '🎬 Entretenimento',
            health: '💊 Saúde',
            education: '📚 Educação',
            shopping: '🛍️ Compras',
            bills: '📄 Contas',
            other: '📦 Outros'
          };
          return `• ${labels[cat._id] || cat._id}: R$ ${cat.total.toFixed(2)}`;
        })
        .join('\n');

      return {
        success: true,
        response: `📊 **Resumo dos seus Gastos (30 dias)**

💰 **Total Gasto:** R$ ${totalGasto.toFixed(2)}
📝 **Quantidade:** ${qtdGastos} gastos registrados

🏆 **Top 3 Categorias:**
${top3Categorias}

📈 Confira os gráficos abaixo para visualizar melhor sua distribuição de gastos!`,
        showCharts: true
      };

    } catch (error) {
      console.error('❌ Erro ao processar visualização:', error);
      return {
        success: false,
        response: 'Desculpe, tive um problema ao buscar seus dados. 😕 Tente novamente.',
        showCharts: false
      };
    }
  }

  /**
   * Processa comando de gasto
   */
  async processExpenseCommand(message, context) {
    const amount = this.extractAmount(message);
    const category = this.extractCategory(message);
    
    if (!amount) {
      return {
        needsMoreInfo: true,
        question: '💰 Quanto você gastou? (digite apenas o valor, exemplo: 50 ou 50.00)',
        nextStep: 'expense_amount',
        context: { category, originalMessage: message }
      };
    }
    
    if (category === 'other') {
      const categoryOptions = {
        food: '🍔 Alimentação',
        transport: '🚗 Transporte',
        entertainment: '🎬 Entretenimento',
        health: '💊 Saúde',
        education: '📚 Educação',
        shopping: '🛍️ Compras',
        bills: '📄 Contas',
        other: '📦 Outros'
      };
      
      return {
        needsMoreInfo: true,
        question: `💰 Entendi que você gastou R$ ${amount.toFixed(2)}. Em qual categoria foi esse gasto?

Digite uma das opções abaixo:
${Object.entries(categoryOptions).map(([key, label]) => `• ${label}: digite "${key}"`).join('\n')}

Ou simplesmente diga algo como "comida", "transporte", "saúde", etc.`,
        nextStep: 'expense_category',
        context: { amount, originalMessage: message }
      };
    }
    
    let description = message
      .replace(/gastei|paguei|comprei|saiu|foi|custou/gi, '')
      .replace(/r\$\s*\d+(?:[.,]\d+)?/gi, '')
      .replace(/reais?/gi, '')
      .replace(/com|em|no|na|de|para/gi, '')
      .trim();
    
    if (!description || description.length < 3) {
      description = `Gasto de R$ ${amount.toFixed(2)}`;
    }
    
    const expense = await Expense.create({
      userId: this.userId,
      description,
      amount,
      category,
      date: new Date()
    });
    
    const categoryLabels = {
      food: '🍔 Alimentação',
      transport: '🚗 Transporte',
      entertainment: '🎬 Entretenimento',
      health: '💊 Saúde',
      education: '📚 Educação',
      shopping: '🛍️ Compras',
      bills: '📄 Contas',
      other: '📦 Outros'
    };
    
    return {
      success: true,
      data: expense,
      response: `✅ Gasto registrado com sucesso!

📊 Detalhes:
• Valor: R$ ${amount.toFixed(2)}
• Categoria: ${categoryLabels[category]}
• Descrição: ${description}
• Data: ${new Date().toLocaleDateString('pt-BR')}

Posso ajudar com mais alguma coisa? 😊`
    };
  }

  /**
   * Processa comando de tarefa
   */
  async processTaskCommand(message, context) {
    let title = message
      .replace(/criar tarefa|nova tarefa|tarefa|preciso|tenho que|devo/gi, '')
      .trim();
    
    if (!title || title.length < 3) {
      return {
        needsMoreInfo: true,
        question: '📝 Qual é o título da tarefa que você quer criar?',
        nextStep: 'task_title'
      };
    }
    
    let priority = 'medium';
    if (/(urgente|importante|prioridade alta)/i.test(message)) {
      priority = 'high';
    } else if (/(baixa prioridade|não urgente)/i.test(message)) {
      priority = 'low';
    }
    
    const task = await Task.create({
      userId: this.userId,
      title,
      description: '',
      priority,
      status: 'todo'
    });
    
    const priorityLabels = {
      low: '🟢 Baixa',
      medium: '🟡 Média',
      high: '🔴 Alta'
    };
    
    return {
      success: true,
      data: task,
      response: `✅ Tarefa criada com sucesso!

📋 Detalhes:
• Título: ${title}
• Prioridade: ${priorityLabels[priority]}
• Status: 📌 A Fazer

Quer adicionar mais detalhes ou criar outra tarefa? 😊`
    };
  }

  /**
   * Continua um fluxo de conversa
   */
  async continueFlow(message, flowContext) {
    const { nextStep, context } = flowContext;
    
    switch (nextStep) {
      case 'expense_amount': {
        const amount = this.extractAmount(message);
        if (!amount) {
          return {
            needsMoreInfo: true,
            question: '⚠️ Por favor, digite um valor válido.\n\nExemplos: 50, 50.00, 50,50, R$ 50',
            nextStep: 'expense_amount',
            context
          };
        }
        
        return this.processExpenseCommand(`Gastei ${amount} ${context.originalMessage}`, null);
      }
      
      case 'expense_category': {
        let category = message.toLowerCase().trim();
        
        const detectedCategory = this.extractCategory(message);
        if (detectedCategory !== 'other') {
          category = detectedCategory;
        }
        
        const validCategories = ['food', 'transport', 'entertainment', 'health', 'education', 'shopping', 'bills', 'other'];
        
        if (!validCategories.includes(category)) {
          return {
            needsMoreInfo: true,
            question: `⚠️ Não entendi a categoria.\n\nVocê pode digitar uma das opções abaixo ou usar palavras como "comida", "transporte", etc:\n\n• food (Alimentação)\n• transport (Transporte)\n• entertainment (Entretenimento)\n• health (Saúde)\n• education (Educação)\n• shopping (Compras)\n• bills (Contas)\n• other (Outros)`,
            nextStep: 'expense_category',
            context
          };
        }
        
        const categoryLabels = {
          food: '🍔 Alimentação',
          transport: '🚗 Transporte',
          entertainment: '🎬 Entretenimento',
          health: '💊 Saúde',
          education: '📚 Educação',
          shopping: '🛍️ Compras',
          bills: '📄 Contas',
          other: '📦 Outros'
        };
        
        const expense = await Expense.create({
          userId: this.userId,
          description: context.originalMessage || `Gasto de R$ ${context.amount}`,
          amount: context.amount,
          category,
          date: new Date()
        });
        
        return {
          success: true,
          data: expense,
          response: `✅ Gasto de R$ ${context.amount.toFixed(2)} registrado!\n\n📊 Categoria: ${categoryLabels[category]}\n\nPosso ajudar com mais alguma coisa? 😊`
        };
      }
      
      case 'task_title': {
        return this.processTaskCommand(`Criar tarefa ${message}`, null);
      }
      
      default:
        return {
          success: false,
          response: 'Desculpe, perdi o contexto. Pode repetir o que você queria fazer? 😅'
        };
    }
  }
}

/**
 * 🔥 PROCESSA MENSAGEM DO USUÁRIO - AGORA USA IA DE VERDADE!
 */
exports.processAICommand = async (message, contextData, userId, flowContext = null) => {
  try {
    const processor = new AICommandProcessor(userId);
    
    // Se há um fluxo em andamento, continuar
    if (flowContext) {
      return await processor.continueFlow(message, flowContext);
    }
    
    // Detectar intenção
    const intent = await processor.detectIntent(message);
    
    console.log('🎯 Intenção detectada:', intent.type);
    
    // Processar baseado na intenção
    switch (intent.type) {
      case 'visualization':
        // PROCESSAR VISUALIZAÇÃO DE DADOS
        return await processor.processVisualizationCommand(contextData);
      
      case 'expense':
        return await processor.processExpenseCommand(message, contextData);
      
      case 'task':
        return await processor.processTaskCommand(message, contextData);
      
      case 'conversation':
      default:
        // 🤖 AQUI CHAMA A IA DE VERDADE!
        console.log('🤖 Usando IA REAL (OpenAI)...');
        
        // Preparar contexto rico para a IA
        const contextForAI = `
Contexto do usuário:
- Gastos este mês: R$ ${contextData.expenses?.total?.toFixed(2) || '0.00'}
- Quantidade de gastos: ${contextData.expenses?.count || 0}
- Tarefas totais: ${contextData.tasks?.total || 0}
- Tarefas concluídas: ${contextData.tasks?.completed || 0}
- Páginas criadas: ${contextData.pages?.total || 0}

${contextData.expenses?.recent?.length > 0 ? 
`Últimos gastos:
${contextData.expenses.recent.map(e => `- R$ ${e.amount.toFixed(2)} em ${e.category} (${e.description})`).join('\n')}` 
: 'Nenhum gasto registrado ainda.'}
        `;
        
        // 🔥 CHAMAR O SERVIÇO DE IA REAL
        const aiResult = await aiServiceCore.processAICommand(message, contextForAI);
        
        if (!aiResult.success) {
          throw new Error(aiResult.message || 'Erro ao processar com IA');
        }
        
        console.log('✅ Resposta da IA recebida com sucesso!');
        
        return {
          success: true,
          response: aiResult.response,
          showCharts: false
        };
    }
  } catch (error) {
    console.error('❌ Erro ao processar comando IA:', error);
    return {
      success: false,
      response: `Desculpe, tive um problema ao processar sua mensagem. 😕 

${error.message.includes('API') ? '🔑 Verifique se sua chave OpenAI está configurada corretamente no arquivo .env' : 'Pode tentar novamente?'}`,
      showCharts: false
    };
  }
};

/**
 * Analisa produtividade do usuário COM IA REAL
 */
exports.analyzeProductivity = async (userData) => {
  try {
    console.log('📊 Analisando produtividade com IA...');
    return await aiServiceCore.analyzeProductivity(userData);
  } catch (error) {
    console.error('❌ Erro ao analisar produtividade:', error);
    throw error;
  }
};