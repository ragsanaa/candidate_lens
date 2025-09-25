import React, { useState } from "react";

interface Question {
  id: string;
  text: string;
  category: string;
}

interface EmployerQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedQuestions: Question[]) => void;
}

const BUILT_IN_QUESTIONS: Question[] = [
  // Company Culture & Values
  {
    id: "culture-1",
    text: "What is the company culture like?",
    category: "Culture & Values",
  },
  {
    id: "culture-2",
    text: "What are the core values of the organization?",
    category: "Culture & Values",
  },
  {
    id: "culture-3",
    text: "How does the company support work-life balance?",
    category: "Culture & Values",
  },
  {
    id: "culture-4",
    text: "What is the company's approach to diversity and inclusion?",
    category: "Culture & Values",
  },

  // Career Development
  {
    id: "career-1",
    text: "What career growth opportunities are available?",
    category: "Career Development",
  },
  {
    id: "career-2",
    text: "How does the company support professional development?",
    category: "Career Development",
  },
  {
    id: "career-3",
    text: "What is the typical career progression path?",
    category: "Career Development",
  },
  {
    id: "career-4",
    text: "Are there mentorship programs available?",
    category: "Career Development",
  },

  // Team & Management
  {
    id: "team-1",
    text: "What is the team structure and size?",
    category: "Team & Management",
  },
  {
    id: "team-2",
    text: "What is the management style like?",
    category: "Team & Management",
  },
  {
    id: "team-3",
    text: "How does the team collaborate on projects?",
    category: "Team & Management",
  },
  {
    id: "team-4",
    text: "What does a typical day look like in this role?",
    category: "Team & Management",
  },

  // Compensation & Benefits
  {
    id: "comp-1",
    text: "What is the salary range for this position?",
    category: "Compensation & Benefits",
  },
  {
    id: "comp-2",
    text: "What benefits package is offered?",
    category: "Compensation & Benefits",
  },
  {
    id: "comp-3",
    text: "Are there performance bonuses or incentives?",
    category: "Compensation & Benefits",
  },
  {
    id: "comp-4",
    text: "What is the company's approach to equity compensation?",
    category: "Compensation & Benefits",
  },

  // Performance & Expectations
  {
    id: "perf-1",
    text: "What are the key performance indicators for this role?",
    category: "Performance & Expectations",
  },
  {
    id: "perf-2",
    text: "What challenges is the team currently facing?",
    category: "Performance & Expectations",
  },
  {
    id: "perf-3",
    text: "What would success look like in the first 90 days?",
    category: "Performance & Expectations",
  },
  {
    id: "perf-4",
    text: "How is performance measured and reviewed?",
    category: "Performance & Expectations",
  },

  // Technology & Tools
  {
    id: "tech-1",
    text: "What technologies and tools does the team use?",
    category: "Technology & Tools",
  },
  {
    id: "tech-2",
    text: "How does the company approach innovation?",
    category: "Technology & Tools",
  },
  {
    id: "tech-3",
    text: "What is the development process like?",
    category: "Technology & Tools",
  },
  {
    id: "tech-4",
    text: "How does the company stay current with technology trends?",
    category: "Technology & Tools",
  },
];

const EmployerQuestionsModal: React.FC<EmployerQuestionsModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = [
    "All",
    ...Array.from(new Set(BUILT_IN_QUESTIONS.map((q) => q.category))),
  ];

  const filteredQuestions =
    selectedCategory === "All"
      ? BUILT_IN_QUESTIONS
      : BUILT_IN_QUESTIONS.filter((q) => q.category === selectedCategory);

  const toggleQuestion = (question: Question) => {
    const isSelected = selectedQuestions.some((q) => q.id === question.id);
    if (isSelected) {
      setSelectedQuestions(
        selectedQuestions.filter((q) => q.id !== question.id)
      );
    } else {
      setSelectedQuestions([...selectedQuestions, question]);
    }
  };

  const handleConfirm = () => {
    if (selectedQuestions.length === 0) {
      alert("Please select at least one question.");
      return;
    }
    if (selectedQuestions.length > 10) {
      alert("Please select up to 10 questions.");
      return;
    }
    onConfirm(selectedQuestions);
    // Note: Don't close modal here - let parent handle it after analysis
  };

  const handleSelectAll = () => {
    setSelectedQuestions([...BUILT_IN_QUESTIONS]);
  };

  const handleClearAll = () => {
    setSelectedQuestions([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <header className="flex justify-between items-center p-6 border-b border-slate-700">
          <div>
            <h2 className="text-xl font-semibold text-slate-200">
              Select Analysis Questions
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Choose questions you want the AI to focus on during employer
              analysis
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </header>

        <div className="flex-1 overflow-y-auto">
          {/* Category Filter */}
          <div className="p-6 border-b border-slate-700">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 rounded-full text-sm transition ${
                    selectedCategory === category
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Questions Grid */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredQuestions.map((question) => {
                const isSelected = selectedQuestions.some(
                  (q) => q.id === question.id
                );
                return (
                  <div
                    key={question.id}
                    onClick={() => toggleQuestion(question)}
                    className={`p-4 rounded-lg border cursor-pointer transition ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-900/30 text-white"
                        : "border-slate-600 bg-slate-700/50 text-slate-300 hover:border-slate-500 hover:bg-slate-700"
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div
                        className={`mt-1 w-4 h-4 rounded border-2 flex items-center justify-center ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-500"
                            : "border-slate-500"
                        }`}
                      >
                        {isSelected && (
                          <svg
                            className="w-3 h-3 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">{question.text}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {question.category}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <footer className="flex justify-between items-center p-6 border-t border-slate-700">
          <div className="flex space-x-2">
            <button
              onClick={handleSelectAll}
              className="px-3 py-1 text-sm bg-slate-600 text-white rounded hover:bg-slate-500 transition"
            >
              Select All
            </button>
            <button
              onClick={handleClearAll}
              className="px-3 py-1 text-sm bg-slate-600 text-white rounded hover:bg-slate-500 transition"
            >
              Clear All
            </button>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-sm text-slate-400">
              {selectedQuestions.length} questions selected
            </span>
            <div className="flex space-x-2">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-500 transition text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={selectedQuestions.length === 0}
                className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Analyze with Selected Questions
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default EmployerQuestionsModal;
