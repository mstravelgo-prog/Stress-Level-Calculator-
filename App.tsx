
import React, { useState, useCallback } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { QuizScreen } from './components/QuizScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { LoadingSpinner } from './components/LoadingSpinner';
import { generateQuizQuestions, analyzeStress, generateStressImage } from './services/geminiService';
import type { Question, Result } from './types';

type GameState = 'welcome' | 'loading_questions' | 'quiz' | 'calculating_results' | 'results';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('welcome');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startQuiz = useCallback(async () => {
    setGameState('loading_questions');
    setError(null);
    try {
      const fetchedQuestions = await generateQuizQuestions();
      setQuestions(fetchedQuestions);
      setUserAnswers([]);
      setGameState('quiz');
    } catch (err) {
      console.error('Failed to generate quiz questions:', err);
      setError('Sorry, I couldn\'t create the quiz. Please try again later.');
      setGameState('welcome');
    }
  }, []);

  const handleQuizCompletion = useCallback(async (answers: number[]) => {
    setGameState('calculating_results');
    setUserAnswers(answers);
    setError(null);

    try {
      let totalScore = 0;
      let maxScore = 0;
      answers.forEach((answerIndex, questionIndex) => {
        totalScore += questions[questionIndex].options[answerIndex].score;
        maxScore += 3; // Max score per question is 3 ('Always')
      });

      const stressPercentage = Math.round((totalScore / maxScore) * 100);

      const [analysis, image] = await Promise.all([
        analyzeStress(questions, answers),
        generateStressImage(stressPercentage),
      ]);

      setResult({
        percentage: stressPercentage,
        analysis,
        imageUrl: image.url,
        mimeType: image.mimeType,
      });
      setGameState('results');

    } catch (err) {
      console.error('Failed to calculate results:', err);
      setError('An error occurred while analyzing your results. Please try again.');
      setGameState('quiz'); // Let user retry from quiz
    }
  }, [questions]);

  const restartQuiz = () => {
    setGameState('welcome');
    setQuestions([]);
    setUserAnswers([]);
    setResult(null);
    setError(null);
  };

  const renderContent = () => {
    switch (gameState) {
      case 'loading_questions':
        return <LoadingSpinner message="Crafting some questions for you..." />;
      case 'quiz':
        return <QuizScreen questions={questions} onComplete={handleQuizCompletion} />;
      case 'calculating_results':
        return <LoadingSpinner message="Analyzing your vibe and creating your cartoon..." />;
      case 'results':
        return result && <ResultsScreen result={result} onRestart={restartQuiz} />;
      case 'welcome':
      default:
        return <WelcomeScreen onStart={startQuiz} error={error} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        {renderContent()}
      </div>
    </div>
  );
};

export default App;
   