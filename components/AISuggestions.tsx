import React from 'react';

interface Suggestion {
  textToHighlight: string;
  suggestion: string;
}

interface AISuggestionsProps {
  suggestions: Suggestion[];
}

const AISuggestions: React.FC<AISuggestionsProps> = ({ suggestions }) => {
  if (!suggestions || suggestions.length === 0) {
    return (
        <div className="bg-slate-800/50 p-6 rounded-lg backdrop-blur-sm border border-slate-700">
            <h3 className="text-xl font-semibold mb-4 text-slate-200">💡 AI Suggestions</h3>
            <p className="text-slate-400">The AI found no specific improvements to suggest for this CV and job description combination.</p>
        </div>
    );
  }

  return (
    <div className="bg-slate-800/50 p-6 rounded-lg backdrop-blur-sm border border-slate-700">
      <h3 className="text-xl font-semibold mb-4 text-slate-200">💡 AI Suggestions</h3>
      <p className="text-sm text-slate-400 mb-4">Here are some specific suggestions to improve your CV for this role:</p>
      <ul className="space-y-4">
        {suggestions.map((item, index) => (
          <li key={index} className="bg-slate-900 p-4 rounded-md border-l-4 border-cyan-500">
            <p className="text-sm text-slate-400 italic mb-2">
              In your CV, you wrote: <span className="font-semibold text-slate-300">"{item.textToHighlight}"</span>
            </p>
            <p className="text-slate-200">{item.suggestion}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AISuggestions;