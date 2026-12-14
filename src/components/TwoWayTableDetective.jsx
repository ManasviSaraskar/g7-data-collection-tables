import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Table, CheckCircle2, RotateCcw, Search, Sparkles, Lightbulb, Info } from 'lucide-react';

const SCENARIOS = [
  {
    title: "Sports Day Preference Matrix",
    context: "Find the missing (?) values using the Row Totals and Column Totals.",
    rowLabels: ["Grade 6", "Grade 7"],
    colLabels: ["Soccer ⚽", "Basketball 🏀"],
    cells: [
      [
        { correct: 18, isHidden: false },
        { correct: 12, isHidden: true, hint: "Row Total (30) − Soccer (18) = ?" }
      ],
      [
        { correct: 14, isHidden: true, hint: "Column Total (32) − Grade 6 Soccer (18) = ?" },
        { correct: 16, isHidden: false }
      ]
    ],
    rowTotals: [30, 30],
    colTotals: [32, 28],
    grandTotal: 60,
    lesson: "Two-way tables let you check answers in two directions: row totals add across, and column totals add down. Both equal the Grand Total (60)!"
  },
  {
    title: "Community Pet Survey",
    context: "Use the Row Totals and Column Totals to solve all 3 missing (?) cells.",
    rowLabels: ["House 🏡", "Apartment 🏢"],
    colLabels: ["Dogs 🐶", "Cats 🐱", "Birds 🦜"],
    cells: [
      [
        { correct: 24, isHidden: false },
        { correct: 16, isHidden: true, hint: "Row Total (50) − Dogs (24) − Birds (10) = ?" },
        { correct: 10, isHidden: false }
      ],
      [
        { correct: 11, isHidden: true, hint: "Column Total (35) − House Dogs (24) = ?" },
        { correct: 25, isHidden: false },
        { correct: 14, isHidden: true, hint: "Column Total (24) − House Birds (10) = ?" }
      ]
    ],
    rowTotals: [50, 50],
    colTotals: [35, 41, 24],
    grandTotal: 100,
    lesson: "Apartment residents prefer Cats (25) over Dogs (11), whereas House owners prefer Dogs (24). Two-way tables reveal relationships between two categories!"
  },
  {
    title: "Daily Commute to Academy",
    context: "Complete the 3 missing (?) entries using the Row Totals and Column Totals.",
    rowLabels: ["Junior 🎒", "Senior 🎓"],
    colLabels: ["Walk 🚶", "Cycle 🚲", "Bus 🚌"],
    cells: [
      [
        { correct: 15, isHidden: true, hint: "Column Total (25) − Senior Walk (10) = ?" },
        { correct: 20, isHidden: false },
        { correct: 25, isHidden: true, hint: "Row Total (60) − Walk (15) − Cycle (20) = ?" }
      ],
      [
        { correct: 10, isHidden: false },
        { correct: 35, isHidden: true, hint: "Column Total (55) − Junior Cycle (20) = ?" },
        { correct: 15, isHidden: false }
      ]
    ],
    rowTotals: [60, 60],
    colTotals: [25, 55, 40],
    grandTotal: 120,
    lesson: "Cycling was the most popular transport method overall (55 students). You solved all missing cells with two-way cross-tabulation!"
  }
];

const findNextHiddenCell = (scenario, entries) => {
  for (let r = 0; r < scenario.cells.length; r++) {
    for (let c = 0; c < scenario.cells[r].length; c++) {
      const cell = scenario.cells[r][c];
      if (cell.isHidden && entries[`${r}-${c}`] !== cell.correct) {
        return { r, c };
      }
    }
  }
  return null;
};

export default function TwoWayTableDetective({ onComplete, playAudio, playSfx }) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const current = SCENARIOS[scenarioIdx];

  const [userEntries, setUserEntries] = useState({});
  const [activeCell, setActiveCell] = useState(() => findNextHiddenCell(SCENARIOS[0], {}));
  const [isCompleted, setIsCompleted] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const resetScenario = (idx = scenarioIdx) => {
    const scenario = SCENARIOS[idx];
    setUserEntries({});
    setActiveCell(findNextHiddenCell(scenario, {}));
    setIsCompleted(false);
    setFeedback(null);
  };

  useEffect(() => {
    resetScenario(scenarioIdx);
  }, [scenarioIdx]);

  const handleSelectOption = (num) => {
    if (!activeCell || isCompleted) return;
    const { r, c } = activeCell;
    const cell = current.cells[r][c];

    if (num === cell.correct) {
      const nextEntries = { ...userEntries, [`${r}-${c}`]: num };
      setUserEntries(nextEntries);
      const nextCell = findNextHiddenCell(current, nextEntries);
      setActiveCell(nextCell);
      setFeedback({ type: 'success', text: `✓ Correct! Value is ${num}.` });
      if (!nextCell) {
        setIsCompleted(true);
        playSfx && playSfx("complete");
        playAudio && playAudio("correct");
      } else {
        playSfx && playSfx("place");
      }
    } else {
      setFeedback({ type: 'error', text: `✗ ${num} doesn't balance the row or column total. Check the hint and try again!` });
      playSfx && playSfx("error");
    }
  };

  const handleAutoSolve = () => {
    const solved = {};
    current.cells.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (cell.isHidden) {
          solved[`${r}-${c}`] = cell.correct;
        }
      });
    });
    setUserEntries(solved);
    setActiveCell(null);
    setIsCompleted(true);
    setFeedback(null);
    playSfx && playSfx("complete");
  };

  // Deterministic 4 candidate options per cell so options never jump on re-render
  const cellOptions = useMemo(() => {
    if (!activeCell) return [];
    const correct = current.cells[activeCell.r][activeCell.c].correct;
    const candidates = [correct, correct - 4, correct + 2, correct + 5]
      .map(v => (v < 1 ? correct + 8 : v));
    const unique = Array.from(new Set(candidates));
    let pad = 1;
    while (unique.length < 4) {
      const val = correct + pad * 3;
      if (!unique.includes(val)) unique.push(val);
      pad++;
    }
    return unique.slice(0, 4).sort((a, b) => a - b);
  }, [scenarioIdx, activeCell?.r, activeCell?.c]);

  return (
    <div className="flex flex-col items-center w-full max-w-3xl mx-auto text-white">
      {/* Header */}
      <div className="w-full flex items-center justify-between bg-[#191b3b]/90 border border-white/15 px-5 py-3.5 rounded-2xl mb-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300">
            <Table className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold font-display text-white">{current.title}</h3>
            <p className="text-xs text-white/70">Mystery {scenarioIdx + 1} of {SCENARIOS.length} · {current.context}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {SCENARIOS.map((_, i) => (
            <div
              key={i}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                i === scenarioIdx ? 'bg-amber-400 scale-125' : i < scenarioIdx ? 'bg-emerald-400' : 'bg-white/20'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Clear Instruction Banner */}
      {!isCompleted && (
        <div className="w-full bg-blue-500/15 border border-blue-400/30 rounded-xl px-4 py-2.5 mb-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-blue-200">
            <Info className="w-4 h-4 text-blue-300 shrink-0" />
            <span>
              <strong>How to do it:</strong> Use the Row Total or Column Total to solve the highlighted <strong>?</strong> cell, then pick the answer below.
            </span>
          </div>
          <button
            onClick={handleAutoSolve}
            className="text-xs text-white/70 hover:text-white underline transition shrink-0"
          >
            Auto-Solve ⚡
          </button>
        </div>
      )}

      {/* Two-Way Table Matrix */}
      <div className="w-full bg-[#1b1d42] border border-white/15 rounded-2xl overflow-hidden shadow-2xl mb-4">
        <div className="bg-[#12142e] px-5 py-2.5 border-b border-white/10 flex items-center justify-between">
          <span className="font-bold text-xs uppercase tracking-wider text-white/90">
            🧩 Two-Way Table
          </span>
          <span className="text-xs text-white/60">
            Row Sums = Column Sums = Grand Total
          </span>
        </div>

        <div className="overflow-x-auto p-4">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr>
                <th className="py-2.5 px-4 text-left font-bold text-xs uppercase text-white/60 bg-white/5 border border-white/10">
                  Category
                </th>
                {current.colLabels.map((col, cIdx) => (
                  <th
                    key={cIdx}
                    className={`py-2.5 px-4 font-bold text-sm border border-white/10 ${
                      activeCell?.c === cIdx ? 'text-amber-200 bg-amber-400/15' : 'text-amber-300 bg-white/5'
                    }`}
                  >
                    {col}
                  </th>
                ))}
                <th className="py-2.5 px-4 font-bold text-sm text-emerald-400 bg-white/10 border border-white/10">
                  Row Total
                </th>
              </tr>
            </thead>
            <tbody>
              {current.rowLabels.map((rowLabel, rIdx) => {
                const isRowActive = activeCell?.r === rIdx;
                return (
                  <tr key={rIdx}>
                    <td className={`py-3.5 px-4 text-left font-bold text-white text-sm border border-white/10 ${
                      isRowActive ? 'bg-amber-400/15' : 'bg-white/5'
                    }`}>
                      {rowLabel}
                    </td>

                    {current.cells[rIdx].map((cell, cIdx) => {
                      const key = `${rIdx}-${cIdx}`;
                      const isSolved = userEntries[key] === cell.correct;
                      const isSelected = activeCell?.r === rIdx && activeCell?.c === cIdx;
                      const isHighlighted = !isSelected && (isRowActive || activeCell?.c === cIdx);

                      if (!cell.isHidden) {
                        return (
                          <td
                            key={cIdx}
                            className={`py-3.5 px-4 font-mono font-bold text-xl text-white/90 border border-white/10 ${
                              isHighlighted ? 'bg-amber-400/10' : 'bg-white/5'
                            }`}
                          >
                            {cell.correct}
                          </td>
                        );
                      }

                      return (
                        <td key={cIdx} className="py-2.5 px-3 border border-white/10 bg-black/20">
                          {isSolved ? (
                            <motion.div
                              initial={{ scale: 0.85 }}
                              animate={{ scale: 1 }}
                              className="font-mono font-bold text-xl text-emerald-400 bg-emerald-500/20 py-1.5 px-3 rounded-lg border border-emerald-400/50 flex items-center justify-center gap-1.5"
                            >
                              <span>{cell.correct}</span>
                              <span className="text-xs text-emerald-300">✓</span>
                            </motion.div>
                          ) : (
                            <button
                              onClick={() => {
                                setActiveCell({ r: rIdx, c: cIdx });
                                setFeedback(null);
                                playSfx && playSfx("select");
                              }}
                              className={`w-full py-2 px-3 rounded-lg font-mono font-bold text-lg transition-all flex items-center justify-center gap-1 ${
                                isSelected
                                  ? 'bg-amber-400 text-black border-2 border-amber-200 shadow-[0_0_15px_rgba(255,193,7,0.5)]'
                                  : 'bg-white/10 hover:bg-amber-400/20 text-amber-300 border border-dashed border-amber-400/50'
                              }`}
                            >
                              <span>?</span>
                              <Search className="w-3.5 h-3.5 opacity-70" />
                            </button>
                          )}
                        </td>
                      );
                    })}

                    <td className={`py-3.5 px-4 font-mono font-bold text-xl text-emerald-300 border border-white/10 ${
                      isRowActive ? 'bg-emerald-500/20' : 'bg-white/10'
                    }`}>
                      {current.rowTotals[rIdx]}
                    </td>
                  </tr>
                );
              })}

              <tr>
                <td className="py-3.5 px-4 text-left font-bold text-sm text-amber-400 bg-white/10 border border-white/10">
                  Column Total
                </td>
                {current.colTotals.map((tot, cIdx) => (
                  <td
                    key={cIdx}
                    className={`py-3.5 px-4 font-mono font-bold text-xl text-amber-300 border border-white/10 ${
                      activeCell?.c === cIdx ? 'bg-amber-400/20' : 'bg-white/10'
                    }`}
                  >
                    {tot}
                  </td>
                ))}
                <td className="py-3.5 px-4 font-mono font-black text-2xl text-amber-300 bg-amber-400/20 border-2 border-amber-400">
                  {current.grandTotal}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Cell Solver Panel */}
      <AnimatePresence>
        {activeCell && !isCompleted && (
          <motion.div
            key={`${scenarioIdx}-${activeCell.r}-${activeCell.c}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="w-full bg-[#201d4a] border border-amber-400/40 rounded-2xl p-4 mb-4 shadow-2xl"
          >
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-400 shrink-0" />
                <h4 className="font-bold text-white text-sm">
                  Solving: {current.rowLabels[activeCell.r]} × {current.colLabels[activeCell.c]}
                </h4>
              </div>
              <span className="text-xs bg-amber-400/20 text-amber-200 px-2.5 py-1 rounded-lg border border-amber-400/30 font-semibold">
                Hint: {current.cells[activeCell.r][activeCell.c].hint}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              {cellOptions.map(opt => (
                <button
                  key={opt}
                  onClick={() => handleSelectOption(opt)}
                  className="px-6 py-2.5 rounded-xl font-mono font-bold text-xl bg-white/10 hover:bg-amber-400 hover:text-black border border-white/20 transition-all shadow-md min-w-[76px]"
                >
                  {opt}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feedback */}
      {feedback && (
        <div className={`w-full mb-4 text-sm font-semibold px-4 py-2 rounded-xl border ${
          feedback.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
        }`}>
          {feedback.text}
        </div>
      )}

      {/* Completion Card */}
      <AnimatePresence>
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="w-full bg-gradient-to-r from-blue-950/80 to-[#101b3b]/90 border border-blue-500/40 rounded-2xl p-5 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-blue-500/20 border border-blue-500/50 flex items-center justify-center text-blue-400 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-black text-blue-300 font-display mb-1 flex items-center gap-2">
                  <span>Two-Way Matrix Solved!</span>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </h4>
                <p className="text-white/90 text-sm leading-relaxed mb-4">
                  {current.lesson}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  {scenarioIdx < SCENARIOS.length - 1 ? (
                    <button
                      onClick={() => setScenarioIdx(s => s + 1)}
                      className="btn btn-primary btn-sm px-5 py-2 font-bold"
                    >
                      Next Mystery →
                    </button>
                  ) : (
                    <button
                      onClick={onComplete}
                      className="btn btn-primary btn-sm px-5 py-2 font-bold bg-gradient-to-r from-blue-400 to-amber-400 text-black border-none"
                    >
                      Next Station: Grouped Tables →
                    </button>
                  )}
                  <button
                    onClick={() => resetScenario(scenarioIdx)}
                    className="btn btn-outline btn-sm text-xs flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retry Mystery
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
