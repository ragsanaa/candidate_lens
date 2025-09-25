import React, { useState, useMemo } from 'react';

interface Suggestion {
  textToHighlight: string;
  suggestion: string;
}

interface HighlightedCVProps {
  cvText: string;
  suggestions: Suggestion[];
}

// A simple Tooltip component
const Tooltip: React.FC<{ content: string; children: React.ReactNode }> = ({ content, children }) => {
  return (
    <span className="relative group">
      {children}
      <span className="absolute hidden group-hover:block bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs bg-slate-900 text-white text-sm rounded-md py-2 px-3 border border-indigo-500 shadow-lg z-10 transition-opacity duration-300">
        {content}
        <svg className="absolute text-slate-900 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255" xmlSpace="preserve">
          <polygon className="fill-current" points="0,0 127.5,127.5 255,0"/>
        </svg>
      </span>
    </span>
  );
};


const HighlightedCV: React.FC<HighlightedCVProps> = ({ cvText, suggestions }) => {
  const processedCv = useMemo(() => {
    // Create a regex that finds any of the suggestion texts to highlight
    // Escape special regex characters in the text to highlight
    const escapedTexts = suggestions.map(s => s.textToHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    
    // Filter out empty strings which can cause infinite loops in split
    const validEscapedTexts = escapedTexts.filter(text => text.trim() !== '');
    if (validEscapedTexts.length === 0) {
      return [<p key="full-text" className="whitespace-pre-wrap">{cvText}</p>];
    }
    
    const regex = new RegExp(`(${validEscapedTexts.join('|')})`, 'g');
    const parts = cvText.split(regex);

    return parts.map((part, index) => {
      const suggestion = suggestions.find(s => s.textToHighlight === part);
      if (suggestion) {
        return (
          <Tooltip content={suggestion.suggestion} key={index}>
            <span className="bg-yellow-500 bg-opacity-30 text-yellow-300 rounded px-1 py-0.5 cursor-pointer">
              {part}
            </span>
          </Tooltip>
        );
      }
      return part;
    });
  }, [cvText, suggestions]);

  return (
    <div className="bg-slate-800/50 p-6 rounded-lg backdrop-blur-sm border border-slate-700">
      <h3 className="text-xl font-semibold mb-4 text-slate-200">🔍 Interactive CV Analysis</h3>
      <p className="text-sm text-slate-400 mb-4">Hover over the highlighted sections in your CV below to see AI-powered improvement suggestions.</p>
      <div className="bg-slate-900 p-4 rounded-md max-h-[500px] overflow-y-auto">
        <div className="whitespace-pre-wrap text-slate-300 font-mono text-sm leading-relaxed">
          {processedCv}
        </div>
      </div>
    </div>
  );
};

export default HighlightedCV;
