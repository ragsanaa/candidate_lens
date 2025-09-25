import React, { useEffect, useState } from "react";
import {
  clearAnalyses,
  deleteAnalysis,
  listAnalyses,
} from "../services/historyService";
import type { AnalysisHistoryItem } from "../types";

interface AnalysisHistoryProps {
  onSelect: (item: AnalysisHistoryItem) => void;
  refreshKey?: number;
}

const AnalysisHistory: React.FC<AnalysisHistoryProps> = ({
  onSelect,
  refreshKey,
}) => {
  const [items, setItems] = useState<AnalysisHistoryItem[]>([]);

  const refresh = () => setItems(listAnalyses());

  useEffect(() => {
    refresh();
  }, [refreshKey]);

  if (items.length === 0) {
    return (
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 text-slate-400 text-sm">
        No previous analyses yet. Run an analysis to see it here.
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg">
      <div className="flex items-center justify-between p-3 border-b border-slate-700">
        <h3 className="text-slate-200 font-semibold text-sm">History</h3>
        <button
          onClick={() => {
            clearAnalyses();
            refresh();
          }}
          className="text-xs px-2 py-1 bg-slate-700 text-white rounded hover:bg-slate-600"
        >
          Clear all
        </button>
      </div>
      <ul className="divide-y divide-slate-700">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between p-3 hover:bg-slate-800 cursor-pointer"
          >
            <button className="flex-1 text-left" onClick={() => onSelect(item)}>
              <div className="text-slate-200 text-sm font-medium">
                {item.employerName}
                {item.cvFileName ? (
                  <span className="text-slate-500 font-normal">
                    {" "}
                    · {item.cvFileName}
                  </span>
                ) : null}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                {item.jobDescription.replace(/\s+/g, " ").slice(0, 140)}
                {item.jobDescription.length > 140 ? "…" : ""}
              </div>
            </button>
            <div className="flex items-center gap-3 ml-3">
              <span className="text-xs text-slate-300">
                {Math.round(item.fitScore)}%
              </span>
              <button
                onClick={() => {
                  deleteAnalysis(item.id);
                  refresh();
                }}
                className="text-xs text-red-300 hover:text-red-200"
                aria-label="Delete"
                title="Delete"
              >
                ✕
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AnalysisHistory;
