
import React, { useRef, useEffect, useState } from 'react';
import {
  Send,
  Mic,
  MicOff,
  MessageSquare,
  Menu,
  Sparkles,
  FileText
} from 'lucide-react';

import MessageBubble from './MessageBubble';
import TypingAnimation from './TypingAnimation';

const suggestedPrompts = [
  {
    title: 'Summarize documents',
    description: 'Get a summary of the uploaded PDFs.',
    question: 'Summarize the uploaded documents and explain their main topics.',
    icon: FileText
  },
  {
    title: 'Find key information',
    description: 'Discover important details and facts.',
    question: 'What are the most important points in the uploaded documents?',
    icon: Sparkles
  },
  {
    title: 'Explain a topic',
    description: 'Understand complex information easily.',
    question: 'Explain the main concepts in my documents in simple terms.',
    icon: MessageSquare
  },
  {
    title: 'Ask document questions',
    description: 'Find specific answers from your PDFs.',
    question: 'What information is available in my uploaded documents?',
    icon: MessageSquare
  }
];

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
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!inputText.trim() || isLoading) return;

    onSendMessage(inputText.trim());
    setInputText('');
  };

  // Voice input
  const toggleSpeech = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        'Speech recognition is not supported. Please try Chrome or Edge.'
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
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

      setInputText(prev =>
        prev + (prev ? ' ' : '') + transcript
      );
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col h-full
      bg-[#080d19] relative overflow-hidden">

      {/* Header */}
      <header className="h-[65px] shrink-0 px-4 md:px-6
        border-b border-[#26344a] bg-[#0d1524]
        flex items-center justify-between z-10">

        <div className="flex items-center gap-3">

          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-slate-400
              hover:text-white hover:bg-[#26344a]
              md:hidden transition-colors"
            title="Open Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h2 className="text-base font-semibold
              text-white tracking-tight">
              Rithish AI
            </h2>

            <div className="flex items-center gap-2 mt-0.5">

              <span className={`w-2 h-2 rounded-full ${
                backendStatus.connected
                  ? 'bg-emerald-400'
                  : 'bg-rose-400'
              }`} />

              <span className="text-[11px] text-slate-400">
                {backendStatus.connected
                  ? 'RAG Server Connected'
                  : 'Server Offline'}
              </span>

            </div>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2
          text-xs text-indigo-300 bg-[#19263b]
          border border-[#34445f] rounded-full px-3 py-1.5">

          <Sparkles className="w-3.5 h-3.5" />
          Document Intelligence

        </div>

      </header>

      {/* Chat area */}
      <div className="flex-1 min-h-0 overflow-y-auto
        px-4 md:px-6">

        {messages.length === 0 ? (

          /* Welcome screen */
          <div className="min-h-full w-full max-w-3xl
            mx-auto flex flex-col justify-center
            py-10 md:py-14">

            <div className="text-center mb-9">

              <div className="w-14 h-14 mx-auto mb-5
                rounded-2xl bg-[#25365b]
                border border-[#435a91]
                flex items-center justify-center">

                <Sparkles className="w-7 h-7
                  text-indigo-300" />

              </div>

              <h1 className="text-2xl md:text-3xl
                font-bold text-white tracking-tight">

                What would you like to know?

              </h1>

              <p className="text-sm md:text-base
                text-slate-400 leading-relaxed
                mt-4 max-w-xl mx-auto">

                Ask questions about your uploaded documents.
                Rithish AI uses Retrieval-Augmented Generation
                (RAG) to retrieve relevant information from
                your knowledge base and generate context-aware answers.

              </p>

              {!backendStatus.dbReady && (
                <div className="mt-5 inline-flex items-center
                  gap-2 px-4 py-2.5 rounded-xl
                  bg-[#19263b] border border-[#34445f]
                  text-xs text-slate-300">

                  <FileText className="w-4 h-4
                    text-indigo-400" />

                  Upload a PDF from the sidebar to get started.

                </div>
              )}

            </div>

            {/* Suggested Questions */}
            <div className="w-full">

              <div className="flex items-center gap-2
                mb-4 text-slate-300">

                <Sparkles className="w-4 h-4
                  text-indigo-400" />

                <h3 className="text-sm font-semibold">
                  Try asking
                </h3>

              </div>

              <div className="grid grid-cols-1
                sm:grid-cols-2 gap-3">

                {suggestedPrompts.map((prompt, index) => {

                  const Icon = prompt.icon;

                  return (
                    <button
                      key={index}
                      onClick={() =>
                        onSuggestedQuestionClick(prompt.question)
                      }
                      disabled={isLoading || !backendStatus.connected}
                      className="text-left p-4 rounded-xl
                        bg-[#131e30]
                        border border-[#2c3b54]
                        hover:bg-[#1b2a42]
                        hover:border-indigo-400/60
                        transition-all duration-200
                        disabled:opacity-50
                        disabled:cursor-not-allowed
                        group"
                    >

                      <div className="flex items-center
                        justify-between mb-3">

                        <Icon className="w-5 h-5
                          text-indigo-400
                          group-hover:text-indigo-300" />

                        <span className="text-slate-500
                          text-xs">
                          →
                        </span>

                      </div>

                      <h4 className="text-sm font-semibold
                        text-slate-200 mb-1">

                        {prompt.title}

                      </h4>

                      <p className="text-xs text-slate-400
                        leading-relaxed">

                        {prompt.description}

                      </p>

                    </button>
                  );
                })}

              </div>

            </div>

            <p className="text-center text-[11px]
              text-slate-500 mt-8">

              Powered by RAG · Ask questions grounded in your documents

            </p>

          </div>

        ) : (

          /* Conversation */
          <div className="max-w-3xl mx-auto py-6
            space-y-2">

            {messages.map((msg, index) => (
              <MessageBubble
                key={index}
                message={msg}
              />
            ))}

            {/* Loading */}
            {isLoading && (
              <div className="flex w-full gap-3
                my-5 animate-fade-in-up">

                <div className="w-9 h-9 rounded-xl
                  bg-[#25365b] border border-[#435a91]
                  text-indigo-300 flex items-center
                  justify-center shrink-0">

                  <LoaderIcon className="w-5 h-5
                    animate-spin" />

                </div>

                <div className="flex-1 space-y-2">

                  <span className="text-xs font-semibold
                    text-slate-300">

                    Rithish AI · Retrieving information

                  </span>

                  <TypingAnimation />

                </div>

              </div>
            )}

            <div ref={messagesEndRef} />

          </div>

        )}

      </div>

      {/* Bottom input area */}
      <footer className="shrink-0 w-full
        bg-[#080d19] px-4 pt-3 pb-4
        md:pb-6">

        <form
          onSubmit={handleSubmit}
          className="max-w-3xl mx-auto"
        >

          <div className="flex items-center gap-2
            p-2 rounded-2xl
            bg-[#172337]
            border border-[#394a66]
            focus-within:border-indigo-400
            focus-within:ring-2
            focus-within:ring-indigo-500/10
            transition-all duration-200">

            {/* Text Input */}
            <input
              type="text"
              value={inputText}
              onChange={(e) =>
                setInputText(e.target.value)
              }
              placeholder="Ask anything about your documents..."
              disabled={isLoading}
              className="flex-1 min-w-0
                bg-transparent border-none
                outline-none ring-0
                text-sm text-white
                placeholder:text-slate-400
                px-3 py-3"
            />

            {/* Microphone */}
            <button
              type="button"
              onClick={toggleSpeech}
              disabled={isLoading}
              className={`p-2.5 rounded-xl
                transition-all ${
                  isListening
                    ? 'bg-rose-500/20 text-rose-400'
                    : 'text-slate-400 hover:text-white hover:bg-[#293b57]'
                }`}
              title={isListening
                ? 'Stop listening'
                : 'Voice input'}
            >

              {isListening ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}

            </button>

            {/* Send */}
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="p-2.5 rounded-xl
                bg-indigo-600 hover:bg-indigo-500
                active:bg-indigo-700
                disabled:opacity-40
                disabled:cursor-not-allowed
                text-white transition-all"
              title="Send message"
            >

              <Send className="w-5 h-5" />

            </button>

          </div>

          <p className="text-center text-[10px]
            text-slate-500 mt-3">

            AI responses are generated using information
            retrieved from your uploaded documents.

          </p>

        </form>

      </footer>

    </main>
  );
};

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
