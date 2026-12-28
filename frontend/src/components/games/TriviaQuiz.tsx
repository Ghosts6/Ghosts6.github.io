import React, { useCallback, useEffect, useRef, useState } from 'react';
import { triviaQuestions, TriviaQuestion } from '../../data/triviaData';

const QUESTIONS_PER_GAME = 5;

// Fisher-Yates shuffle (sort(() => Math.random() - 0.5) is biased).
const shuffle = <T,>(array: readonly T[]): T[] => {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const buildGame = (): TriviaQuestion[] =>
  shuffle(triviaQuestions)
    .slice(0, QUESTIONS_PER_GAME)
    .map((q) => ({ ...q, options: shuffle(q.options) }));

interface ResultTier {
  emoji: string;
  title: string;
  message: string;
  stars: number;
}

const getResultTier = (score: number, total: number): ResultTier => {
  const pct = total > 0 ? (score / total) * 100 : 0;
  if (pct === 100) return { emoji: '🏆', title: 'Flawless!', message: "Perfect score. You're a trivia legend!", stars: 3 };
  if (pct >= 76) return { emoji: '🥇', title: 'Great job!', message: "You're a true trivia master.", stars: 3 };
  if (pct >= 51) return { emoji: '👏', title: 'Nice work!', message: "You're getting the hang of it.", stars: 2 };
  if (pct >= 26) return { emoji: '💪', title: 'Good try!', message: 'Every attempt is a step forward.', stars: 1 };
  return { emoji: '🌱', title: 'Keep going!', message: 'Every expert was once a beginner.', stars: 0 };
};

/** Counts from 0 up to `target` over `duration` ms. */
const useCountUp = (target: number, duration = 900, delay = 300) => {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return undefined;
    }
    let frame = 0;
    let start = 0;
    const timer = window.setTimeout(() => {
      const step = (now: number) => {
        if (!start) start = now;
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        setValue(Math.round(eased * target));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [target, duration, delay]);
  return value;
};

const ScoreRing: React.FC<{ score: number; total: number; win: boolean }> = ({ score, total, win }) => {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const pct = total > 0 ? score / total : 0;
  const [drawn, setDrawn] = useState(0);
  const shown = useCountUp(score);

  useEffect(() => {
    const id = window.setTimeout(() => setDrawn(pct), 300);
    return () => clearTimeout(id);
  }, [pct]);

  return (
    <div className={`relative h-36 w-36 ${win ? 'animate-quiz-glow rounded-full' : ''}`}>
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="64" cy="64" r={radius} fill="none" strokeWidth="10" className="stroke-gray-300 dark:stroke-gray-600" />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - drawn)}
          className={`transition-[stroke-dashoffset] duration-1000 ease-out ${
            pct >= 0.76 ? 'stroke-green-500' : pct >= 0.51 ? 'stroke-accent dark:stroke-dark-accent' : 'stroke-orange-400'
          }`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-bold tabular-nums">{shown}</span>
        <span className="text-sm text-text/80 dark:text-dark-text/80">of {total}</span>
      </div>
    </div>
  );
};

interface TriviaQuizProps {
  onGameEnd: (score: number, totalQuestions: number) => void;
  onRestart: () => void;
}

const TriviaQuiz: React.FC<TriviaQuizProps> = ({ onGameEnd, onRestart }) => {
  const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);

  const questionRef = useRef<HTMLParagraphElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!started.current) return;
    const target = showResult ? resultRef : selectedAnswer !== null ? nextRef : questionRef;
    target.current?.focus();
  }, [currentIndex, selectedAnswer, showResult]);

  const score = answers.filter(Boolean).length;
  const isAnswered = selectedAnswer !== null;

  useEffect(() => {
    setQuestions(buildGame());
  }, []);

  useEffect(() => {
    if (showResult) onGameEnd(score, questions.length);
    // Only fire once, when the result screen appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showResult]);

  const handleAnswerSelect = (answer: string) => {
    if (isAnswered) return;
    started.current = true;
    setSelectedAnswer(answer);
    setAnswers((prev) => [...prev, answer === questions[currentIndex].correctAnswer]);
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
    } else {
      setShowResult(true);
    }
  };

  const handleRestartGame = useCallback(() => {
    setQuestions(buildGame());
    setCurrentIndex(0);
    setAnswers([]);
    setSelectedAnswer(null);
    setShowResult(false);
    onRestart();
  }, [onRestart]);

  if (questions.length === 0) {
    return (
      <div className="min-h-[350px] flex flex-col items-center justify-center gap-3" role="status" aria-live="polite">
        <div className="loader-inner" aria-hidden="true" />
        <p className="text-base text-text/70 dark:text-dark-text/70">Loading trivia…</p>
      </div>
    );
  }

  const renderResult = () => {
    const tier = getResultTier(score, questions.length);
    const win = tier.stars === 3;
    return (
      <div ref={resultRef} tabIndex={-1} className="scroll-mt-24 flex flex-col items-center justify-center gap-4 py-2" aria-live="polite">
        <div className="text-5xl animate-quiz-pop" style={{ animationDelay: '100ms' }} aria-hidden="true">
          {tier.emoji}
        </div>

        <ScoreRing score={score} total={questions.length} win={win} />

        <div className="flex gap-2" aria-label={`${tier.stars} out of 3 stars`} role="img">
          {[0, 1, 2].map((i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              className={`h-8 w-8 opacity-0 animate-quiz-pop ${
                i < tier.stars ? 'fill-yellow-400 drop-shadow' : 'fill-gray-300 dark:fill-gray-600'
              }`}
              style={{ animationDelay: `${900 + i * 220}ms` }}
              aria-hidden="true"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          ))}
        </div>

        <div className="opacity-0 animate-quiz-rise" style={{ animationDelay: '1500ms' }}>
          <h3 className={`font-display text-2xl font-bold ${win ? 'quiz-shimmer' : ''}`}>{tier.title}</h3>
          <p className="mt-1 text-lg">{tier.message}</p>
        </div>

        <ol className="flex gap-2 opacity-0 animate-quiz-rise" style={{ animationDelay: '1700ms' }} aria-label="Answer breakdown">
          {answers.map((correct, i) => (
            <li
              key={i}
              title={`Question ${i + 1}: ${correct ? 'correct' : 'wrong'}`}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white ${
                correct ? 'bg-green-700' : 'bg-red-700'
              }`}
            >
              {correct ? '✓' : '✗'}
              <span className="sr-only">{`Question ${i + 1} ${correct ? 'correct' : 'wrong'}`}</span>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={handleRestartGame}
          className="mt-2 opacity-0 animate-quiz-rise bg-accent hover:bg-accent-hover text-white font-bold py-2 px-6 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent"
          style={{ animationDelay: '1900ms' }}
        >
          Play Again
        </button>
      </div>
    );
  };

  const renderQuestion = () => {
    const current = questions[currentIndex];
    const progress = ((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100;
    return (
      <div className="flex flex-col justify-center h-full text-left">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 className="text-xl sm:text-2xl font-bold">
            Question {currentIndex + 1}/{questions.length}
          </h3>
          <span className="text-sm font-medium text-text/70 dark:text-dark-text/70">Score: {score}</span>
        </div>
        <div
          className="mb-5 h-2 w-full overflow-hidden rounded-full bg-gray-300 dark:bg-gray-600"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          aria-label="Quiz progress"
        >
          <div className="h-full rounded-full bg-accent dark:bg-dark-accent transition-[width] duration-500" style={{ width: `${progress}%` }} />
        </div>

        <p ref={questionRef} tabIndex={-1} className="scroll-mt-24 text-base sm:text-lg mb-4">{current.question}</p>
        <div className="grid grid-cols-1 gap-3">
          {current.options.map((option) => {
            const isSelected = selectedAnswer === option;
            const isCorrect = current.correctAnswer === option;
            const stateClass = isAnswered
              ? isCorrect
                ? 'bg-green-700 text-white animate-quiz-pop-sm'
                : isSelected
                ? 'bg-red-700 text-white animate-quiz-shake'
                : 'bg-gray-300 text-text/60 dark:bg-gray-700 dark:text-dark-text/50'
              : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600';

            return (
              <button
                type="button"
                key={option}
                onClick={() => handleAnswerSelect(option)}
                disabled={isAnswered}
                className={`flex w-full items-center justify-between gap-3 text-left p-3 rounded-lg transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${stateClass}`}
              >
                <span>{option}</span>
                {isAnswered && (isCorrect || isSelected) && (
                  <span aria-hidden="true" className="font-bold">{isCorrect ? '✓' : '✗'}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 min-h-[2.5rem] text-center" aria-live="polite">
          {isAnswered && (
            <>
              <p className="sr-only">
                {selectedAnswer === current.correctAnswer ? 'Correct!' : `Wrong. The answer is ${current.correctAnswer}.`}
              </p>
              <button
                type="button"
                ref={nextRef}
                onClick={handleNextQuestion}
                className="bg-accent hover:bg-accent-hover text-white font-bold py-2 px-6 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent"
              >
                {currentIndex < questions.length - 1 ? 'Next Question' : 'Show Results'}
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative bg-primary dark:bg-dark-primary text-text dark:text-dark-text p-6 rounded-lg shadow-lg w-full max-w-2xl mx-auto min-h-[350px]">
      {showResult ? renderResult() : renderQuestion()}
    </div>
  );
};

export default TriviaQuiz;
