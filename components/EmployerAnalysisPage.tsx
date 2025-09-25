import React from "react";
import type { EmployerAnalysisResult, LinkedInProfile } from "../types";
// @ts-ignore
import ReactMarkdown from "react-markdown";

interface EmployerAnalysisPageProps {
  analysisResult: EmployerAnalysisResult;
  employerName: string;
  onClose: () => void;
}

interface LinkedInCardProps {
  profile: LinkedInProfile;
}

const LinkedInCard: React.FC<LinkedInCardProps> = ({ profile }) => {
  return (
    <div className="bg-slate-700/50 p-4 rounded-lg border border-slate-600 hover:border-slate-500 transition">
      <div className="flex items-start space-x-3">
        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
          {profile.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .substring(0, 2)}
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-slate-200">{profile.name}</h4>
          <p className="text-sm text-slate-400 mb-2">{profile.title}</p>
          <div className="flex flex-wrap gap-1">
            {profile.skills.slice(0, 5).map((skill, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-blue-900/30 text-blue-300 text-xs rounded-full"
              >
                {skill}
              </span>
            ))}
            {profile.skills.length > 5 && (
              <span className="px-2 py-1 bg-slate-600 text-slate-300 text-xs rounded-full">
                +{profile.skills.length - 5} more
              </span>
            )}
          </div>
          {profile.profileUrl && (
            <a
              href={profile.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline text-sm mt-2 inline-block"
            >
              View LinkedIn Profile →
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

const EmployerAnalysisPage: React.FC<EmployerAnalysisPageProps> = ({
  analysisResult,
  employerName,
  onClose,
}) => {
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 p-6">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-200">
              Employer Analysis: {employerName}
            </h1>
            <p className="text-slate-400 mt-1">
              Comprehensive analysis and interview preparation
            </p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-500 transition"
          >
            ← Back to Dashboard
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Company Info & Culture */}
          <div className="lg:col-span-2 space-y-8">
            {/* Company Overview */}
            <section className="bg-slate-800/50 p-6 rounded-lg backdrop-blur-sm border border-slate-700">
              <h2 className="text-xl font-semibold mb-4 text-slate-200 flex items-center">
                <span className="mr-2">🏢</span>
                Company Overview
              </h2>
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown
                  components={{
                    h1: ({ node, ...props }) => (
                      <h1
                        className="text-lg font-bold text-slate-200"
                        {...props}
                      />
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
                  {analysisResult.companyOverview}
                </ReactMarkdown>
              </div>
            </section>

            {/* Cultural Fit */}
            <section className="bg-slate-800/50 p-6 rounded-lg backdrop-blur-sm border border-slate-700">
              <h2 className="text-xl font-semibold mb-4 text-slate-200 flex items-center">
                <span className="mr-2">🤝</span>
                Cultural Fit & Talking Points
              </h2>
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown
                  components={{
                    h1: ({ node, ...props }) => (
                      <h1
                        className="text-lg font-bold text-slate-200"
                        {...props}
                      />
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
                  {analysisResult.culturalFit}
                </ReactMarkdown>
              </div>
            </section>

            {/* Employee profiles removed per request */}

            {/* Answers to Selected Questions */}
            {analysisResult.answersToSelectedQuestions &&
              analysisResult.answersToSelectedQuestions.length > 0 && (
                <section className="bg-slate-800/50 p-6 rounded-lg backdrop-blur-sm border border-slate-700">
                  <h2 className="text-xl font-semibold mb-4 text-slate-200 flex items-center">
                    <span className="mr-2">🧭</span>
                    Answers to Your Selected Questions
                  </h2>
                  <div className="space-y-4">
                    {analysisResult.answersToSelectedQuestions.map((qa, i) => (
                      <div
                        key={i}
                        className="bg-slate-900/60 p-4 rounded border border-slate-700"
                      >
                        <p className="text-slate-200 font-semibold mb-2">
                          Q: {qa.question}
                        </p>
                        <p className="text-slate-300">A: {qa.answer}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
          </div>

          {/* Right Column removed: Interview questions are generated separately now */}
        </div>

        {/* Complete Analysis section removed to avoid duplicated content */}
      </main>
    </div>
  );
};

export default EmployerAnalysisPage;
