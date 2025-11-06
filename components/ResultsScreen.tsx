
import React, { useState } from 'react';
import type { Result } from '../types';
import { editImage } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { SparklesIcon } from './icons/SparklesIcon';
import { RefreshIcon } from './icons/RefreshIcon';

interface ResultsScreenProps {
  result: Result;
  onRestart: () => void;
}

const getStressLevelInfo = (percentage: number): { text: string; color: string } => {
  if (percentage < 30) {
    return { text: "Low Stress", color: "text-green-500" };
  }
  if (percentage < 70) {
    return { text: "Moderate Stress", color: "text-yellow-500" };
  }
  return { text: "High Stress", color: "text-red-500" };
};

const base64ToUrl = (base64: string, mimeType: string) => `data:${mimeType};base64,${base64}`;

export const ResultsScreen: React.FC<ResultsScreenProps> = ({ result, onRestart }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  const { text: levelText, color: levelColor } = getStressLevelInfo(result.percentage);

  const handleImageEdit = async () => {
    if (!editPrompt.trim()) return;
    setIsEditing(true);
    setEditError(null);
    try {
      const originalImageBase64 = result.imageUrl; // The service now returns base64 directly
      const editedImage = await editImage(originalImageBase64, result.mimeType, editPrompt);
      setEditedImageUrl(base64ToUrl(editedImage.url, editedImage.mimeType));
    } catch (err) {
      console.error("Failed to edit image:", err);
      setEditError("Sorry, the image couldn't be edited. Please try a different prompt.");
    } finally {
      setIsEditing(false);
    }
  };

  const currentImage = editedImageUrl || base64ToUrl(result.imageUrl, result.mimeType);

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl w-full animate-fade-in-up flex flex-col items-center">
        <h2 className="text-3xl font-bold text-gray-800">Your Result</h2>
        <div className={`text-7xl font-bold my-4 ${levelColor}`}>{result.percentage}%</div>
        <div className={`text-2xl font-semibold mb-6 ${levelColor}`}>{levelText}</div>
        
        <div className="w-full max-w-sm mb-6 relative">
            {isEditing && <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg z-10"><LoadingSpinner message="Remixing..." /></div>}
            <img src={currentImage} alt="Stress level cartoon" className="rounded-lg shadow-md w-full" />
        </div>

        <div className="w-full max-w-sm mb-6">
            <p className="font-semibold mb-2 text-gray-700">Remix Your Cartoon!</p>
            <div className="flex flex-col sm:flex-row gap-2">
                <input
                    type="text"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="e.g., 'Add a superhero cape'"
                    className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    disabled={isEditing}
                />
                <button
                    onClick={handleImageEdit}
                    disabled={isEditing || !editPrompt.trim()}
                    className="inline-flex items-center justify-center px-6 py-2 bg-purple-500 text-white font-semibold rounded-lg shadow-md hover:bg-purple-600 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    <SparklesIcon className="w-5 h-5 mr-2" />
                    Go
                </button>
            </div>
            {editError && <p className="text-red-500 text-sm mt-2">{editError}</p>}
        </div>

        <div className="w-full bg-blue-50 p-6 rounded-lg">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Friendly Advice from Gemini</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{result.analysis}</p>
        </div>

        <button
            onClick={onRestart}
            className="mt-8 inline-flex items-center justify-center bg-gray-700 hover:bg-gray-800 text-white font-bold py-3 px-8 rounded-full text-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gray-300 shadow-lg"
        >
            <RefreshIcon className="w-5 h-5 mr-2" />
            Try Again
        </button>
    </div>
  );
};
   