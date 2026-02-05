import React, { useState, useEffect, useRef } from 'react';
import { Plus, FolderPlus, Save, CheckCircle, Menu, X, ChevronRight, FileText, AlertCircle } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar'; 
import Header from '../components/Layout/Header';
import FolderTree from '../components/Pages/FolderTree';
import PageEditor from '../components/Pages/PageEditor';
import Modal from '../components/Common/Modal';
import api from '../services/api';

const PagesAndFolders = () => {
  const [folders, setFolders] = useState([]);
  const [pages, setPages] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [selectedPage, setSelectedPage] = useState(null);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showPageModal, setShowPageModal] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [pageTitle, setPageTitle] = useState('');
  const [pageContent, setPageContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(''); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const saveTimeoutRef = useRef(null);

  // --- LÓGICA (Mantida idêntica) ---
  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try { await Promise.all([loadFolders(), loadPages()]); } 
    catch (error) { console.error('Error loading data:', error); } 
    finally { setLoading(false); }
  };

  const loadFolders = async () => {
    try {
      const response = await api.get('/pages/folders');
      setFolders(response.data.data);
    } catch (error) { console.error('Error loading folders:', error); }
  };

  const loadPages = async () => {
    try {
      const response = await api.get('/pages');
      setPages(response.data.data);
    } catch (error) { console.error('Error loading pages:', error); }
  };

  const handleCreateFolder = async () => {
    if (!folderName.trim()) return alert('Please enter a folder name');
    try {
      const response = await api.post('/pages/folders', { name: folderName.trim() });
      setFolders([...folders, response.data.data]);
      setFolderName('');
      setShowFolderModal(false);
    } catch (error) { alert('Error creating folder'); }
  };

  const handleCreatePage = async () => {
    if (!selectedFolder) return alert('Please select a folder first');
    if (!pageTitle.trim()) return alert('Please enter a page title');

    try {
      const response = await api.post('/pages', {
        title: pageTitle.trim(),
        content: '',
        folderId: selectedFolder
      });
      const newPage = response.data.data;
      setPages([...pages, newPage]);
      setSelectedPage(newPage);
      setPageContent('');
      setPageTitle('');
      setShowPageModal(false);
      setIsSidebarOpen(false);
    } catch (error) { alert('Error creating page'); }
  };

  const handleUpdatePage = async (contentToSave) => {
    if (!selectedPage) return;
    try {
      setSaving(true);
      setSaveStatus('saving');
      const response = await api.put(`/pages/${selectedPage._id}`, { content: contentToSave });
      setPages(pages.map(p => p._id === selectedPage._id ? response.data.data : p));
      setSelectedPage(response.data.data);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 2000);
    } catch (error) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 2000);
    } finally { setSaving(false); }
  };

  const handleDeleteFolder = async (folderId) => {
    try {
      await api.delete(`/pages/folders/${folderId}`);
      setFolders(folders.filter(f => f._id !== folderId));
      setPages(pages.filter(p => p.folderId?._id !== folderId && p.folderId !== folderId));
      if (selectedFolder === folderId) { setSelectedFolder(null); setSelectedPage(null); }
    } catch (error) { alert('Error deleting folder'); }
  };

  const handleDeletePage = async (pageId) => {
    try {
      await api.delete(`/pages/${pageId}`);
      setPages(pages.filter(p => p._id !== pageId));
      if (selectedPage && selectedPage._id === pageId) { setSelectedPage(null); setPageContent(''); }
    } catch (error) { alert('Error deleting page'); }
  };

  const handleSelectPage = (page) => {
    setSelectedPage(page);
    setPageContent(page.content || '');
    setIsSidebarOpen(false);
  };

  const handleContentChange = (newContent) => {
    setPageContent(newContent);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      if (selectedPage && newContent !== selectedPage.content) {
        handleUpdatePage(newContent);
      }
    }, 2000);
  };

  useEffect(() => {
    return () => { if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current); };
  }, []);

  // --- RENDERIZAÇÃO ---
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
         <div className="w-10 h-10 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden font-sans text-gray-100 selection:bg-red-500/30">
      <Sidebar /> {/* Sidebar Global (Navegação do App) */}
      
      <div className="flex-1 ml-0 lg:ml-20 flex flex-col overflow-hidden relative">
        {/* Background Glow */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
           <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-red-900/5 blur-[120px] rounded-full mix-blend-screen" />
        </div>

        {/* Top Bar (Header) */}
        <div className="z-20 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6 py-4 sticky top-0">
          <div className="flex items-center gap-3 overflow-hidden">
             {/* Mobile Menu Toggle */}
             <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2 hover:bg-white/5 rounded-lg text-gray-400">
               <Menu size={20} />
             </button>

             <div className="flex flex-col">
                <h1 className="text-xl font-bold text-white truncate flex items-center gap-2">
                   {selectedPage ? (
                     <>
                        <FileText size={18} className="text-red-500" />
                        {selectedPage.title}
                     </>
                   ) : 'Base de Conhecimento'}
                </h1>
                <p className="text-xs text-gray-500">
                   {selectedPage ? `${selectedPage.wordCount || 0} palavras • Editado recentemente` : 'Organize suas ideias e documentos.'}
                </p>
             </div>
          </div>

          {/* Status de Salvamento */}
          <div className="flex items-center gap-3">
             {saveStatus === 'saving' && (
                <span className="flex items-center gap-2 text-xs text-gray-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                   <Save size={12} className="animate-pulse text-red-500" /> Salvando...
                </span>
             )}
             {saveStatus === 'saved' && (
                <span className="flex items-center gap-2 text-xs text-green-400 bg-green-500/10 px-3 py-1.5 rounded-full border border-green-500/20">
                   <CheckCircle size={12} /> Salvo
                </span>
             )}
             {saveStatus === 'error' && (
                <span className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full border border-red-500/20">
                   <AlertCircle size={12} /> Erro ao salvar
                </span>
             )}
          </div>
        </div>
        
        <div className="flex-1 flex overflow-hidden relative z-10">
          {/* Mobile Overlay */}
          {isSidebarOpen && (
            <div className="lg:hidden fixed inset-0 bg-black/60 z-30 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
          )}

          {/* DOCUMENT SIDEBAR (Árvore de Pastas) */}
          <div className={`
            fixed lg:static inset-y-0 left-0 z-40
            w-72 bg-[#121212] border-r border-white/5 
            flex flex-col
            transition-transform duration-300 ease-in-out
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}>
            {/* Header da Sidebar Interna */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
               <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Estrutura</span>
               <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-1 text-gray-400"><X size={18}/></button>
            </div>

            {/* Lista de Pastas */}
            <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-gray-800">
               <FolderTree
                 folders={folders}
                 pages={pages}
                 selectedFolder={selectedFolder}
                 onSelectFolder={setSelectedFolder}
                 onSelectPage={handleSelectPage}
                 onDeleteFolder={handleDeleteFolder}
                 onDeletePage={handleDeletePage}
               />
            </div>

            {/* Ações da Sidebar */}
            <div className="p-4 border-t border-white/5 space-y-2 bg-[#121212]">
               <button 
                 onClick={() => setShowPageModal(true)}
                 className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-600 hover:bg-red-500 text-white text-sm font-bold rounded-lg shadow-lg shadow-red-900/20 transition-all"
               >
                 <Plus size={16} /> Nova Página
               </button>
               <button 
                 onClick={() => setShowFolderModal(true)}
                 className="w-full flex items-center justify-center gap-2 py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-medium rounded-lg transition-all border border-white/5"
               >
                 <FolderPlus size={16} /> Nova Pasta
               </button>
            </div>
          </div>

          {/* MAIN EDITOR AREA */}
          <div className="flex-1 overflow-y-auto bg-[#0a0a0a] relative scrollbar-thin scrollbar-thumb-gray-800">
            {selectedPage ? (
              <div className="max-w-4xl mx-auto py-8 px-6 sm:px-10 min-h-full flex flex-col">
                <PageEditor
                  content={pageContent}
                  onChange={handleContentChange}
                />
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6 animate-pulse">
                  <FileText size={40} className="text-gray-600" />
                </div>
                <h2 className="text-xl font-semibold text-white mb-2">Nenhuma página selecionada</h2>
                <p className="text-sm max-w-xs text-center text-gray-500">
                  Selecione um documento na barra lateral ou crie uma nova página para começar a escrever.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL: CRIAR PASTA */}
      <Modal isOpen={showFolderModal} onClose={() => setShowFolderModal(false)} title="Nova Pasta" size="sm">
        <div className="mt-4 space-y-4">
           <div className="space-y-2">
             <label className="text-xs uppercase font-bold text-gray-500">Nome da Pasta</label>
             <input 
               value={folderName} onChange={(e) => setFolderName(e.target.value)} 
               className="w-full bg-[#1a1a1a] border border-[#333] text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
               placeholder="Ex: Projetos 2024" autoFocus
             />
           </div>
           <div className="flex justify-end gap-2">
             <button onClick={() => setShowFolderModal(false)} className="px-4 py-2 text-gray-400 hover:text-white text-sm">Cancelar</button>
             <button onClick={handleCreateFolder} className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-bold">Criar</button>
           </div>
        </div>
      </Modal>

      {/* MODAL: CRIAR PÁGINA */}
      <Modal isOpen={showPageModal} onClose={() => setShowPageModal(false)} title="Nova Página" size="sm">
        <div className="mt-4 space-y-4">
           {!selectedFolder && (
             <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-500 text-xs flex items-center gap-2">
               <AlertCircle size={14} /> Selecione uma pasta antes de continuar.
             </div>
           )}
           <div className="space-y-2">
             <label className="text-xs uppercase font-bold text-gray-500">Título da Página</label>
             <input 
               value={pageTitle} onChange={(e) => setPageTitle(e.target.value)} 
               className="w-full bg-[#1a1a1a] border border-[#333] text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
               placeholder="Ex: Briefing de Marketing"
             />
           </div>
           <div className="flex justify-end gap-2">
             <button onClick={() => setShowPageModal(false)} className="px-4 py-2 text-gray-400 hover:text-white text-sm">Cancelar</button>
             <button onClick={handleCreatePage} disabled={!selectedFolder} className="px-6 py-2 bg-red-600 hover:bg-red-500 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg text-sm font-bold">Criar Página</button>
           </div>
        </div>
      </Modal>
    </div>
  );
};

export default PagesAndFolders;