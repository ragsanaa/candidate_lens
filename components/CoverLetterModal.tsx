// FIX: Implemented the full CoverLetterModal component.
import React, { useCallback, useEffect, useState } from "react";
import { generateCoverLetter } from "../services/geminiService";
import Loader from "./Loader";

interface CoverLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  cv: string;
  jobDescription: string;
}

const CoverLetterModal: React.FC<CoverLetterModalProps> = ({
  isOpen,
  onClose,
  cv,
  jobDescription,
}) => {
  const [coverLetter, setCoverLetter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const generate = useCallback(async () => {
    if (!cv || !jobDescription) return;

    setIsLoading(true);
    setError(null);
    setCoverLetter("");
    try {
      const letter = await generateCoverLetter(cv, jobDescription);
      setCoverLetter(letter);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError(
          "An unknown error occurred while generating the cover letter."
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [cv, jobDescription]);

  useEffect(() => {
    if (isOpen) {
      generate();
    }
  }, [isOpen, generate]);

  const handleCopy = () => {
    navigator.clipboard.writeText(coverLetter);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <header className="flex justify-between items-center p-4 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-slate-200">
            Generated Cover Letter
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </header>

        <div className="p-6 overflow-y-auto flex-grow">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <Loader className="h-8 w-8" />
              <p className="mt-4">
                Generating your personalized cover letter...
              </p>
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
          {!isLoading && !error && coverLetter && (
            <div className="bg-slate-900 p-4 rounded-md">
              <pre className="whitespace-pre-wrap text-slate-300 font-sans text-sm leading-relaxed">
                {coverLetter}
              </pre>
            </div>
          )}
        </div>

        <footer className="flex justify-end items-center p-4 border-t border-slate-700 space-x-4">
          {coverLetter && !isLoading && (
            <button
              onClick={handleCopy}
              className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition text-sm"
            >
              {isCopied ? "Copied!" : "Copy to Clipboard"}
            </button>
          )}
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

export default CoverLetterModal;
