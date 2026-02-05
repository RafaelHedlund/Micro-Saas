const Task = require('../models/Task');

exports.getTasks = async (req, res) => {
  try {
    const { status, priority, folderId } = req.query;
    
    const filter = { userId: req.user._id };
    
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (folderId) filter.folderId = folderId;
    
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    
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

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findOne({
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
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.createTask = async (req, res) => {
  try {
    const taskData = {
      ...req.body,
      userId: req.user._id
    };
    
    // CORREÇÃO: Se criar task com status 'done', já marcar completedAt
    if (taskData.status === 'done') {
      taskData.completed = true;
      taskData.completedAt = new Date();
    }
    
    const task = await Task.create(taskData);
    
    console.log('✅ Task criada:', {
      id: task._id,
      status: task.status,
      completed: task.completed,
      completedAt: task.completedAt
    });
    
    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('❌ Erro ao criar task:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarefa não encontrada.'
      });
    }
    
    //  CORREÇÃO: Atualizar completedAt baseado no STATUS, não só no campo completed
    const updateData = { ...req.body };
    
    // Se mudou para 'done' e ainda não estava completo
    if (updateData.status === 'done' && task.status !== 'done') {
      updateData.completed = true;
      updateData.completedAt = new Date();
      console.log('✅ Tarefa marcada como concluída:', task._id);
    }
    
    // Se mudou de 'done' para outro status
    if (task.status === 'done' && updateData.status !== 'done') {
      updateData.completed = false;
      updateData.completedAt = null;
      console.log('✅ Tarefa desmarcada como concluída:', task._id);
    }
    
    // Se está usando o campo 'completed' diretamente (do dashboard)
    if (updateData.hasOwnProperty('completed')) {
      if (updateData.completed === true && !task.completed) {
        updateData.completedAt = new Date();
        updateData.status = 'done';
        console.log('✅ Tarefa marcada como concluída via checkbox:', task._id);
      } else if (updateData.completed === false && task.completed) {
        updateData.completedAt = null;
        updateData.status = 'todo';
        console.log('✅ Tarefa desmarcada via checkbox:', task._id);
      }
    }
    
    task = await Task.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('❌ Erro ao atualizar task:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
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