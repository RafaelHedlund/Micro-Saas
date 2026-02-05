// backend/src/controllers/aiController.js
const { processAICommand, analyzeProductivity } = require('../services/aiCommandProcessor');
const Expense = require('../models/Expense');
const Task = require('../models/Task');
const Page = require('../models/Page');

/**
 * CHAT COM IA 
 */
exports.chat = async (req, res) => {
  try {
    const { message, flowContext } = req.body;
    const userId = req.user._id;

    if (!message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Mensagem não pode estar vazia'
      });
    }

    console.log('💬 Mensagem recebida:', message);
    console.log('👤 User ID:', userId);

    // ========================================
    // BUSCAR CONTEXTO REAL DO USUÁRIO
    // ========================================
    const contextData = await this.getUserRealContext(userId);

    // ========================================
    // PROCESSAR COMANDO COM IA 
    // ========================================
    const result = await processAICommand(message, contextData, userId, flowContext);

    // ========================================
    // RETORNAR RESPOSTA
    // ========================================
    if (result.needsMoreInfo) {
      return res.json({
        success: true,
        data: {
          response: result.question,
          needsMoreInfo: true,
          flowContext: {
            nextStep: result.nextStep,
            context: result.context
          }
        }
      });
    }

    return res.json({
      success: true,
      data: {
        response: result.response,
        needsMoreInfo: false,
        createdData: result.data || null,
        showCharts: result.showCharts || false
      }
    });

  } catch (error) {
    console.error('❌ Erro no chat:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao processar mensagem: ' + error.message
    });
  }
};

/**
 *  BUSCA CONTEXTO REAL DO USUÁRIO DO BANCO DE DADOS
 */
exports.getUserRealContext = async (userId) => {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyExpenses = await Expense.find({
      userId,
      date: { $gte: startOfMonth }
    }).sort({ date: -1 });

    const totalMonthly = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    const expensesByCategory = await Expense.aggregate([
      { 
        $match: { 
          userId,
          date: { $gte: startOfMonth }
        } 
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    const recentExpenses = await Expense.find({ userId })
      .sort({ date: -1 })
      .limit(5);

    const tasks = await Task.find({ userId }).sort({ createdAt: -1 });
    const completedTasks = tasks.filter(t => t.status === 'done').length;

    const pages = await Page.find({ userId });

    return {
      expenses: {
        total: totalMonthly,
        count: monthlyExpenses.length,
        byCategory: expensesByCategory,
        recent: recentExpenses.map(e => ({
          amount: e.amount,
          category: e.category,
          description: e.description,
          date: e.date
        }))
      },
      tasks: {
        total: tasks.length,
        completed: completedTasks,
        pending: tasks.length - completedTasks
      },
      pages: {
        total: pages.length
      }
    };

  } catch (error) {
    console.error('❌ Erro ao buscar contexto:', error);
    return {
      expenses: { total: 0, count: 0, byCategory: [], recent: [] },
      tasks: { total: 0, completed: 0, pending: 0 },
      pages: { total: 0 }
    };
  }
};

/**
 *  ANÁLISE DE PRODUTIVIDADE COM IA 
 */
exports.analyzeProductivity = async (req, res) => {
  try {
    const userId = req.user._id;

    const contextData = await this.getUserRealContext(userId);

    const analysis = await analyzeProductivity(contextData);

    res.json({
      success: true,
      data: {
        analysis,
        stats: contextData
      }
    });

  } catch (error) {
    console.error('❌ Erro na análise:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao analisar produtividade'
    });
  }
};

/**
 *  DASHBOARD COM DADOS REAIS PARA GRÁFICOS
 */
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    const { period = 'month' } = req.query;

    const startDate = new Date();
    if (period === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(startDate.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(startDate.getFullYear() - 1);
    }

    const expenses = await Expense.find({
      userId,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    const expensesByDay = {};
    expenses.forEach(exp => {
      const day = exp.date.toISOString().split('T')[0];
      if (!expensesByDay[day]) {
        expensesByDay[day] = 0;
      }
      expensesByDay[day] += exp.amount;
    });

    const lineChartData = Object.entries(expensesByDay).map(([date, amount]) => ({
      date: new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      amount: parseFloat(amount.toFixed(2))
    }));

    const expensesByCategory = await Expense.aggregate([
      { 
        $match: { 
          userId,
          date: { $gte: startDate }
        } 
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' }
        }
      }
    ]);

    const categoryLabels = {
      food: 'Alimentação',
      transport: 'Transporte',
      entertainment: 'Entretenimento',
      health: 'Saúde',
      education: 'Educação',
      shopping: 'Compras',
      bills: 'Contas',
      other: 'Outros'
    };

    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    const pieChartData = expensesByCategory.map(cat => ({
      category: categoryLabels[cat._id] || cat._id,
      amount: parseFloat(cat.total.toFixed(2)),
      percentage: parseFloat(((cat.total / totalAmount) * 100).toFixed(1))
    }));

    res.json({
      success: true,
      data: {
        period,
        total: parseFloat(totalAmount.toFixed(2)),
        count: expenses.length,
        lineChart: lineChartData,
        pieChart: pieChartData,
        recentExpenses: expenses.slice(-5).reverse().map(e => ({
          id: e._id,
          description: e.description,
          amount: e.amount,
          category: categoryLabels[e.category] || e.category,
          date: e.date.toLocaleDateString('pt-BR')
        }))
      }
    });

  } catch (error) {
    console.error('❌ Erro ao buscar dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao carregar dashboard'
    });
  }
};