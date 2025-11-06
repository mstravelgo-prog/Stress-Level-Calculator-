
import React, { useState } from 'react';
import type { Question } from '../types';

interface QuizScreenProps {
  questions: Question[];
  onComplete: (answers: number[]) => void;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ questions, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const handleAnswer = (optionIndex: number) => {
    setSelectedOption(optionIndex);
    setTimeout(() => {
        const newAnswers = [...answers, optionIndex];
        setAnswers(newAnswers);
        setSelectedOption(null);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            onComplete(newAnswers);
        }
    }, 300); // Short delay for visual feedback
  };

  const progressPercentage = ((currentQuestionIndex) / questions.length) * 100;

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl w-full animate-fade-in">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-gray-500">Question {currentQuestionIndex + 1} of {questions.length}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className="bg-gradient-to-r from-green-400 to-blue-500 h-2.5 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      <div key={currentQuestionIndex} className="animate-fade-in">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-8 text-center">
            {questions[currentQuestionIndex].questionText}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {questions[currentQuestionIndex].options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(index)}
              className={`w-full p-4 rounded-lg text-lg font-semibold border-2 transition-all duration-200 ${
                selectedOption === index 
                ? 'bg-blue-500 border-blue-500 text-white scale-105 shadow-lg'
                : 'bg-gray-50 hover:bg-blue-100 hover:border-blue-300 border-gray-200 text-gray-700'
              }`}
            >
              {option.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
   