import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Brain, Calculator, Palette, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Math Game
function MathGame({ onBack, onComplete }: { onBack: () => void, onComplete: (score: number) => void }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [question, setQuestion] = useState({ a: 0, b: 0, op: '+', answer: 0, options: [] as number[] });
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (isPlaying && timeLeft > 0) {
      const t = setTimeout(() => setTimeLeft(l => l - 1), 1000);
      return () => clearTimeout(t);
    } else if (timeLeft === 0 && isPlaying) {
      setIsPlaying(false);
      onComplete(score);
    }
  }, [isPlaying, timeLeft, score]);

  const generateQuestion = () => {
    const ops = ['+', '-', '*'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b, answer;
    if (op === '*') {
      a = Math.floor(Math.random() * 12) + 2;
      b = Math.floor(Math.random() * 12) + 2;
      answer = a * b;
    } else if (op === '-') {
      a = Math.floor(Math.random() * 50) + 10;
      b = Math.floor(Math.random() * a);
      answer = a - b;
    } else {
      a = Math.floor(Math.random() * 50) + 1;
      b = Math.floor(Math.random() * 50) + 1;
      answer = a + b;
    }
    
    const opts = [answer];
    while (opts.length < 4) {
      const offset = Math.floor(Math.random() * 20) - 10;
      const fake = answer + offset;
      if (fake !== answer && !opts.includes(fake) && fake >= 0) {
        opts.push(fake);
      }
    }
    const shuffledOpts = opts.sort(() => Math.random() - 0.5);

    setQuestion({ a, b, op, answer, options: shuffledOpts });
  };

  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setIsPlaying(true);
    generateQuestion();
  };

  const handleAnswer = (ans: number) => {
    if (ans === question.answer) {
      setScore(s => s + 10);
      generateQuestion();
    } else {
      setTimeLeft(l => Math.max(0, l - 3)); // Penalty
    }
  };

  if (!isPlaying && timeLeft === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 h-full text-center">
        <Trophy size={64} className="text-yellow-500 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Time's Up!</h2>
        <p className="text-xl mb-6">Score: {score}</p>
        <div className="flex gap-4 w-full">
          <button onClick={startGame} className="bg-neutral-900 text-white flex-1 py-3 rounded-2xl font-bold">Try Again</button>
          <button onClick={onBack} className="bg-neutral-200 text-neutral-900 flex-1 py-3 rounded-2xl font-bold">Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex items-center justify-between p-5 border-b border-neutral-100">
        <button onClick={onBack} className="p-2 -ml-2 text-neutral-500 rounded-full active:bg-neutral-100">
          <ArrowLeft size={24} />
        </button>
        <div className="font-bold text-lg flex items-center gap-2"><Clock size={18}/> {timeLeft}s</div>
        <div className="font-bold text-lg text-blue-600">Score: {score}</div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {!isPlaying ? (
          <div className="text-center">
            <Calculator size={64} className="mx-auto text-blue-500 mb-4" />
            <h2 className="text-2xl font-bold mb-4">Quick Math</h2>
            <p className="text-neutral-500 mb-8 max-w-[250px] mx-auto">Solve as many equations as you can in 30 seconds. Wrong answers cost 3 seconds!</p>
            <button onClick={startGame} className="bg-blue-600 text-white w-full py-4 rounded-2xl font-bold text-lg shadow-lg shadow-blue-200 active:scale-95 transition-transform">
              Start Game
            </button>
          </div>
        ) : (
          <div className="w-full flex flex-col h-full">
            <div className="flex-1 flex items-center justify-center">
              <div className="text-5xl font-black text-neutral-800 tracking-tight">
                {question.a} {question.op} {question.b} = ?
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pb-10">
              {question.options.map((opt, i) => (
                <button 
                  key={i}
                  onClick={() => handleAnswer(opt)}
                  className="bg-neutral-100 hover:bg-neutral-200 active:bg-neutral-300 py-6 rounded-2xl text-2xl font-bold transition-colors"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Color Match Game (Stroop Effect)
function ColorMatchGame({ onBack, onComplete }: { onBack: () => void, onComplete: (score: number) => void }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentWord, setCurrentWord] = useState('');
  const [currentColor, setCurrentColor] = useState('');

  const colors = [
    { name: 'RED', hex: '#ef4444' },
    { name: 'BLUE', hex: '#3b82f6' },
    { name: 'GREEN', hex: '#10b981' },
    { name: 'YELLOW', hex: '#eab308' },
    { name: 'PURPLE', hex: '#a855f7' }
  ];

  useEffect(() => {
    if (isPlaying && timeLeft > 0) {
      const t = setTimeout(() => setTimeLeft(l => l - 1), 1000);
      return () => clearTimeout(t);
    } else if (timeLeft === 0 && isPlaying) {
      setIsPlaying(false);
      onComplete(score);
    }
  }, [isPlaying, timeLeft]);

  const generateRound = () => {
    const c1 = colors[Math.floor(Math.random() * colors.length)];
    const c2 = colors[Math.floor(Math.random() * colors.length)];
    setCurrentWord(c1.name);
    setCurrentColor(c2.hex);
  };

  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setIsPlaying(true);
    generateRound();
  };

  const handleAnswer = (colorHex: string) => {
    if (colorHex === currentColor) {
      setScore(s => s + 10);
    } else {
      setTimeLeft(l => Math.max(0, l - 2)); 
    }
    generateRound();
  };

  if (!isPlaying && timeLeft === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 h-full text-center">
        <Trophy size={64} className="text-yellow-500 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Time's Up!</h2>
        <p className="text-xl mb-6">Score: {score}</p>
        <div className="flex gap-4 w-full">
          <button onClick={startGame} className="bg-neutral-900 text-white flex-1 py-3 rounded-2xl font-bold">Try Again</button>
          <button onClick={onBack} className="bg-neutral-200 text-neutral-900 flex-1 py-3 rounded-2xl font-bold">Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex items-center justify-between p-5 border-b border-neutral-100">
        <button onClick={onBack} className="p-2 -ml-2 text-neutral-500 rounded-full active:bg-neutral-100">
          <ArrowLeft size={24} />
        </button>
        <div className="font-bold text-lg flex items-center gap-2"><Clock size={18}/> {timeLeft}s</div>
        <div className="font-bold text-lg text-rose-500">Score: {score}</div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {!isPlaying ? (
          <div className="text-center">
            <Palette size={64} className="mx-auto text-rose-500 mb-4" />
            <h2 className="text-2xl font-bold mb-4">Color Match</h2>
            <p className="text-neutral-500 mb-8 max-w-[250px] mx-auto">Select the color of the text, NOT the word itself. Tricky!</p>
            <button onClick={startGame} className="bg-rose-500 text-white w-full py-4 rounded-2xl font-bold text-lg shadow-lg shadow-rose-200 active:scale-95 transition-transform">
              Start Game
            </button>
          </div>
        ) : (
          <div className="w-full flex flex-col h-full">
            <div className="flex-1 flex items-center justify-center">
              <div className="text-6xl font-black tracking-tight uppercase" style={{ color: currentColor }}>
                {currentWord}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pb-10">
              {colors.map((c, i) => (
                <button 
                  key={i}
                  onClick={() => handleAnswer(c.hex)}
                  className="py-6 rounded-2xl text-xl font-bold transition-transform active:scale-95 text-white"
                  style={{ backgroundColor: c.hex }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Memory Matrix Game
function MemoryMatrixGame({ onBack, onComplete }: { onBack: () => void, onComplete: (score: number) => void }) {
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'guessing' | 'gameover'>('idle');
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  
  const gridSize = 9; // 3x3

  const startLevel = (currentLevel: number) => {
    setPhase('showing');
    setPlayerSequence([]);
    const newSeq = [];
    const seqLength = Math.min(3 + Math.floor(currentLevel / 2), 7);
    for(let i = 0; i < seqLength; i++) {
        newSeq.push(Math.floor(Math.random() * gridSize));
    }
    setSequence(newSeq);

    setTimeout(() => {
        setPhase('guessing');
    }, 1000 + (seqLength * 400));
  };

  const startGame = () => {
    setScore(0);
    setLevel(1);
    setIsPlaying(true);
    startLevel(1);
  };

  const handleTileClick = (index: number) => {
    if (phase !== 'guessing') return;
    
    const newExpectedIndex = playerSequence.length;
    if (sequence[newExpectedIndex] === index) {
      const newPlayerSequence = [...playerSequence, index];
      setPlayerSequence(newPlayerSequence);
      if (newPlayerSequence.length === sequence.length) {
        setScore(s => s + (level * 10));
        setLevel(l => l + 1);
        startLevel(level + 1);
      }
    } else {
      setPhase('gameover');
      setTimeout(() => {
        setIsPlaying(false);
        onComplete(score);
      }, 1500);
    }
  };

  if (!isPlaying && phase === 'gameover') {
    return (
      <div className="flex flex-col items-center justify-center p-6 h-full text-center">
        <Trophy size={64} className="text-yellow-500 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Game Over!</h2>
        <p className="text-xl mb-6">Score: {score} (Level {level})</p>
        <div className="flex gap-4 w-full">
          <button onClick={startGame} className="bg-neutral-900 text-white flex-1 py-3 rounded-2xl font-bold">Try Again</button>
          <button onClick={onBack} className="bg-neutral-200 text-neutral-900 flex-1 py-3 rounded-2xl font-bold">Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex items-center justify-between p-5 border-b border-neutral-100">
        <button onClick={onBack} className="p-2 -ml-2 text-neutral-500 rounded-full active:bg-neutral-100">
          <ArrowLeft size={24} />
        </button>
        <div className="font-bold text-lg flex items-center gap-2">Level {level}</div>
        <div className="font-bold text-lg text-emerald-500">Score: {score}</div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {!isPlaying && phase === 'idle' ? (
          <div className="text-center">
            <Brain size={64} className="mx-auto text-emerald-500 mb-4" />
            <h2 className="text-2xl font-bold mb-4">Memory Matrix</h2>
            <p className="text-neutral-500 mb-8 max-w-[250px] mx-auto">Watch the sequence of tiles carefully and repeat it.</p>
            <button onClick={startGame} className="bg-emerald-500 text-white w-full py-4 rounded-2xl font-bold text-lg shadow-lg shadow-emerald-200 active:scale-95 transition-transform">
              Start Game
            </button>
          </div>
        ) : (
          <div className="w-full flex flex-col h-full items-center justify-center">
            <div className="text-xl font-bold text-neutral-800 mb-8">
              {phase === 'showing' ? 'Watch carefully...' : 'Your turn!'}
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: gridSize }).map((_, i) => {
                let isActive = false;
                if (phase === 'showing') {
                    // Just show all active ones momentarily (or we can animate, but simple version: highlight all that are in sequence for a bit)
                    // Better to just highlight if it's currently appearing
                    isActive = sequence.includes(i); 
                    // Actually standard memory games show one by one, 
                    // let's just make the sequence appear at once for simplicity, and they have to remember the order?
                    // Actually, let's just do a pattern match for this simple version: remember WHICH tiles lit up.
                } else if (phase === 'guessing') {
                    isActive = playerSequence.includes(i);
                } else if (phase === 'gameover') {
                    isActive = sequence.includes(i);
                }

                return (
                  <button 
                    key={i}
                    onClick={() => handleTileClick(i)}
                    className={`w-20 h-20 rounded-2xl transition-colors duration-300 ${isActive ? 'bg-emerald-500' : 'bg-neutral-100'} ${phase === 'guessing' ? 'active:scale-95' : ''}`}
                    disabled={phase !== 'guessing'}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function MindGamesHub({ onClose }: { onClose: () => void }) {
  const [activeGame, setActiveGame] = useState<'hub' | 'math' | 'colors' | 'memory'>('hub');
  const [scores, setScores] = useState({ math: 0, colors: 0, memory: 0 });

  // Load scores
  useEffect(() => {
    const saved = localStorage.getItem('mindgames_scores');
    if (saved) {
      setScores({ math: 0, colors: 0, memory: 0, ...JSON.parse(saved) });
    }
  }, []);

  const updateScore = (game: 'math' | 'colors' | 'memory', newScore: number) => {
    if (newScore > scores[game]) {
      const ns = { ...scores, [game]: newScore };
      setScores(ns);
      localStorage.setItem('mindgames_scores', JSON.stringify(ns));
    }
    setActiveGame('hub');
  };

  if (activeGame === 'math') {
    return <MathGame onBack={() => setActiveGame('hub')} onComplete={(s) => updateScore('math', s)} />;
  }

  if (activeGame === 'colors') {
    return <ColorMatchGame onBack={() => setActiveGame('hub')} onComplete={(s) => updateScore('colors', s)} />;
  }
  
  if (activeGame === 'memory') {
    return <MemoryMatrixGame onBack={() => setActiveGame('hub')} onComplete={(s) => updateScore('memory', s)} />;
  }

  return (
    <div className="flex flex-col h-full bg-neutral-50 relative">
      <div className="flex items-center justify-between p-5 bg-white border-b border-neutral-100 z-10 sticky top-0">
        <button onClick={onClose} className="p-2 -ml-2 text-neutral-500 rounded-full active:bg-neutral-100 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="font-bold text-lg">Mind Games</h1>
        <div className="w-10"></div>
      </div>

      <div className="p-5 flex-1 overflow-y-auto">
        <div className="bg-blue-600 text-white p-6 rounded-3xl mb-8 flex items-center justify-between shadow-lg shadow-blue-200">
          <div>
            <h2 className="text-2xl font-bold mb-1">Train Your Brain</h2>
            <p className="text-blue-100 text-sm">Play daily to improve cognitive function</p>
          </div>
          <Brain size={48} className="text-blue-200 opacity-50" />
        </div>

        <h3 className="font-bold text-lg mb-4">Available Games</h3>
        
        <div className="space-y-4">
          <button 
            onClick={() => setActiveGame('math')}
            className="w-full bg-white p-5 rounded-3xl shadow-sm border border-neutral-100 flex items-center text-left active:scale-[0.98] transition-transform"
          >
            <div className="bg-blue-100 text-blue-600 p-4 rounded-2xl mr-4">
              <Calculator size={28} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-lg text-neutral-900">Quick Math</h4>
              <p className="text-sm text-neutral-500 leading-snug">Test your speed & arithmetic</p>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mb-1">High Score</div>
              <div className="font-black text-lg text-neutral-800">{scores.math}</div>
            </div>
          </button>

          <button 
           onClick={() => setActiveGame('colors')}
           className="w-full bg-white p-5 rounded-3xl shadow-sm border border-neutral-100 flex items-center text-left active:scale-[0.98] transition-transform"
          >
            <div className="bg-rose-100 text-rose-500 p-4 rounded-2xl mr-4">
              <Palette size={28} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-lg text-neutral-900">Color Match</h4>
              <p className="text-sm text-neutral-500 leading-snug">The Stroop Effect challenge</p>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mb-1">High Score</div>
              <div className="font-black text-lg text-neutral-800">{scores.colors}</div>
            </div>
          </button>

          <button 
           onClick={() => setActiveGame('memory')}
           className="w-full bg-white p-5 rounded-3xl shadow-sm border border-neutral-100 flex items-center text-left active:scale-[0.98] transition-transform"
          >
            <div className="bg-emerald-100 text-emerald-500 p-4 rounded-2xl mr-4">
              <Brain size={28} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-lg text-neutral-900">Memory Matrix</h4>
              <p className="text-sm text-neutral-500 leading-snug">Remember the tile pattern</p>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mb-1">High Score</div>
              <div className="font-black text-lg text-neutral-800">{scores.memory}</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
