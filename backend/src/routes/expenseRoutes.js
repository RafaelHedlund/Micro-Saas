const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');

// Proteger todas as rotas
router.use(protect);

// ========================================
// ROTAS DE GASTOS
// ========================================

/**
 * GET /api/expenses
 * Lista todos os gastos do usuário
 */
router.get('/', expenseController.getExpenses);

/**
 * POST /api/expenses
 * Cria um novo gasto
 */
router.post('/', expenseController.createExpense);

/**
 * GET /api/expenses/stats
 * Retorna estatísticas de gastos
 */
router.get('/stats', expenseController.getExpenseStats);

/**
 * GET /api/expenses/analytics
 * Retorna dados completos para gráficos e analytics
 * NOVO ENDPOINT - DADOS REAIS
 */
router.get('/analytics', expenseController.getAnalytics);

/**
 * GET /api/expenses/:id
 * Busca um gasto específico
 */
router.get('/:id', expenseController.getExpense);

/**
 * PUT /api/expenses/:id
 * Atualiza um gasto
 */
router.put('/:id', expenseController.updateExpense);

/**
 * DELETE /api/expenses/:id
 * Deleta um gasto
 */
router.delete('/:id', expenseController.deleteExpense);

module.exports = router;