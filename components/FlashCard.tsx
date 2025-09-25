import React, { useState } from "react";

interface FlashCardProps {
  question: string;
  answer: string;
  index: number;
  total: number;
}

const FlashCard: React.FC<FlashCardProps> = ({
  question,
  answer,
  index,
  total,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleCardClick = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="mb-6">
      <div className="text-center mb-2">
        <span className="text-sm text-slate-400">
          Card {index + 1} of {total}
        </span>
      </div>

      <div
        className="relative w-full h-80 sm:h-96 cursor-pointer perspective-1000"
        onClick={handleCardClick}
      >
        <div
          className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d ${
            isFlipped ? "rotate-y-180" : ""
          }`}
        >
          {/* Front of card (Question) */}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-lg border border-indigo-500/20">
            <div className="flex flex-col justify-start items-center h-full px-6 pt-8 pb-6 text-center">
              <div className="mb-3 flex items-center justify-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl">❓</span>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Interview Question
              </h3>
              <p className="text-white text-base md:text-lg leading-relaxed px-4 md:px-8 break-words overflow-y-auto max-h-40 md:max-h-56">
                {question}
              </p>
              <div className="mt-4 text-sm text-white/80">
                Click to reveal answer
              </div>
            </div>
          </div>

          {/* Back of card (Answer) */}
          <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-gradient-to-br from-cyan-600 to-blue-700 rounded-xl shadow-lg border border-cyan-500/20">
            <div className="flex flex-col justify-start items-center h-full px-6 pt-8 pb-6 text-center">
              <div className="mb-3 flex items-center justify-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl">💡</span>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Suggested Approach
              </h3>
              <p className="text-white text-sm leading-relaxed px-4 md:px-8 text-left break-words line-clamp-10">
                {answer}
              </p>
              <div className="mt-4 text-sm text-white/80">
                Click to see question again
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashCard;
