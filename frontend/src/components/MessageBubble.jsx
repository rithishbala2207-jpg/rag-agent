import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronUp, Bot, User } from 'lucide-react';

const MessageBubble = ({ message }) => {
  const isBot = message.sender === 'bot';
  const [expandedSource, setExpandedSource] = useState(null);

  // Custom parser to translate markdown symbols to HTML safely
  const renderMarkdown = (text) => {
    if (!text) return '';

    // Simple HTML escape for basic security
    let escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Fenced Code blocks
    escaped = escaped.replace(
      /```([\s\S]*?)```/g,
      '<pre class="bg-slate-950/80 p-3 rounded-lg my-2 font-mono text-xs overflow-x-auto border border-slate-800 text-indigo-300">$1</pre>'
    );

    // Inline code
    escaped = escaped.replace(
      /`([^`]+)`/g,
      '<code class="bg-indigo-950/50 text-indigo-300 px-1 py-0.5 rounded font-mono text-xs border border-indigo-900/40">$1</code>'
    );

    // Bold text
    escaped = escaped.replace(
      /\*\*([^*]+)\*\*/g,
      '<strong class="text-indigo-300 font-semibold">$1</strong>'
    );

    // Lines to array for Paragraph / List generation
    const lines = escaped.split('\n');
    let html = [];
    let inList = false;

    for (let line of lines) {
      const trimmed = line.trim();

      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        if (!inList) {
          html.push('<ul class="list-disc pl-5 my-2 space-y-1.5 text-slate-300">');
          inList = true;
        }
        html.push(`<li class="text-sm">${trimmed.substring(2)}</li>`);
      } else {
        if (inList) {
          html.push('</ul>');
          inList = false;
        }

        if (trimmed) {
          // Regular paragraph
          html.push(`<p class="mb-2 text-sm leading-relaxed text-slate-300">${line}</p>`);
        } else {
          // Double break
          html.push('<div class="h-2"></div>');
        }
      }
    }

    if (inList) {
      html.push('</ul>');
    }

    return html.join('');
  };

  const toggleSource = (index) => {
    if (expandedSource === index) {
      setExpandedSource(null);
    } else {
      setExpandedSource(index);
    }
  };

  return (
    <div
      className={`flex w-full gap-3 md:gap-4 my-4 animate-fade-in-up`}
    >
      {/* Icon Avatar */}
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
          isBot
            ? 'bg-indigo-950/60 border-indigo-500/30 text-indigo-400'
            : 'bg-slate-800/80 border-slate-700 text-slate-300'
        }`}
      >
        {isBot ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
      </div>

      {/* Message Content Area */}
      <div className="flex-1 max-w-[calc(100%-3rem)] space-y-2">
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-semibold text-slate-400">
            {isBot ? 'Rithish AI Assistant' : 'You'}
          </span>
          <span className="text-[10px] text-slate-500">
            {message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
          </span>
        </div>

        {/* Text bubble */}
        <div
          className={`px-4 py-3 rounded-2xl border text-slate-200 ${
            isBot
              ? 'bg-dark-card rounded-tl-none border-dark-border shadow-md'
              : 'bg-indigo-650/20 rounded-tr-none border-indigo-500/20 shadow-indigo-950/10 shadow-lg'
          }`}
        >
          <div
            className="prose-custom"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(message.text) }}
          />
        </div>

        {/* Sources block (Only for assistant messages with source meta) */}
        {isBot && message.sources && message.sources.length > 0 && (
          <div className="pt-1.5 space-y-1.5">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
              Retrieved Sources
            </span>
            <div className="flex flex-wrap gap-2">
              {message.sources.map((src, idx) => (
                <div key={idx} className="w-full max-w-md">
                  <button
                    onClick={() => toggleSource(idx)}
                    className="flex items-center justify-between w-full px-3 py-1.5 bg-indigo-950/20 hover:bg-indigo-950/40 border border-indigo-900/30 hover:border-indigo-500/30 rounded-lg text-[11px] text-indigo-300 transition-all duration-200 text-left"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <FileText className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                      <span className="truncate max-w-[180px]">{src.source}</span>
                      <span className="text-slate-500">Page {src.page}</span>
                    </span>
                    {expandedSource === idx ? (
                      <ChevronUp className="w-3 h-3 text-indigo-400" />
                    ) : (
                      <ChevronDown className="w-3 h-3 text-indigo-400" />
                    )}
                  </button>

                  {/* Expanded Source Text Snippet */}
                  {expandedSource === idx && (
                    <div className="mt-1 p-2.5 bg-slate-950/50 border border-slate-900 rounded-lg text-[10px] leading-relaxed text-slate-400 max-h-36 overflow-y-auto animate-fade-in-up">
                      <p className="italic mb-1 text-slate-500 font-semibold">Matched Segment:</p>
                      "{src.snippet}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
