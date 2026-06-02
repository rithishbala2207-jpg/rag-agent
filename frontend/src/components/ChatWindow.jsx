import React, { useRef, useEffect, useState } from 'react';
import { Send, Mic, MicOff, MessageSquare, Menu } from 'lucide-react';
import MessageBubble from './MessageBubble';
import SuggestedQuestions from './SuggestedQuestions';
import TypingAnimation from './TypingAnimation';

const ChatWindow = ({ 
  messages, 
  onSendMessage, 
  isLoading, 
  onSuggestedQuestionClick,
  backendStatus,
  onToggleSidebar
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText);
    setInputText('');
  };

  // Web Speech API Integration
  const toggleSpeech = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser. Please try Chrome or Microsoft Edge.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputText(prev => prev + (prev ? " " : "") + transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech Recognition Error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gradient-blue relative overflow-hidden">
      
      {/* Header bar */}
      <header className="p-4 border-b border-dark-border bg-slate-950/20 backdrop-blur-md flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-2 -ml-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/40 md:hidden transition-colors"
            title="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-sm font-semibold text-white">Chat Assistant</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${backendStatus.connected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
              <span className="text-[10px] text-slate-400">
                {backendStatus.connected ? 'Server Connected' : 'Server Offline'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* Messages / Welcome Content */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center py-10">
            {/* Header intro */}
            <div className="text-center max-w-lg space-y-3 mb-8 animate-fade-in-up">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-900/30 mx-auto border border-indigo-400/20">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight pt-2">
                Talk to Rithish's AI Assistant
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                This chatbot answers questions about Rithish Bala (skills, projects, experiences) by indexing his resume and portfolio documents.
              </p>
            </div>
            
            {/* Suggested prompts list */}
            <SuggestedQuestions onQuestionClick={onSuggestedQuestionClick} />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-1">
            {messages.map((msg, index) => (
              <MessageBubble key={index} message={msg} />
            ))}
            
            {/* Thinking Loader */}
            {isLoading && (
              <div className="flex w-full gap-3 md:gap-4 my-4 animate-fade-in-up">
                <div className="w-9 h-9 rounded-xl bg-indigo-950/60 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                  <div className="w-5 h-5 bg-indigo-500/20 rounded-full animate-ping absolute"></div>
                  <LoaderIcon className="w-5 h-5 animate-spin" />
                </div>
                <div className="flex-1 space-y-2">
                  <span className="text-xs font-semibold text-slate-400">Rithish AI Assistant</span>
                  <TypingAnimation />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input container bar */}
      <div className="p-4 border-t border-dark-border bg-slate-950/40 backdrop-blur-md">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-2">
          
          {/* Glass text field */}
          <div className="relative flex-1 flex items-center">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask me anything about Rithish Bala..."
              disabled={isLoading}
              className="w-full pl-4 pr-12 py-3 rounded-xl glass-input text-sm text-white placeholder-slate-500"
            />
            
            {/* Voice input Dictator Button */}
            <button
              type="button"
              onClick={toggleSpeech}
              disabled={isLoading}
              className={`absolute right-3 p-2 rounded-lg transition-all duration-300 ${
                isListening 
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse' 
                  : 'text-slate-400 hover:text-indigo-400 hover:bg-slate-800/40'
              }`}
              title={isListening ? "Listening... Click to stop" : "Start Voice Input"}
            >
              {isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Send Trigger */}
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="p-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-650 disabled:pointer-events-none text-white rounded-xl shadow-lg shadow-indigo-950/20 hover:shadow-indigo-500/10 border border-indigo-500/20 transition-all duration-200"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
};

// Internal minimal Loader icon
const LoaderIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

export default ChatWindow;
