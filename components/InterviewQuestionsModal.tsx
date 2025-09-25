import React, { useEffect, useState } from "react";
import { generateInterviewQuestions } from "../services/geminiService";
import type { InterviewQuestion } from "../types";
import FlashCardContainer from "./FlashCardContainer";
import Loader from "./Loader";

interface InterviewQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  cv: string;
  jobDescription: string;
}

const InterviewQuestionsModal: React.FC<InterviewQuestionsModalProps> = ({
  isOpen,
  onClose,
  cv,
  jobDescription,
}) => {
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<"soft" | "hard" | null>(
    null
  );

  useEffect(() => {
    const run = async () => {
      if (!isOpen) return;
      if (!cv || !jobDescription) {
        setError("Please provide a CV and Job Description first.");
        return;
      }
      if (!selectedType) return; // wait for user to pick a type
      setIsLoading(true);
      setError(null);
      setQuestions([]);
      try {
        const result = await generateInterviewQuestions(
          cv,
          jobDescription,
          selectedType
        );
        setQuestions(result);
      } catch (e) {
        if (e instanceof Error) setError(e.message);
        else setError("Failed to generate interview questions.");
      } finally {
        setIsLoading(false);
      }
    };
    run();
  }, [isOpen, cv, jobDescription, selectedType]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <header className="flex justify-between items-center p-4 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-slate-200">
            Generated Interview Questions
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </header>

        <div className="p-6 overflow-y-auto flex-grow">
          {!selectedType && !isLoading && !error && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <h3 className="text-lg font-semibold text-slate-200">
                Choose question type
              </h3>
              <p className="text-sm text-slate-400">
                Select the focus for your interview preparation.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mt-2">
                <button
                  onClick={() => setSelectedType("soft")}
                  className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
                >
                  Soft skills
                </button>
                <button
                  onClick={() => setSelectedType("hard")}
                  className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
                >
                  Technical (hard skills)
                </button>
              </div>
            </div>
          )}
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <Loader className="h-8 w-8" />
              <p className="mt-4">Generating tailored interview questions...</p>
              <p className="mt-1 text-xs text-slate-500">
                This can take up to ~30 seconds.
              </p>
            </div>
          )}
          {error && (
            <div className="text-center p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg">
              <p>{error}</p>
            </div>
          )}
          {!isLoading && !error && questions.length > 0 && selectedType && (
            <>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-slate-400">
                  Type: {selectedType === "soft" ? "Soft skills" : "Technical"}
                </span>
                <button
                  onClick={() => {
                    setSelectedType(null);
                    setQuestions([]);
                  }}
                  className="text-xs px-3 py-1 bg-slate-700 text-white rounded hover:bg-slate-600 transition"
                >
                  Change type
                </button>
              </div>
              <FlashCardContainer questions={questions} />
            </>
          )}
        </div>

        <footer className="flex justify-end items-center p-4 border-t border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-500 transition text-sm"
          >
            Close
          </button>
        </footer>
      </div>
    </div>
  );
};

export default InterviewQuestionsModal;
