import React, { useState } from "react";
import FlashCard from "./FlashCard";

interface InterviewQuestion {
  question: string;
  answer: string;
}

interface FlashCardContainerProps {
  questions: InterviewQuestion[];
}

const FlashCardContainer: React.FC<FlashCardContainerProps> = ({
  questions,
}) => {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  if (!questions || questions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-slate-400">No interview questions available.</p>
      </div>
    );
  }

  const goToNext = () => {
    if (currentCardIndex < questions.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
    }
  };

  const goToPrevious = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
    }
  };

  const goToCard = (index: number) => {
    setCurrentCardIndex(index);
  };

  return (
    <div className="max-w-lg mx-auto">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-slate-400 mb-2">
          <span>Interview Preparation</span>
          <span>
            {currentCardIndex + 1} / {questions.length}
          </span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-300"
            style={{
              width: `${((currentCardIndex + 1) / questions.length) * 100}%`,
            }}
          ></div>
        </div>
      </div>

      {/* Flash Card */}
      <FlashCard
        key={currentCardIndex}
        question={questions[currentCardIndex].question}
        answer={questions[currentCardIndex].answer}
        index={currentCardIndex}
        total={questions.length}
      />

      {/* Navigation Controls */}
      <div className="flex justify-between items-center mt-6">
        <button
          onClick={goToPrevious}
          disabled={currentCardIndex === 0}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>←</span>
          <span>Previous</span>
        </button>

        {/* Card indicators */}
        <div className="flex space-x-2">
          {questions.map((_, index) => (
            <button
              key={index}
              onClick={() => goToCard(index)}
              className={`w-3 h-3 rounded-full transition ${
                index === currentCardIndex
                  ? "bg-indigo-500"
                  : "bg-slate-600 hover:bg-slate-500"
              }`}
            />
          ))}
        </div>

        <button
          onClick={goToNext}
          disabled={currentCardIndex === questions.length - 1}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>Next</span>
          <span>→</span>
        </button>
      </div>

      {/* Reset button */}
      <div className="text-center mt-4">
        <button
          onClick={() => setCurrentCardIndex(0)}
          className="text-sm text-slate-400 hover:text-white transition"
        >
          Start Over
        </button>
      </div>
    </div>
  );
};

export default FlashCardContainer;
