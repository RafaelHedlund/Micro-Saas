const express = require('express');
const router = express.Router();
const plannerController = require('../controllers/plannerController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/stats', plannerController.getPlannerStats);

router.route('/')
  .get(plannerController.getPlannerTasks)
  .post(plannerController.createPlannerTask);

router.route('/:id')
  .put(plannerController.updatePlannerTask)
  .delete(plannerController.deletePlannerTask);

module.exports = router;