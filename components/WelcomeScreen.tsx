
import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';

interface WelcomeScreenProps {
  onStart: () => void;
  error?: string | null;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, error }) => {
  return (
    <div className="text-center bg-white p-8 rounded-2xl shadow-lg animate-fade-in-up transition-transform transform hover:scale-105">
      <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600 mb-4">
        Student Stress-O-Meter
      </h1>
      <p className="text-gray-600 mb-8 text-lg">
        Find out your stress level with a quick and fun quiz. Let's see how you're doing!
      </p>
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
          <strong className="font-bold">Oops! </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      <button
        onClick={onStart}
        className="w-full md:w-auto inline-flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-full text-xl transition-transform transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-300 shadow-lg"
      >
        <SparklesIcon className="w-6 h-6 mr-2" />
        Start Quiz
      </button>
    </div>
  );
};
   