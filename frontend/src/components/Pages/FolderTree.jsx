import React, { useState } from 'react';
import { Folder, ChevronRight, ChevronDown, FileText, Trash2, FolderOpen } from 'lucide-react';

const FolderTree = ({ folders, pages, selectedFolder, onSelectFolder, onSelectPage, onDeleteFolder, onDeletePage }) => {
  const [expandedFolders, setExpandedFolders] = useState([]);

  const toggleFolder = (folderId) => {
    setExpandedFolders(prev => prev.includes(folderId) ? prev.filter(id => id !== folderId) : [...prev, folderId]);
  };

  const handleDeleteFolder = (e, folder) => {
    e.stopPropagation();
    if (window.confirm(`Deletar a pasta "${folder.name}" e todo seu conteúdo?`)) {
      onDeleteFolder(folder._id);
    }
  };

  const handleDeletePage = (e, page) => {
    e.stopPropagation();
    if (window.confirm(`Deletar a página "${page.title}"?`)) {
      onDeletePage(page._id);
    }
  };

  if (folders.length === 0) {
    return (
       <div className="flex flex-col items-center justify-center py-10 text-center opacity-40">
          <Folder size={32} className="mb-2 text-gray-500" />
          <p className="text-xs text-gray-400">Nenhuma pasta criada.</p>
       </div>
    );
  }

  return (
    <div className="space-y-1">
      {folders.map(folder => {
        const isExpanded = expandedFolders.includes(folder._id);
        const isSelected = selectedFolder === folder._id;
        const folderPages = pages.filter(p => p.folderId?._id === folder._id || p.folderId === folder._id);

        return (
          <div key={folder._id} className="select-none">
            {/* Folder Item */}
            <div
              className={`group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all duration-200 border border-transparent ${
                isSelected
                  ? 'bg-red-500/10 text-red-500 border-red-500/20'
                  : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
              }`}
              onClick={() => {
                onSelectFolder(folder._id);
                if (!isExpanded) toggleFolder(folder._id);
              }}
            >
              <button
                onClick={(e) => { e.stopPropagation(); toggleFolder(folder._id); }}
                className="p-0.5 hover:bg-white/10 rounded text-gray-500 hover:text-white transition-colors"
              >
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              
              <div className="relative">
                 {isExpanded ? <FolderOpen size={16} /> : <Folder size={16} />}
              </div>
              
              <span className="flex-1 text-sm font-medium truncate">{folder.name}</span>
              
              {folderPages.length > 0 && (
                 <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded-md text-gray-500">
                    {folderPages.length}
                 </span>
              )}

              <button
                onClick={(e) => handleDeleteFolder(e, folder)}
                className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-all"
              >
                <Trash2 size={13} />
              </button>
            </div>

            {/* Pages List (Children) */}
            {isExpanded && (
              <div className="ml-[18px] border-l border-white/10 pl-2 mt-1 space-y-0.5">
                {folderPages.length > 0 ? (
                  folderPages.map(page => (
                    <div
                      key={page._id}
                      onClick={() => onSelectPage(page)}
                      className="group flex items-center gap-2 px-3 py-2 rounded-md text-sm cursor-pointer transition-all hover:bg-white/5 text-gray-400 hover:text-gray-200"
                    >
                      <FileText size={14} className="flex-shrink-0" />
                      <span className="flex-1 truncate">{page.title}</span>
                      
                      <button
                        onClick={(e) => handleDeletePage(e, page)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-gray-600 hover:text-red-400 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-xs text-gray-600 italic">
                    Pasta vazia
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FolderTree;