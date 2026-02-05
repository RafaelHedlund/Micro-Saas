const PlannerTask = require('../models/PlannerTask');

function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

exports.getPlannerTasks = async (req, res) => {
  try {
    const now = new Date();
    const weekNumber = getWeekNumber(now);
    const year = now.getFullYear();
    
    const tasks = await PlannerTask.find({
      userId: req.user._id,
      weekNumber,
      year
    }).sort({ dayOfWeek: 1 });
    
    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.createPlannerTask = async (req, res) => {
  try {
    const now = new Date();
    const weekNumber = getWeekNumber(now);
    const year = now.getFullYear();
    
    const taskData = {
      ...req.body,
      userId: req.user._id,
      weekNumber,
      year
    };
    
    const task = await PlannerTask.create(taskData);
    
    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.updatePlannerTask = async (req, res) => {
  try {
    let task = await PlannerTask.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarefa não encontrada.'
      });
    }
    
    if (req.body.completed === true && !task.completed) {
      req.body.completedAt = Date.now();
    }
    
    task = await PlannerTask.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.deletePlannerTask = async (req, res) => {
  try {
    const task = await PlannerTask.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarefa não encontrada.'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Tarefa deletada com sucesso.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getPlannerStats = async (req, res) => {
  try {
    const now = new Date();
    const weekNumber = getWeekNumber(now);
    const year = now.getFullYear();
    
    const [totalTasks, completedTasks, focusHours] = await Promise.all([
      PlannerTask.countDocuments({
        userId: req.user._id,
        weekNumber,
        year
      }),
      PlannerTask.countDocuments({
        userId: req.user._id,
        weekNumber,
        year,
        completed: true
      }),
      require('../models/Task').aggregate([
        { $match: { userId: req.user._id } },
        { $group: { _id: null, total: { $sum: '$timeSpent' } } }
      ])
    ]);
    
    const completionRate = totalTasks > 0 
      ? Math.round((completedTasks / totalTasks) * 100) 
      : 0;
    
    res.status(200).json({
      success: true,
      data: {
        totalTasks,
        completedTasks,
        focusHours: Math.round((focusHours[0]?.total || 0) / 60),
        completionRate
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};