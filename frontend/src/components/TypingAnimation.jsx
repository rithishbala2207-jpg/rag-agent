import React from 'react';

const TypingAnimation = () => {
  return (
    <div className="flex items-center space-x-1.5 px-4 py-3 bg-dark-card rounded-2xl rounded-tl-none border border-dark-border max-w-[100px] shadow-sm">
      <span className="sr-only">AI is typing...</span>
      <div className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce-dot" style={{ animationDelay: '0ms' }}></div>
      <div className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce-dot" style={{ animationDelay: '150ms' }}></div>
      <div className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce-dot" style={{ animationDelay: '300ms' }}></div>
    </div>
  );
};

export default TypingAnimation;
