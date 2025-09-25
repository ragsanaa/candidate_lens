import React, { useRef, useState } from "react";
import AISuggestions from "./components/AISuggestions";
import AnalysisHistory from "./components/AnalysisHistory";
import CoverLetterModal from "./components/CoverLetterModal";
import EmployerAnalysisModal from "./components/EmployerAnalysisModal";
import EmployerAnalysisPage from "./components/EmployerAnalysisPage";
import EmployerQuestionsModal from "./components/EmployerQuestionsModal";
import InterviewQuestionsModal from "./components/InterviewQuestionsModal";
import Loader from "./components/Loader";
import ScoreDisplay from "./components/ScoreDisplay";
import SkillComparison from "./components/SkillComparison";
import { getFile, saveFile } from "./services/fileStore";
import {
  analyzeCV,
  analyzeEmployerWithQuestions,
} from "./services/geminiService";
import { saveAnalysis } from "./services/historyService";
import type { AnalysisResult, EmployerAnalysisResult } from "./types";
// @ts-ignore
import * as pdfjsLib from "pdfjs-dist/build/pdf.mjs";

// Set worker source for pdf.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.mjs`;

const App: React.FC = () => {
  const [cv, setCv] = useState("");
  const [cvFileName, setCvFileName] = useState<string | null>(null);
  const [cvFileUrl, setCvFileUrl] = useState<string | null>(null);
  const [cvFileId, setCvFileId] = useState<string | null>(null);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [jobDescription, setJobDescription] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isCoverLetterModalOpen, setIsCoverLetterModalOpen] = useState(false);
  const [isEmployerModalOpen, setIsEmployerModalOpen] = useState(false);
  const [isEmployerQuestionsModalOpen, setIsEmployerQuestionsModalOpen] =
    useState(false);
  const [isInterviewQuestionsModalOpen, setIsInterviewQuestionsModalOpen] =
    useState(false);
  const [employerAnalysisResult, setEmployerAnalysisResult] =
    useState<EmployerAnalysisResult | null>(null);
  const [showEmployerAnalysisPage, setShowEmployerAnalysisPage] =
    useState(false);
  const [isEmployerAnalysisLoading, setIsEmployerAnalysisLoading] =
    useState(false);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);

  const openCvInNewTab = () => {
    if (cvFileUrl) {
      window.open(cvFileUrl, "_blank", "noopener,noreferrer");
      return;
    }
    if (!cv) return;
    const safeText = cv
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>CV</title><style>body{background:#0f172a;color:#e2e8f0;font-family:ui-sans-serif,system-ui,Segoe UI,Roboto,Helvetica,Arial,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol;}.wrap{white-space:pre-wrap;}</style></head><body><pre class="wrap">${safeText}</pre></body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
    // Revoke later to avoid breaking the opened tab immediately
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const handleAnalyze = async () => {
    if (!cv || !jobDescription || !employerName) {
      setError("Please provide a CV, Job Description, and Employer Name.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    try {
      const result = await analyzeCV(cv, jobDescription);
      setAnalysisResult(result);
      // persist to history
      saveAnalysis({
        employerName,
        jobDescription,
        cvFileName,
        cvText: cv,
        cvFileId,
        analysisResult: result,
      });
      setHistoryRefreshKey((k) => k + 1);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("An unknown error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const clearCv = () => {
    setCv("");
    setCvFileName(null);
    setCvFileId(null);
    if (cvFileUrl) {
      URL.revokeObjectURL(cvFileUrl);
      setCvFileUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetState = () => {
    setAnalysisResult(null);
    setError(null);
    clearCv();
    setJobDescription("");
    setEmployerName("");
    setEmployerAnalysisResult(null);
    setShowEmployerAnalysisPage(false);
  };

  const handleEmployerQuestionsConfirm = async (
    selectedQuestions: Array<{ id: string; text: string; category: string }>
  ) => {
    if (!cv || !jobDescription || !employerName) {
      setError("Please provide a CV, Job Description, and Employer Name.");
      return;
    }

    // Close the questions modal and start loading
    setIsEmployerQuestionsModalOpen(false);
    setIsEmployerAnalysisLoading(true);
    setError(null);

    console.log("Starting employer analysis...");

    try {
      const result = await analyzeEmployerWithQuestions(
        employerName,
        jobDescription,
        cv,
        selectedQuestions
      );
      console.log("Analysis completed successfully:", result);
      setEmployerAnalysisResult(result);
      setShowEmployerAnalysisPage(true);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("An unknown error occurred while analyzing the employer.");
      }
    } finally {
      setIsEmployerAnalysisLoading(false);
    }
  };

  const handleCloseEmployerAnalysisPage = () => {
    setShowEmployerAnalysisPage(false);
    setEmployerAnalysisResult(null);
  };

  const processPdfFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      setError("Please upload a valid PDF file for the CV.");
      return;
    }
    setIsParsingPdf(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(" ");
        fullText += pageText + "\n";
      }
      // Revoke previous URL if replacing
      if (cvFileUrl) URL.revokeObjectURL(cvFileUrl);
      // Persist the original PDF File in IndexedDB (preserves correct MIME type)
      const id = await saveFile(file);
      setCvFileId(id);
      const objectUrl = URL.createObjectURL(file);
      setCv(fullText);
      setCvFileName(file.name);
      setCvFileUrl(objectUrl);
    } catch (err) {
      console.error("Error parsing PDF:", err);
      setError(
        "Failed to parse the PDF file. It might be corrupted or protected."
      );
      clearCv();
    } finally {
      setIsParsingPdf(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processPdfFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processPdfFile(file);
    }
  };

  // Show employer analysis page if available
  if (showEmployerAnalysisPage && employerAnalysisResult) {
    console.log(
      "Rendering employer analysis page with result:",
      employerAnalysisResult
    );
    return (
      <EmployerAnalysisPage
        analysisResult={employerAnalysisResult}
        employerName={employerName}
        onClose={handleCloseEmployerAnalysisPage}
      />
    );
  }

  // Show loading overlay for employer analysis
  if (isEmployerAnalysisLoading) {
    console.log("Showing employer analysis loading state");
    return (
      <div className="min-h-screen bg-slate-900 text-slate-300 font-sans flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-10 w-10 mx-auto" />
          <p className="mt-4 text-slate-400">Analyzing employer...</p>
          <p className="mt-2 text-sm text-slate-500">
            This may take a minute as we gather comprehensive company
            information
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 font-sans">
      <div className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
            Candidate Lens — AI CV Analyzer
          </h1>
          <p className="mt-2 text-slate-400">
            Get instant feedback on how well your CV matches a job description.
          </p>
        </header>

        {!analysisResult ? (
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`w-full h-96 bg-slate-800/50 border-2 border-dashed ${
                  isDragging ? "border-indigo-500" : "border-slate-700"
                } rounded-lg p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-300`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleFileSelect}
                />
                {isParsingPdf ? (
                  <>
                    <Loader className="h-8 w-8 mx-auto" />
                    <p className="mt-2 text-slate-400">Parsing PDF...</p>
                  </>
                ) : cvFileName ? (
                  <>
                    <svg
                      className="w-16 h-16 text-green-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      ></path>
                    </svg>
                    <p className="font-semibold text-slate-300 mt-2">
                      {cvFileName}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearCv();
                      }}
                      className="mt-2 text-sm text-red-400 hover:underline"
                    >
                      Remove
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openCvInNewTab();
                      }}
                      className="mt-1 text-sm text-indigo-400 hover:underline"
                    >
                      View CV
                    </button>
                  </>
                ) : (
                  <>
                    <svg
                      className="w-12 h-12 text-slate-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      ></path>
                    </svg>
                    <p className="text-slate-400 mt-2">
                      Drag & drop your PDF CV here
                    </p>
                    <p className="text-sm text-slate-500">
                      or click to select a file
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-col gap-4 h-96">
                <input
                  type="text"
                  value={employerName}
                  onChange={(e) => setEmployerName(e.target.value)}
                  placeholder="Enter Employer Name..."
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-4 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                />
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the Job Description here..."
                  className="w-full flex-grow bg-slate-800/50 border border-slate-700 rounded-lg p-4 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition resize-none"
                />
              </div>
            </div>
            {error && <p className="text-center text-red-400 mb-4">{error}</p>}
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={handleAnalyze}
                disabled={
                  isLoading ||
                  isParsingPdf ||
                  !cv ||
                  !jobDescription ||
                  !employerName
                }
                className="px-8 py-3 bg-indigo-600 font-semibold rounded-lg hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:text-slate-400 disabled:cursor-not-allowed transition flex items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader className="h-5 w-5" /> Analyzing...
                  </>
                ) : (
                  "Analyze My CV"
                )}
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-slate-500">
              Analysis can take up to ~30 seconds.
            </p>
            <div className="mt-6">
              <AnalysisHistory
                refreshKey={historyRefreshKey}
                onSelect={(item: {
                  id: string;
                  createdAt: number;
                  employerName: string;
                  jobDescription: string;
                  cvFileName?: string | null;
                  cvText?: string | null;
                  cvFileId?: string | null;
                  fitScore: number;
                  analysisResult: AnalysisResult;
                }) => {
                  setEmployerName(item.employerName);
                  setJobDescription(item.jobDescription);
                  setCvFileName(item.cvFileName ?? null);
                  // restore CV text from history so "Show CV" works
                  setCv(item.cvText ?? "");
                  // ensure existing object URL is cleared
                  if (cvFileUrl) {
                    URL.revokeObjectURL(cvFileUrl);
                  }
                  setCvFileUrl(null);
                  setCvFileId(item.cvFileId ?? null);
                  // Attempt to restore PDF blob URL from IndexedDB if available
                  if (item.cvFileId) {
                    (async () => {
                      try {
                        const blob = await getFile(item.cvFileId!);
                        if (blob) {
                          const pdfBlob =
                            blob.type === "application/pdf"
                              ? blob
                              : new Blob([blob], { type: "application/pdf" });
                          const url = URL.createObjectURL(pdfBlob);
                          setCvFileUrl(url);
                        }
                      } catch (e) {
                        console.warn("Failed to restore PDF blob:", e);
                      }
                    })();
                  }
                  setAnalysisResult(item.analysisResult);
                }}
              />
            </div>
          </div>
        ) : (
          <div>
            <div className="text-center mb-8">
              <button
                onClick={resetState}
                className="text-indigo-400 hover:underline"
              >
                &larr; Start Over
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 flex flex-col items-center justify-center bg-slate-800/50 p-6 rounded-lg backdrop-blur-sm border border-slate-700">
                <ScoreDisplay score={analysisResult.fitScore} />
                <div className="mt-6 flex flex-wrap gap-2 justify-center">
                  <button
                    onClick={() => setIsCoverLetterModalOpen(true)}
                    className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition text-sm"
                  >
                    Generate Cover Letter
                  </button>
                  <button
                    onClick={() => setIsEmployerQuestionsModalOpen(true)}
                    className="px-4 py-2 bg-cyan-600 text-white font-semibold rounded-lg hover:bg-cyan-700 transition text-sm"
                  >
                    Analyze Employer
                  </button>
                  <button
                    onClick={() => setIsInterviewQuestionsModalOpen(true)}
                    className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition text-sm"
                  >
                    Generate Interview Questions
                  </button>
                  <button
                    onClick={openCvInNewTab}
                    className="px-4 py-2 bg-slate-700 text-white font-semibold rounded-lg hover:bg-slate-600 transition text-sm"
                  >
                    Show CV
                  </button>
                </div>
              </div>
              <div className="lg:col-span-2">
                <SkillComparison
                  matchedSkills={analysisResult.matchedSkills}
                  missingSkills={analysisResult.missingSkills}
                  cvSkills={analysisResult.cvSkills}
                />
              </div>
            </div>
            <div className="mt-6">
              <AISuggestions suggestions={analysisResult.suggestions} />
            </div>
          </div>
        )}

        <CoverLetterModal
          isOpen={isCoverLetterModalOpen}
          onClose={() => setIsCoverLetterModalOpen(false)}
          cv={cv}
          jobDescription={jobDescription}
        />
        <EmployerAnalysisModal
          isOpen={isEmployerModalOpen}
          onClose={() => setIsEmployerModalOpen(false)}
          cv={cv}
          jobDescription={jobDescription}
          employerName={employerName}
        />
        <EmployerQuestionsModal
          isOpen={isEmployerQuestionsModalOpen}
          onClose={() => setIsEmployerQuestionsModalOpen(false)}
          onConfirm={handleEmployerQuestionsConfirm}
        />
        <InterviewQuestionsModal
          isOpen={isInterviewQuestionsModalOpen}
          onClose={() => setIsInterviewQuestionsModalOpen(false)}
          cv={cv}
          jobDescription={jobDescription}
        />
      </div>
    </div>
  );
};

export default App;
