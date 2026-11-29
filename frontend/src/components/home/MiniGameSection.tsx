import React, { useCallback, useState } from 'react';
import TriviaQuiz from '../games/TriviaQuiz';
import Confetti, { CelebrationLevel } from '../games/Confetti';

const levelFor = (score: number, total: number): CelebrationLevel | null => {
  if (total === 0) return null;
  const pct = (score / total) * 100;
  if (pct === 100) return 'perfect';
  if (pct >= 76) return 'great';
  if (pct >= 51) return 'good';
  return null;
};

const MiniGameSection: React.FC = () => {
  const [fireKey, setFireKey] = useState(0);
  const [level, setLevel] = useState<CelebrationLevel>('great');

  const handleGameEnd = useCallback((score: number, totalQuestions: number) => {
    const next = levelFor(score, totalQuestions);
    if (!next) return;
    setLevel(next);
    // Let the results card animate in before the cannon goes off.
    window.setTimeout(() => setFireKey((k) => k + 1), 450);
  }, []);

  const handleRestart = useCallback(() => setFireKey(0), []);

  return (
    <div className="max-w-5xl mx-auto px-4">
      <div className="relative bg-secondary dark:bg-dark-secondary p-6 sm:p-8 rounded-lg shadow-md text-center overflow-hidden">
        <Confetti fireKey={fireKey} level={level} />
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-4 text-accent dark:text-dark-accent">🎮 Mini Game: Trivia Quiz</h2>
          <p className="text-lg leading-relaxed mb-6">
            Test your knowledge with this short quiz on programming and technology!
          </p>
          <TriviaQuiz onGameEnd={handleGameEnd} onRestart={handleRestart} />
        </div>
      </div>
    </div>
  );
};

export default MiniGameSection;
