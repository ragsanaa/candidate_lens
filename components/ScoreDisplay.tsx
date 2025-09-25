
import React, { useState, useEffect } from 'react';

interface ScoreDisplayProps {
  score: number;
}

const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ score }) => {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (score === 0) {
      setDisplayScore(0);
      return;
    }
    const duration = 1500;
    const frameRate = 60;
    const totalFrames = duration / (1000 / frameRate);
    let frame = 0;

    const counter = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const currentScore = Math.round(score * progress);
      setDisplayScore(currentScore);

      if (frame === totalFrames) {
        clearInterval(counter);
        setDisplayScore(score); // Ensure it ends on the exact score
      }
    }, 1000 / frameRate);

    return () => clearInterval(counter);
  }, [score]);


  const getScoreColor = (s: number) => {
    if (s < 50) return 'text-red-400';
    if (s < 75) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getTrackColor = (s: number) => {
    if (s < 50) return 'stroke-red-400';
    if (s < 75) return 'stroke-yellow-400';
    return 'stroke-green-400';
  }

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-56 h-56">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
        <circle
          className="text-slate-700"
          strokeWidth="15"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="100"
          cy="100"
        />
        <circle
          className={`${getTrackColor(score)} transition-all duration-500 ease-out`}
          strokeWidth="15"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="100"
          cy="100"
        />
      </svg>
      <div className={`absolute flex flex-col items-center justify-center ${getScoreColor(score)}`}>
        <span className="text-6xl font-bold">{displayScore}</span>
        <span className="text-lg font-medium text-slate-400">Fit Score</span>
      </div>
    </div>
  );
};

export default ScoreDisplay;
