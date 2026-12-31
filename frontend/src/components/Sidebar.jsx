
import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  Trash2,
  Database,
  Cpu,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileText,
  Loader,
  X
} from 'lucide-react';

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

    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const processFile = async (file) => {
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setUploadError('Only PDF files are supported.');
      return;
    }

    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      await onUploadSuccess(formData);
    } catch (err) {
      setUploadError(err.message || 'Failed to upload file.');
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

    e.target.value = '';
  };

  const triggerFileInput = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  };

  return (
    <aside
      className={`w-80 bg-[#101827] border-r border-[#293750]
      flex flex-col h-full overflow-hidden shrink-0
      fixed inset-y-0 left-0 z-50
      md:static md:translate-x-0
      transform transition-transform duration-300 ease-in-out
      ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >

      {/* Header */}
      <div className="p-5 border-b border-[#293750]
        flex items-center justify-between bg-[#111c2e]">

        <div className="flex items-center gap-3">

          <div className="p-2 bg-[#26365b] rounded-xl
            border border-[#40558a]">
            <Cpu className="w-6 h-6 text-indigo-400" />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight
              text-white flex items-center gap-1">
              Rithish AI
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            </h1>

            <p className="text-[11px] text-slate-400">
              AI Knowledge Assistant
            </p>
          </div>
        </div>

        {/* Mobile Close */}
        <button
          onClick={onCloseSidebar}
          className="p-2 rounded-lg text-slate-400
          hover:text-white hover:bg-[#293750]
          md:hidden transition-colors"
          title="Close Sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Backend Status */}
      <div className="p-4 mx-4 mt-4 bg-[#19263b]
        rounded-xl border border-[#34445f] space-y-3">

        <div className="flex items-center justify-between text-xs">

          <span className="text-slate-300 font-medium
            flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            API Server
          </span>

          <span className={`flex items-center gap-1 font-semibold
            ${
              backendStatus.connected
                ? 'text-emerald-400'
                : 'text-rose-400'
            }`}>
            {backendStatus.connected ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Online
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5" />
                Offline
              </>
            )}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs">

          <span className="text-slate-300 font-medium
            flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-400" />
            Vector Database
          </span>

          <span className={`font-semibold
            ${
              backendStatus.dbReady
                ? 'text-emerald-400'
                : 'text-amber-400'
            }`}>
            {backendStatus.dbReady ? 'Active' : 'Empty'}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">

        {/* PDF Upload */}
        <div className="space-y-3">

          <h2 className="text-xs font-bold text-slate-300
            uppercase tracking-wider">
            Knowledge Ingestion
          </h2>

          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileInput}
            className={`border-2 border-dashed rounded-xl
              p-5 text-center cursor-pointer
              transition-all duration-300
              flex flex-col items-center justify-center
              min-h-[155px] relative
              ${
                isDragActive
                  ? 'border-indigo-400 bg-[#27375a]'
                  : 'border-[#435474] bg-[#19263b] hover:bg-[#22324c] hover:border-indigo-400'
              }
              ${
                isUploading
                  ? 'pointer-events-none opacity-70'
                  : ''
              }`}
          >

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            {isUploading ? (
              <div className="space-y-3">

                <Loader className="w-8 h-8 text-indigo-400
                  animate-spin mx-auto" />

                <div className="text-xs text-indigo-300
                  font-semibold">
                  Processing your document...
                </div>

                <p className="text-[10px] text-slate-400">
                  Extracting and indexing content
                </p>

              </div>
            ) : (
              <>
                <div className="p-3 rounded-xl
                  bg-[#293b62] mb-3">
                  <UploadCloud className="w-7 h-7
                    text-indigo-300 stroke-[1.7]" />
                </div>

                <span className="text-sm font-bold
                  text-white">
                  Upload PDF Documents
                </span>

                <span className="text-[11px] text-slate-300
                  mt-2 max-w-[210px]">
                  Drag and drop your PDF here, or click
                  to browse files
                </span>

                <span className="text-[10px] text-indigo-300
                  mt-3 font-medium">
                  PDF FILES ONLY
                </span>
              </>
            )}

          </div>

          {uploadError && (
            <p className="text-[11px] text-rose-400
              flex items-center gap-2 mt-2 px-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {uploadError}
            </p>
          )}

        </div>

        {/* Indexed Documents */}
        <div className="space-y-3">

          <div className="flex items-center justify-between">

            <h2 className="text-xs font-bold text-slate-300
              uppercase tracking-wider">
              Indexed Documents
            </h2>

            <span className="text-xs font-bold text-indigo-300
              bg-[#293b62] px-2.5 py-1 rounded-lg">
              {documents.length}
            </span>

          </div>

          <div className="space-y-2">

            {documents.length === 0 ? (

              <div className="text-xs text-slate-300
                p-4 border border-[#34445f]
                rounded-xl bg-[#19263b] text-center">

                <Database className="w-7 h-7
                  text-slate-400 mx-auto mb-2" />

                <p className="font-medium text-slate-200">
                  No documents indexed yet
                </p>

                <p className="text-[11px] text-slate-400 mt-2">
                  Upload a PDF to build your knowledge base.
                </p>

              </div>

            ) : (

              <div className="max-h-56 overflow-y-auto
                space-y-2 pr-1">

                {documents.map((doc, index) => (

                  <div
                    key={index}
                    className="flex items-center gap-3
                      p-3 bg-[#19263b]
                      border border-[#34445f]
                      hover:border-indigo-400
                      rounded-lg text-xs
                      text-slate-200 transition-colors"
                  >

                    <FileText className="w-4 h-4
                      text-indigo-400 shrink-0" />

                    <span className="truncate flex-1">
                      {doc}
                    </span>

                  </div>

                ))}

              </div>

            )}

          </div>
        </div>

      </div>

      {/* Footer */}
      <div className="p-4 border-t border-[#293750]
        bg-[#111c2e] space-y-3">

        {documents.length > 0 && (

          <button
            onClick={onClearDatabase}
            disabled={isClearing}
            className="w-full flex items-center
              justify-center gap-2 px-3 py-3
              bg-[#3b202b] hover:bg-[#542633]
              disabled:opacity-50
              disabled:pointer-events-none
              border border-[#783447]
              hover:border-rose-400
              text-rose-300 rounded-xl
              text-xs font-semibold transition-all"
          >

            {isClearing ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}

            {isClearing ? 'Resetting...' : 'Reset Vector Database'}

          </button>

        )}

        <div className="text-[10px] text-slate-400
          text-center">
          Powered by Ollama & RAG
        </div>

      </div>

    </aside>
  );
};

export default Sidebar;
