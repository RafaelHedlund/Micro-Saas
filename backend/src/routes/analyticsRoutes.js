const express = require('express');
const router = express.Router();
const analyticsService = require('../services/analyticsService');
const { protect } = require('../middleware/authMiddleware');

// Proteger todas as rotas
router.use(protect);

/**
 * GET /api/analytics/monthly-expenses
 * Retorna gastos mensais dos últimos N meses
 */
router.get('/monthly-expenses', async (req, res) => {
  try {
    const monthsCount = parseInt(req.query.months) || 6;
    const data = await analyticsService.getMonthlyExpenses(req.user._id, monthsCount);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 *  GET /api/analytics/expenses-by-category
 * Retorna gastos agrupados por categoria
 */
router.get('/expenses-by-category', async (req, res) => {
  try {
    const data = await analyticsService.getExpensesByCategory(req.user._id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/analytics/weekly-expenses
 * Retorna gastos semanais
 */
router.get('/weekly-expenses', async (req, res) => {
  try {
    const weeksCount = parseInt(req.query.weeks) || 9;
    const data = await analyticsService.getWeeklyExpenses(req.user._id, weeksCount);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/analytics/dashboard-metrics
 * Retorna métricas para o dashboard
 */
router.get('/dashboard-metrics', async (req, res) => {
  try {
    const data = await analyticsService.getDashboardMetrics(req.user._id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 *  GET /api/analytics/weekly-productivity
 * Retorna dados de produtividade semanal
 */
router.get('/weekly-productivity', async (req, res) => {
  try {
    const data = await analyticsService.getWeeklyProductivity(req.user._id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/analytics/task-time
 * Retorna tempo gasto por tarefa
 */
router.get('/task-time', async (req, res) => {
  try {
    const data = await analyticsService.getTaskTimeData(req.user._id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 *  GET /api/analytics/top-categories
 * Retorna top categorias de gastos
 */
router.get('/top-categories', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const data = await analyticsService.getTopCategories(req.user._id, limit);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 *  GET /api/analytics/expense-distribution
 * Retorna distribuição de gastos para gráfico de pizza
 */
router.get('/expense-distribution', async (req, res) => {
  try {
    const data = await analyticsService.getExpenseDistribution(req.user._id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;