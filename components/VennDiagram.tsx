import React from "react";

interface VennDiagramProps {
  // Number of skills only in the job description (missing from CV)
  jdOnlyCount: number;
  // Number of skills only in the CV (not requested in JD)
  cvOnlyCount: number;
  // Number of skills that are in both
  matchCount: number;
}

const VennDiagram: React.FC<VennDiagramProps> = ({
  jdOnlyCount,
  cvOnlyCount,
  matchCount,
}) => {
  return (
    <div className="relative w-60 h-48 flex items-center justify-center">
      {/* Circle for Job Description */}
      <div
        className="absolute w-40 h-40 rounded-full bg-red-500/20 border-2 border-red-500/50 flex items-center justify-start pl-6"
        style={{ left: 0 }}
      >
        <div className="text-center">
          <div className="font-bold text-2xl text-red-300">{jdOnlyCount}</div>
          <div className="text-xs text-slate-400">Missing</div>
        </div>
      </div>

      {/* Circle for CV */}
      <div
        className="absolute w-40 h-40 rounded-full bg-cyan-500/20 border-2 border-cyan-500/50 flex items-center justify-end pr-6"
        style={{ right: 0 }}
      >
        <div className="text-center">
          <div className="font-bold text-2xl text-cyan-300">{cvOnlyCount}</div>
          <div className="text-xs text-slate-400">Extra</div>
        </div>
      </div>

      {/* Intersection */}
      <div
        className="absolute z-10 text-center"
        style={{
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        <div className="font-bold text-3xl text-green-300">{matchCount}</div>
        <div className="text-sm font-semibold text-slate-300">Matched</div>
      </div>
    </div>
  );
};

export default VennDiagram;
