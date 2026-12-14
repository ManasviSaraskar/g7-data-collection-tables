import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipboardList, CheckCircle2, RotateCcw, Sparkles, Info } from 'lucide-react';

const ROUNDS = [
  {
    title: "Canteen Snack Survey",
    context: "Maya surveyed 9 students about their favorite snack. Tally each vote into the table!",
    categories: [
      { id: "apple", label: "Apples", icon: "🍎" },
      { id: "banana", label: "Bananas", icon: "🍌" },
      { id: "carrot", label: "Carrots", icon: "🥕" }
    ],
    rawData: [
      "apple", "banana", "banana", "carrot", "apple",
      "banana", "banana", "apple", "banana"
    ],
    lesson: "Notice how tallying in groups of 5 (卌) makes counting fast and error-free! Bananas had the highest frequency (5)."
  },
  {
    title: "School Mascot Election",
    context: "The Student Council collected 10 votes for the new school mascot. Add each vote to the tally table!",
    categories: [
      { id: "lion", label: "Brave Lion", icon: "🦁" },
      { id: "eagle", label: "Swift Eagle", icon: "🦅" },
      { id: "dolphin", label: "Clever Dolphin", icon: "🐬" }
    ],
    rawData: [
      "lion", "eagle", "lion", "dolphin", "lion",
      "eagle", "lion", "lion", "eagle", "lion"
    ],
    lesson: "Brave Lion received 6 votes (卌 |), Swift Eagle had 3 votes (|||), and Clever Dolphin had 1 vote (|). Total = 10 votes!"
  },
  {
    title: "Eco-Club Recycling Drive",
    context: "Volunteers logged 10 recycled items. Tally each item into the frequency table!",
    categories: [
      { id: "paper", label: "Paper", icon: "📰" },
      { id: "can", label: "Metal Cans", icon: "🥫" },
      { id: "bottle", label: "Plastic Bottles", icon: "🧴" }
    ],
    rawData: [
      "bottle", "paper", "can", "bottle", "paper",
      "bottle", "can", "bottle", "paper", "bottle"
    ],
    lesson: "Plastic Bottles had the highest frequency at 5 (卌)! The sum of all frequencies equals the total items collected: Σ f = 10."
  }
];

export default function TallyFrequencyTracker({ onComplete, playAudio, playSfx }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const current = ROUNDS[roundIdx];

  const [tallied, setTallied] = useState({});
  const [processedIdx, setProcessedIdx] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const resetRound = (idx = roundIdx) => {
    const round = ROUNDS[idx];
    const initial = {};
    round.categories.forEach(c => { initial[c.id] = 0; });
    setTallied(initial);
    setProcessedIdx(0);
    setFeedback(null);
    setIsCompleted(false);
  };

  useEffect(() => {
    resetRound(roundIdx);
  }, [roundIdx]);

  const totalRaw = current.rawData.length;
  const currentItem = processedIdx < totalRaw ? current.rawData[processedIdx] : null;
  const currentCategoryObj = currentItem ? current.categories.find(c => c.id === currentItem) : null;

  const handleTally = (categoryId) => {
    if (isCompleted || processedIdx >= totalRaw) return;

    if (currentItem === categoryId) {
      const nextCount = (tallied[categoryId] || 0) + 1;
      setTallied(prev => ({ ...prev, [categoryId]: nextCount }));
      setProcessedIdx(p => p + 1);
      setFeedback(null);

      if (processedIdx + 1 === totalRaw) {
        setIsCompleted(true);
        playSfx && playSfx("complete");
        playAudio && playAudio("correct");
      } else {
        playSfx && playSfx("tally");
      }
    } else {
      const clickedCat = current.categories.find(c => c.id === categoryId);
      setFeedback(`Oops! You clicked ${clickedCat?.label}, but the current vote is ${currentCategoryObj?.icon} ${currentCategoryObj?.label}.`);
      playSfx && playSfx("error");
    }
  };

  const handleAutoFillRemaining = () => {
    const finalCounts = {};
    current.categories.forEach(c => { finalCounts[c.id] = 0; });
    current.rawData.forEach(item => {
      finalCounts[item] = (finalCounts[item] || 0) + 1;
    });
    setTallied(finalCounts);
    setProcessedIdx(totalRaw);
    setFeedback(null);
    setIsCompleted(true);
    playSfx && playSfx("complete");
  };

  const renderTallyMarks = (count) => {
    if (count === 0) {
      return <span className="text-white/30 italic text-sm">—</span>;
    }
    const bundles = Math.floor(count / 5);
    const remainder = count % 5;
    const elements = [];

    for (let b = 0; b < bundles; b++) {
      elements.push(
        <span key={`b-${b}`} className="inline-block font-mono font-bold px-2 py-0.5 rounded bg-white/10 text-amber-300 text-lg border border-amber-300/30">
          卌
        </span>
      );
    }

    if (remainder > 0) {
      elements.push(
        <span key="rem" className="inline-block font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-white/10 text-amber-300 text-lg border border-amber-300/30">
          {"|".repeat(remainder)}
        </span>
      );
    }

    return <div className="flex flex-wrap items-center gap-1.5">{elements}</div>;
  };

  return (
    <div className="flex flex-col items-center w-full max-w-3xl mx-auto text-white">
      {/* Header */}
      <div className="w-full flex items-center justify-between bg-[#191b3b]/90 border border-white/15 px-5 py-3.5 rounded-2xl mb-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold font-display text-white">{current.title}</h3>
            <p className="text-xs text-white/70">Round {roundIdx + 1} of {ROUNDS.length} · {current.context}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {ROUNDS.map((_, i) => (
            <div
              key={i}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                i === roundIdx ? 'bg-amber-400 scale-125' : i < roundIdx ? 'bg-emerald-400' : 'bg-white/20'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Clear Instruction Banner */}
      {!isCompleted && (
        <div className="w-full bg-amber-400/10 border border-amber-400/30 rounded-xl px-4 py-2.5 mb-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-amber-200">
            <Info className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>How to do it:</strong> Look at the <strong>Current Vote</strong> below, then click <strong>+1 Tally</strong> on the matching row in the table.
            </span>
          </div>
          <button
            onClick={handleAutoFillRemaining}
            className="text-xs text-white/70 hover:text-white underline transition shrink-0"
          >
            Auto-Finish ⚡
          </button>
        </div>
      )}

      {/* Current Vote Spotlight */}
      {!isCompleted && currentCategoryObj && (
        <div className="w-full bg-[#1e204a]/90 border border-white/15 rounded-2xl p-4 mb-4 shadow-lg flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-3xl">
              {currentCategoryObj.icon}
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-amber-300 font-bold">
                Current Vote ({processedIdx + 1} of {totalRaw})
              </div>
              <div className="text-xl font-bold text-white">{currentCategoryObj.label}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-32 h-2 bg-black/40 rounded-full overflow-hidden border border-white/10">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${(processedIdx / totalRaw) * 100}%` }}
              />
            </div>
            <span className="text-xs font-mono text-white/70">{processedIdx}/{totalRaw}</span>
          </div>
        </div>
      )}

      {/* Error feedback if misclicked */}
      {feedback && (
        <div className="w-full mb-4 text-sm font-semibold px-4 py-2.5 rounded-xl border bg-rose-500/15 border-rose-500/40 text-rose-200">
          {feedback}
        </div>
      )}

      {/* Interactive Frequency Table */}
      <div className="w-full bg-[#1b1d42] border border-white/15 rounded-2xl overflow-hidden shadow-2xl mb-4">
        <div className="bg-[#12142e] px-5 py-2.5 border-b border-white/10 flex items-center justify-between">
          <span className="font-bold text-xs uppercase tracking-wider text-white/90">
            📊 Frequency Table (卌 = 5)
          </span>
          <span className="text-xs text-white/60">
            Click +1 Tally on the matching category
          </span>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-amber-300 font-bold text-xs uppercase">
              <th className="py-3 px-5">Category</th>
              <th className="py-3 px-5">Tally Marks</th>
              <th className="py-3 px-4 text-right">Frequency (f)</th>
              {!isCompleted && <th className="py-3 px-5 text-right">Action</th>}
            </tr>
          </thead>
          <tbody>
            {current.categories.map(c => {
              const count = tallied[c.id] || 0;
              return (
                <tr key={c.id} className="border-b border-white/5 hover:bg-white/5 transition">
                  <td className="py-3.5 px-5 font-semibold">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{c.icon}</span>
                      <span className="text-white text-base">{c.label}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 min-w-[140px]">
                    {renderTallyMarks(count)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-xl text-amber-300">
                    {count}
                  </td>
                  {!isCompleted && (
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => handleTally(c.id)}
                        className="px-3.5 py-1.5 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-black transition shadow-sm"
                      >
                        +1 Tally
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
            <tr className="bg-amber-400/10 font-bold text-sm border-t border-amber-400/30">
              <td className="py-3.5 px-5 text-amber-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Total (Σ f)</span>
              </td>
              <td className="py-3.5 px-5 text-white/60 text-xs">Sum of all votes</td>
              <td className="py-3.5 px-4 text-right font-mono font-bold text-xl text-amber-300">
                {Object.values(tallied).reduce((a, b) => a + b, 0)} / {totalRaw}
              </td>
              {!isCompleted && <td />}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Completion Card */}
      <AnimatePresence>
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="w-full bg-gradient-to-r from-emerald-950/80 to-[#122822]/90 border border-emerald-500/40 rounded-2xl p-5 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-black text-emerald-300 font-display mb-1">
                  Table Complete!
                </h4>
                <p className="text-white/90 text-sm leading-relaxed mb-4">
                  {current.lesson}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  {roundIdx < ROUNDS.length - 1 ? (
                    <button
                      onClick={() => setRoundIdx(r => r + 1)}
                      className="btn btn-primary btn-sm px-5 py-2 font-bold"
                    >
                      Next Scenario →
                    </button>
                  ) : (
                    <button
                      onClick={onComplete}
                      className="btn btn-primary btn-sm px-5 py-2 font-bold bg-gradient-to-r from-amber-400 to-emerald-400 text-black border-none"
                    >
                      Complete Simulations & Test Skills! 🏆
                    </button>
                  )}
                  <button
                    onClick={() => resetRound(roundIdx)}
                    className="btn btn-outline btn-sm text-xs flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retry Round
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
