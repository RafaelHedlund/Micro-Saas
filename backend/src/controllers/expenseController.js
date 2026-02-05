const Expense = require('../models/Expense');

exports.getExpenses = async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;
    
    const filter = { userId: req.user._id };
    
    if (category) filter.category = category;
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    
    const expenses = await Expense.find(filter).sort({ date: -1 });
    
    res.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Gasto não encontrado.'
      });
    }
    
    res.status(200).json({
      success: true,
      data: expense
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.createExpense = async (req, res) => {
  try {
    const expenseData = {
      ...req.body,
      userId: req.user._id
    };
    
    const expense = await Expense.create(expenseData);
    
    res.status(201).json({
      success: true,
      data: expense
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Gasto não encontrado.'
      });
    }
    
    res.status(200).json({
      success: true,
      data: expense
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Gasto não encontrado.'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Gasto deletado com sucesso.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * 📊 STATS - BUSCA ESTATÍSTICAS REAIS
 */
exports.getExpenseStats = async (req, res) => {
  try {
    // Buscar estatísticas por categoria
    const stats = await Expense.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);
    
    // Calcular total geral
    const totalExpenses = await Expense.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Calcular porcentagem de cada categoria
    const total = totalExpenses[0]?.total || 0;
    const statsWithPercentage = stats.map(stat => ({
      _id: stat._id,
      category: stat._id,
      total: stat.total,
      count: stat.count,
      percentage: total > 0 ? parseFloat(((stat.total / total) * 100).toFixed(1)) : 0
    }));
    
    res.status(200).json({
      success: true,
      data: {
        byCategory: statsWithPercentage,
        total: total
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 *  ANALYTICS - ENDPOINT PARA DADOS DE GRÁFICOS
 */
exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const { period = 'month' } = req.query;

    // Definir período
    const startDate = new Date();
    if (period === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(startDate.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(startDate.getFullYear() - 1);
    }

    // Buscar gastos do período
    const expenses = await Expense.find({
      userId,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    // 1. DISTRIBUIÇÃO POR CATEGORIA (para gráfico de pizza)
    const categoryStats = await Expense.aggregate([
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

    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    const categoryLabels = {
      food: 'Food & Dining',
      transport: 'Transportation',
      entertainment: 'Entertainment',
      health: 'Healthcare',
      education: 'Education',
      shopping: 'Shopping',
      bills: 'Bills',
      other: 'Others'
    };

    const categoryColors = {
      food: '#FF6B6B',
      transport: '#10B981',
      entertainment: '#A855F7',
      health: '#3B82F6',
      education: '#F59E0B',
      shopping: '#EC4899',
      bills: '#6366F1',
      other: '#6B7280'
    };

    const distribution = categoryStats.map(cat => ({
      name: categoryLabels[cat._id] || cat._id,
      value: parseFloat(((cat.total / totalAmount) * 100).toFixed(1)),
      color: categoryColors[cat._id] || '#6B7280',
      amount: parseFloat(cat.total.toFixed(2))
    }));

    // 2. TENDÊNCIA MENSAL (últimos 6 meses)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyExpenses = await Expense.find({
      userId,
      date: { $gte: sixMonthsAgo }
    });

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = {};
    
    // Inicializar últimos 6 meses
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = monthNames[date.getMonth()];
      monthlyData[monthKey] = 0;
    }

    // Somar gastos por mês
    monthlyExpenses.forEach(expense => {
      const expenseDate = new Date(expense.date);
      const monthKey = monthNames[expenseDate.getMonth()];
      if (monthlyData.hasOwnProperty(monthKey)) {
        monthlyData[monthKey] += expense.amount;
      }
    });

    const monthlyTrend = Object.entries(monthlyData).map(([month, amount]) => ({
      month,
      amount: parseFloat(amount.toFixed(2))
    }));

    // 3. TOP 5 CATEGORIAS
    const topCategories = categoryStats
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
      .map(cat => ({
        category: categoryLabels[cat._id] || cat._id,
        amount: parseFloat(cat.total.toFixed(2))
      }));

    // 4. GASTOS SEMANAIS (últimas 9 semanas)
    const nineWeeksAgo = new Date();
    nineWeeksAgo.setDate(nineWeeksAgo.getDate() - 63);

    const weeklyExpenses = await Expense.find({
      userId,
      date: { $gte: nineWeeksAgo }
    });

    const weeklyData = {};
    weeklyExpenses.forEach(expense => {
      const expenseDate = new Date(expense.date);
      const weekKey = `${expenseDate.toLocaleDateString('en-US', { weekday: 'short' })} ${expenseDate.getDate()}`;
      
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = 0;
      }
      weeklyData[weekKey] += expense.amount;
    });

    const weeklyComparison = Object.entries(weeklyData).map(([week, spending]) => ({
      week,
      spending: parseFloat(spending.toFixed(2)),
      focus: 0 // Placeholder
    }));

    res.json({
      success: true,
      data: {
        distribution,
        monthlyTrend,
        topCategories,
        weeklyComparison,
        total: parseFloat(totalAmount.toFixed(2)),
        count: expenses.length
      }
    });

  } catch (error) {
    console.error('❌ Erro ao buscar analytics:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};