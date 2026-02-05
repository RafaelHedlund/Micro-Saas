const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/chat', aiController.chat);
router.get('/analyze', aiController.analyzeProductivity);
router.get('/dashboard', aiController.getDashboard);

module.exports = router;