import React, { useRef, useState } from 'react';
import { UploadCloud, Trash2, Database, Cpu, Sparkles, CheckCircle2, AlertCircle, FileText, Loader, X } from 'lucide-react';

const Sidebar = ({ 
  documents, 
  onUploadSuccess, 
  onClearDatabase, 
  isUploading, 
  backendStatus,
  isClearing,
  isSidebarOpen,
  onCloseSidebar
}) => {
  const fileInputRef = useRef(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const processFile = async (file) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      setUploadError("Only PDF files are supported.");
      return;
    }
    setUploadError(null);
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      await onUploadSuccess(formData);
    } catch (err) {
      setUploadError(err.message || "Failed to upload file.");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <aside className={`w-80 glass-panel border-r border-dark-border flex flex-col h-full overflow-hidden shrink-0 fixed inset-y-0 left-0 z-50 md:static md:translate-x-0 transform transition-transform duration-300 ease-in-out ${
      isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      {/* Title Header */}
      <div className="p-5 border-b border-dark-border flex items-center justify-between bg-slate-950/20">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
            <Cpu className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-md font-bold tracking-tight text-white flex items-center gap-1">
              Rithish AI <Sparkles className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400/20" />
            </h1>
            <p className="text-[10px] text-slate-400">Personal RAG Assistant</p>
          </div>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={onCloseSidebar}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/40 md:hidden transition-colors"
          title="Close Sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Connection & Vector Store Status Panel */}
      <div className="p-4 mx-4 mt-4 bg-slate-900/30 rounded-xl border border-dark-border space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-slate-500" /> API Server:
          </span>
          <span className={`flex items-center gap-1 font-semibold ${backendStatus.connected ? 'text-emerald-400' : 'text-rose-400'}`}>
            {backendStatus.connected ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 fill-emerald-950/30" /> Online
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 fill-rose-950/30" /> Offline
              </>
            )}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-slate-500" /> Vector Database:
          </span>
          <span className={`font-semibold ${backendStatus.dbReady ? 'text-indigo-400' : 'text-amber-500'}`}>
            {backendStatus.dbReady ? 'Active (Ready)' : 'Empty'}
          </span>
        </div>
      </div>

      {/* Main Action Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        
        {/* PDF Upload Widget */}
        <div className="space-y-2">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Knowledge Ingestion
          </h2>
          
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileInput}
            className={`border border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[140px] relative ${
              isDragActive 
                ? 'border-indigo-400 bg-indigo-500/5 shadow-indigo-950/20 shadow-md' 
                : 'border-slate-800 hover:border-slate-700 bg-slate-950/20 hover:bg-slate-900/10'
            } ${isUploading ? 'pointer-events-none opacity-60' : ''}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            
            {isUploading ? (
              <div className="space-y-2.5">
                <Loader className="w-7 h-7 text-indigo-400 animate-spin mx-auto" />
                <div className="text-xs text-indigo-300 font-medium">Extracting & indexing document...</div>
              </div>
            ) : (
              <>
                <UploadCloud className="w-8 h-8 text-indigo-400 mb-2.5 stroke-[1.5]" />
                <span className="text-xs font-semibold text-slate-200">
                  Upload Rithish's Profile PDF
                </span>
                <span className="text-[10px] text-slate-400 mt-1 max-w-[200px]">
                  Drag and drop, or click to browse files
                </span>
              </>
            )}
          </div>
          
          {uploadError && (
            <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1.5 px-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {uploadError}
            </p>
          )}
        </div>

        {/* Indexed Documents list */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Indexed Documents ({documents.length})
            </h2>
          </div>
          
          <div className="space-y-2">
            {documents.length === 0 ? (
              <div className="text-xs text-slate-500 italic p-3 border border-slate-900 rounded-xl bg-slate-950/5">
                No custom documents uploaded yet. Upload a resume to initialize local RAG.
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {documents.map((doc, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-2 p-2 bg-slate-950/20 border border-slate-900 rounded-lg text-xs text-slate-300"
                  >
                    <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="truncate flex-1">{doc}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reset & Footnotes Footer */}
      <div className="p-4 border-t border-dark-border bg-slate-950/20 space-y-3">
        {documents.length > 0 && (
          <button
            onClick={onClearDatabase}
            disabled={isClearing}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-50 disabled:pointer-events-none active:bg-rose-500/30 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 rounded-xl text-xs font-semibold transition-all duration-200"
          >
            {isClearing ? (
              <Loader className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            Reset Vector Index
          </button>
        )}
        <div className="text-[10px] text-slate-500 text-center">
          Ollama: Llama3 & nomic-embed-text
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
