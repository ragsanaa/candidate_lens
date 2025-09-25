import type { AnalysisHistoryItem, AnalysisResult } from "../types";

const STORAGE_KEY = "cv_analysis_history:v1";

function readAll(): AnalysisHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as AnalysisHistoryItem[];
  } catch {
    return [];
  }
}

function writeAll(items: AnalysisHistoryItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function saveAnalysis(params: {
  employerName: string;
  jobDescription: string;
  cvFileName?: string | null;
  cvText?: string | null;
  cvFileId?: string | null;
  analysisResult: AnalysisResult;
}): AnalysisHistoryItem {
  const items = readAll();
  const item: AnalysisHistoryItem = {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    employerName: params.employerName,
    jobDescription: params.jobDescription,
    cvFileName: params.cvFileName ?? null,
    cvText: params.cvText ?? null,
    cvFileId: params.cvFileId ?? null,
    fitScore: params.analysisResult.fitScore,
    analysisResult: params.analysisResult,
  };
  items.unshift(item);
  writeAll(items.slice(0, 50)); // keep last 50
  return item;
}

export function listAnalyses(): AnalysisHistoryItem[] {
  return readAll();
}

export function deleteAnalysis(id: string): void {
  const items = readAll().filter((i) => i.id !== id);
  writeAll(items);
}

export function clearAnalyses(): void {
  writeAll([]);
}
