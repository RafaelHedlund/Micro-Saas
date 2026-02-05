import React, { useRef, useEffect } from 'react';
import { 
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  List, ListOrdered, Type, Quote, Code
} from 'lucide-react';

const PageEditor = ({ content, onChange }) => {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && content !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = content || '';
    }
  }, [content]);

  const handleInput = (e) => onChange(e.currentTarget.innerHTML);

  const applyFormat = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const ToolbarBtn = ({ onClick, icon: Icon, title }) => (
    <button
      type="button"
      onClick={onClick}
      className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition-colors"
      title={title}
    >
      <Icon size={16} />
    </button>
  );

  return (
    <div className="flex flex-col h-full relative">
      {/* Floating Toolbar - Estilo Notion */}
      <div className="sticky top-0 z-30 mb-6 mx-auto">
         <div className="flex items-center gap-1 bg-[#1a1a1a]/90 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2 shadow-2xl shadow-black/50">
            {/* Headers */}
            <div className="flex items-center gap-1 border-r border-white/10 pr-2 mr-1">
               <select
                 onChange={(e) => applyFormat('formatBlock', e.target.value)}
                 className="bg-transparent text-xs font-medium text-gray-300 focus:outline-none cursor-pointer hover:text-white"
                 defaultValue="div"
               >
                 <option value="div" className="bg-[#1a1a1a]">Normal</option>
                 <option value="h1" className="bg-[#1a1a1a]">Título 1</option>
                 <option value="h2" className="bg-[#1a1a1a]">Título 2</option>
                 <option value="h3" className="bg-[#1a1a1a]">Título 3</option>
               </select>
            </div>

            {/* Basic Format */}
            <ToolbarBtn onClick={() => applyFormat('bold')} icon={Bold} title="Negrito" />
            <ToolbarBtn onClick={() => applyFormat('italic')} icon={Italic} title="Itálico" />
            <ToolbarBtn onClick={() => applyFormat('underline')} icon={Underline} title="Sublinhado" />
            
            <div className="w-px h-4 bg-white/10 mx-1" />

            {/* Lists */}
            <ToolbarBtn onClick={() => applyFormat('insertUnorderedList')} icon={List} title="Lista" />
            <ToolbarBtn onClick={() => applyFormat('insertOrderedList')} icon={ListOrdered} title="Numérica" />
            
            <div className="w-px h-4 bg-white/10 mx-1" />

            {/* Alignment */}
            <ToolbarBtn onClick={() => applyFormat('justifyLeft')} icon={AlignLeft} title="Esquerda" />
            <ToolbarBtn onClick={() => applyFormat('justifyCenter')} icon={AlignCenter} title="Centro" />
            <ToolbarBtn onClick={() => applyFormat('justifyRight')} icon={AlignRight} title="Direita" />

             <div className="w-px h-4 bg-white/10 mx-1" />
             
             {/* Extras */}
             <ToolbarBtn onClick={() => applyFormat('formatBlock', 'blockquote')} icon={Quote} title="Citação" />
         </div>
      </div>

      {/* Editor Content Area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="
            flex-1 focus:outline-none text-gray-200 
            prose prose-invert prose-headings:text-white prose-a:text-red-400 prose-blockquote:border-l-red-500
            max-w-none
        "
        style={{ 
          minHeight: '60vh',
          fontSize: '16px',
          lineHeight: '1.75',
          whiteSpace: 'pre-wrap' // Preserva quebras de linha
        }}
        placeholder="Comece a escrever..."
      />
      
      <style>{`
        /* Placeholder fake via CSS */
        [contenteditable]:empty:before {
          content: attr(placeholder);
          color: #555;
          pointer-events: none;
          display: block; /* For Firefox */
        }
      `}</style>
    </div>
  );
};

export default PageEditor;