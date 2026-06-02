import React from 'react';
import { MessageSquare } from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  "Who is Rithish Bala?",
  "What are his technical skills?",
  "Tell me about his internship.",
  "Explain the Student Management System project.",
  "What certifications does he have?",
  "What are his career goals?",
  "Explain the Smart Maritime Border Alert System."
];

const SuggestedQuestions = ({ onQuestionClick }) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      <h3 className="text-sm font-medium text-slate-400 mb-4 flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-indigo-400" />
        Suggested Questions
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {SUGGESTED_QUESTIONS.map((question, index) => (
          <button
            key={index}
            onClick={() => onQuestionClick(question)}
            className="text-left px-4 py-3 bg-dark-card/40 hover:bg-indigo-950/20 active:bg-indigo-950/40 border border-dark-border hover:border-indigo-500/40 rounded-xl transition-all duration-300 text-sm text-slate-300 hover:text-white flex items-center justify-between group"
          >
            <span>{question}</span>
            <span className="text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ml-2">
              &rarr;
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SuggestedQuestions;
