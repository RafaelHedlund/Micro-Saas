const Page = require('../models/Page');

/**
 * Função auxiliar para contar palavras (remove HTML tags)
 */
const countWords = (htmlContent) => {
  if (!htmlContent) return 0;
  
  // Remover tags HTML
  const textOnly = htmlContent.replace(/<[^>]*>/g, ' ');
  
  // Remover espaços extras e contar palavras
  const words = textOnly
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0);
  
  return words.length;
};

exports.getPages = async (req, res) => {
  try {
    const { folderId } = req.query;
    
    const filter = { userId: req.user._id };
    if (folderId) filter.folderId = folderId;
    
    const pages = await Page.find(filter)
      .populate('folderId', 'name')
      .sort({ updatedAt: -1 });
    
    res.status(200).json({
      success: true,
      count: pages.length,
      data: pages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getPage = async (req, res) => {
  try {
    const page = await Page.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate('folderId', 'name');
    
    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Página não encontrada.'
      });
    }
    
    res.status(200).json({
      success: true,
      data: page
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.createPage = async (req, res) => {
  try {
    const pageData = {
      ...req.body,
      userId: req.user._id
    };
    
    // ✅ CORREÇÃO: Calcular wordCount ao criar
    if (pageData.content) {
      pageData.wordCount = countWords(pageData.content);
    }
    
    const page = await Page.create(pageData);
    
    console.log('✅ Página criada:', {
      id: page._id,
      title: page.title,
      wordCount: page.wordCount,
      createdAt: page.createdAt
    });
    
    res.status(201).json({
      success: true,
      data: page
    });
  } catch (error) {
    console.error('❌ Erro ao criar página:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.updatePage = async (req, res) => {
  try {
    const updateData = { ...req.body };
    
    // ✅ CORREÇÃO: Atualizar wordCount ao editar
    if (updateData.content !== undefined) {
      updateData.wordCount = countWords(updateData.content);
      console.log('✅ WordCount atualizado:', updateData.wordCount);
    }
    
    const page = await Page.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Página não encontrada.'
      });
    }
    
    res.status(200).json({
      success: true,
      data: page
    });
  } catch (error) {
    console.error('❌ Erro ao atualizar página:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.deletePage = async (req, res) => {
  try {
    const page = await Page.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Página não encontrada.'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Página deletada com sucesso.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getFolders = async (req, res) => {
  try {
    const Folder = require('../models/Folder');
    const folders = await Folder.find({ userId: req.user._id }).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: folders.length,
      data: folders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.createFolder = async (req, res) => {
  try {
    const Folder = require('../models/Folder');
    const folderData = {
      ...req.body,
      userId: req.user._id
    };
    
    const folder = await Folder.create(folderData);
    
    res.status(201).json({
      success: true,
      data: folder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.deleteFolder = async (req, res) => {
  try {
    const Folder = require('../models/Folder');
    const folder = await Folder.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Pasta não encontrada.'
      });
    }
    
    // Deletar todas as páginas da pasta
    await Page.deleteMany({ folderId: req.params.id });
    
    res.status(200).json({
      success: true,
      message: 'Pasta deletada com sucesso.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};