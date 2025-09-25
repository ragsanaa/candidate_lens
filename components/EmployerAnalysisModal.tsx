import React, { useCallback, useEffect, useState } from "react";
import { analyzeEmployer } from "../services/geminiService";
import Loader from "./Loader";
// @ts-ignore
import ReactMarkdown from "react-markdown";

interface EmployerAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobDescription: string;
  employerName: string;
  cv: string;
}

const EmployerAnalysisModal: React.FC<EmployerAnalysisModalProps> = ({
  isOpen,
  onClose,
  jobDescription,
  employerName,
  cv,
}) => {
  const [analysis, setAnalysis] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async () => {
    if (!jobDescription || !employerName || !cv) return;

    setIsLoading(true);
    setError(null);
    setAnalysis("");
    try {
      const result = await analyzeEmployer(employerName, jobDescription, cv);
      setAnalysis(result);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("An unknown error occurred while analyzing the employer.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [jobDescription, employerName, cv]);

  useEffect(() => {
    if (isOpen) {
      generate();
    }
  }, [isOpen, generate]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <header className="flex justify-between items-center p-4 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-slate-200">
            Employer & Interview Analysis
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </header>

        <div className="p-6 overflow-y-auto flex-grow prose prose-invert prose-sm max-w-none">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <Loader className="h-8 w-8" />
              <p className="mt-4">Researching company..</p>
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
          {!isLoading && !error && analysis && (
            <ReactMarkdown
              components={{
                h1: ({ node, ...props }) => (
                  <h1 className="text-lg font-bold text-slate-200" {...props} />
                ),
                h2: ({ node, ...props }) => (
                  <h2
                    className="text-md font-semibold text-slate-200 mt-4"
                    {...props}
                  />
                ),
                h3: ({ node, ...props }) => (
                  <h3
                    className="text-lg font-bold text-cyan-400 mt-6 mb-2"
                    {...props}
                  />
                ),
                p: ({ node, ...props }) => (
                  <p className="text-slate-300" {...props} />
                ),
                a: ({ node, ...props }) => (
                  <a
                    className="text-indigo-400 hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                    {...props}
                  />
                ),
                ul: ({ node, ...props }) => (
                  <ul className="list-disc pl-5 space-y-1" {...props} />
                ),
                li: ({ node, ...props }) => (
                  <li className="text-slate-300" {...props} />
                ),
              }}
            >
              {analysis}
            </ReactMarkdown>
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

export default EmployerAnalysisModal;
