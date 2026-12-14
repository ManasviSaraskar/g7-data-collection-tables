import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, CheckCircle2, RotateCcw, Info } from 'lucide-react';

const ROUNDS = [
  {
    title: "Songbird Wingspan Census",
    unit: "mm",
    description: "Explorers measured 8 rescued songbirds. Sort each measurement into its class interval!",
    intervals: [
      { id: "int1", range: "10 – 19", min: 10, max: 19, color: "#4cc9f0" },
      { id: "int2", range: "20 – 29", min: 20, max: 29, color: "#f72585" },
      { id: "int3", range: "30 – 39", min: 30, max: 39, color: "#9b5de5" },
      { id: "int4", range: "40 – 49", min: 40, max: 49, color: "#ffb703" }
    ],
    values: [14, 28, 32, 21, 45, 24, 29, 11],
    lesson: "Class intervals group wide-ranging data into neat ranges! The interval 20 – 29 has the highest frequency (4), making it the modal class interval."
  },
  {
    title: "Daily Reading Time Log",
    unit: "mins",
    description: "Class 7A logged their daily reading minutes. Place each student's time into the matching interval!",
    intervals: [
      { id: "int1", range: "0 – 14", min: 0, max: 14, color: "#06d6a0" },
      { id: "int2", range: "15 – 29", min: 15, max: 29, color: "#118ab2" },
      { id: "int3", range: "30 – 44", min: 30, max: 44, color: "#ffd166" },
      { id: "int4", range: "45 – 59", min: 45, max: 59, color: "#ef476f" }
    ],
    values: [10, 25, 30, 48, 18, 5, 35, 22, 27],
    lesson: "Notice each interval covers an equal width (15 minutes). Equal class intervals ensure fair comparison across groups!"
  },
  {
    title: "Science Fair Project Scores",
    unit: "pts",
    description: "Judges awarded scores from 50 to 100 points. Sort all 9 scores into the grouped frequency table!",
    intervals: [
      { id: "int1", range: "50 – 62", min: 50, max: 62, color: "#9b5de5" },
      { id: "int2", range: "63 – 75", min: 63, max: 75, color: "#f15bb5" },
      { id: "int3", range: "76 – 88", min: 76, max: 88, color: "#fee440" },
      { id: "int4", range: "89 – 100", min: 89, max: 100, color: "#00bbf9" }
    ],
    values: [55, 78, 92, 64, 85, 88, 79, 82, 90],
    lesson: "Grouped frequency tables reveal overall patterns instantly: most students scored in the 76 – 88 points interval (5 students)!"
  }
];

export default function GroupedFrequencyAnalyzer({ onComplete, playAudio, playSfx }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const current = ROUNDS[roundIdx];

  const [groupedData, setGroupedData] = useState({});
  const [processedIdx, setProcessedIdx] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const resetRound = (idx = roundIdx) => {
    const round = ROUNDS[idx];
    const init = {};
    round.intervals.forEach(int => { init[int.id] = []; });
    setGroupedData(init);
    setProcessedIdx(0);
    setFeedback(null);
    setIsCompleted(false);
  };

  useEffect(() => {
    resetRound(roundIdx);
  }, [roundIdx]);

  const totalValues = current.values.length;
  const activeValue = processedIdx < totalValues ? current.values[processedIdx] : null;

  const handleAssignToInterval = (interval) => {
    if (activeValue === null || isCompleted) return;

    if (activeValue >= interval.min && activeValue <= interval.max) {
      setGroupedData(prev => ({
        ...prev,
        [interval.id]: [...(prev[interval.id] || []), activeValue]
      }));
      const nextIdx = processedIdx + 1;
      setProcessedIdx(nextIdx);
      setFeedback({ type: 'success', text: `✓ ${activeValue} ${current.unit} placed in ${interval.range}` });

      if (nextIdx === totalValues) {
        setIsCompleted(true);
        playSfx && playSfx("complete");
        playAudio && playAudio("correct");
      } else {
        playSfx && playSfx("place");
      }
    } else {
      setFeedback({
        type: 'error',
        text: `✗ ${activeValue} ${current.unit} is not between ${interval.min} and ${interval.max}. Pick the matching range!`
      });
      playSfx && playSfx("error");
    }
  };

  const handleAutoGroupAll = () => {
    const finalData = {};
    current.intervals.forEach(int => { finalData[int.id] = []; });
    current.values.forEach(val => {
      const matched = current.intervals.find(int => val >= int.min && val <= int.max);
      if (matched) {
        finalData[matched.id].push(val);
      }
    });
    setGroupedData(finalData);
    setProcessedIdx(totalValues);
    setIsCompleted(true);
    setFeedback(null);
    playSfx && playSfx("complete");
  };

  let maxCount = 0;
  let modalIntervalName = "";
  current.intervals.forEach(int => {
    const count = (groupedData[int.id] || []).length;
    if (count > maxCount) {
      maxCount = count;
      modalIntervalName = int.range;
    }
  });

  return (
    <div className="flex flex-col items-center w-full max-w-3xl mx-auto text-white">
      {/* Header */}
      <div className="w-full flex items-center justify-between bg-[#191b3b]/90 border border-white/15 px-5 py-3.5 rounded-2xl mb-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold font-display text-white">{current.title}</h3>
            <p className="text-xs text-white/70">Round {roundIdx + 1} of {ROUNDS.length} · {current.description}</p>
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
        <div className="w-full bg-purple-500/15 border border-purple-400/30 rounded-xl px-4 py-2.5 mb-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-purple-200">
            <Info className="w-4 h-4 text-purple-300 shrink-0" />
            <span>
              <strong>How to do it:</strong> Check the <strong>Current Value</strong> below, then click <strong>Place Here</strong> on the interval range it falls inside.
            </span>
          </div>
          <button
            onClick={handleAutoGroupAll}
            className="text-xs text-white/70 hover:text-white underline transition shrink-0"
          >
            Auto-Finish ⚡
          </button>
        </div>
      )}

      {/* Current Value Spotlight */}
      {!isCompleted && activeValue !== null && (
        <div className="w-full bg-[#1e204a]/90 border border-white/15 rounded-2xl p-4 mb-4 shadow-lg flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-amber-400/20 border border-amber-400/40 font-mono font-black text-2xl text-amber-300">
              {activeValue} <span className="text-sm font-sans text-white/80">{current.unit}</span>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-purple-300 font-bold">
                Current Value ({processedIdx + 1} of {totalValues})
              </div>
              <div className="text-sm text-white/90">Which class interval contains {activeValue} {current.unit}?</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-32 h-2 bg-black/40 rounded-full overflow-hidden border border-white/10">
              <div
                className="h-full bg-purple-400 transition-all duration-300"
                style={{ width: `${(processedIdx / totalValues) * 100}%` }}
              />
            </div>
            <span className="text-xs font-mono text-white/70">{processedIdx}/{totalValues}</span>
          </div>
        </div>
      )}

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

      {/* Grouped Frequency Table with integrated visual bars */}
      <div className="w-full bg-[#1b1d42] border border-white/15 rounded-2xl overflow-hidden shadow-2xl mb-4">
        <div className="bg-[#12142e] px-5 py-2.5 border-b border-white/10 flex items-center justify-between flex-wrap gap-2">
          <span className="font-bold text-xs uppercase tracking-wider text-white/90">
            📑 Grouped Frequency Table
          </span>
          <span className="text-xs text-amber-300 bg-amber-400/10 px-2.5 py-0.5 rounded border border-amber-400/20">
            Modal Interval: {modalIntervalName || '—'}
          </span>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-amber-300 font-bold text-xs uppercase">
              <th className="py-3 px-5">Class Interval ({current.unit})</th>
              <th className="py-3 px-5">Distribution Bar</th>
              <th className="py-3 px-4 text-right">Frequency (f)</th>
              {!isCompleted && <th className="py-3 px-5 text-right">Action</th>}
            </tr>
          </thead>
          <tbody>
            {current.intervals.map(int => {
              const items = groupedData[int.id] || [];
              const percentage = (items.length / totalValues) * 100;
              return (
                <tr key={int.id} className="border-b border-white/5 hover:bg-white/5 transition">
                  <td className="py-3.5 px-5 font-bold text-white text-sm whitespace-nowrap">
                    {int.range}
                  </td>
                  <td className="py-3.5 px-5 min-w-[160px]">
                    <div className="w-full h-3.5 bg-black/40 rounded-full overflow-hidden border border-white/10">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: int.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                      />
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-lg text-amber-300">
                    {items.length}
                  </td>
                  {!isCompleted && (
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => handleAssignToInterval(int)}
                        className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-white/10 hover:bg-purple-500 text-white border border-white/20 hover:border-purple-300 transition shadow-sm"
                      >
                        Place Here
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
            <tr className="bg-white/5 font-bold text-sm border-t border-white/10">
              <td className="py-3.5 px-5 text-amber-300">Total (Σ f)</td>
              <td className="py-3.5 px-5 text-white/50 text-xs">Equal class widths</td>
              <td className="py-3.5 px-4 text-right font-mono font-bold text-xl text-amber-300">
                {Object.values(groupedData).reduce((sum, arr) => sum + arr.length, 0)} / {totalValues}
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
            className="w-full bg-gradient-to-r from-purple-950/80 to-[#1e1338]/90 border border-purple-500/40 rounded-2xl p-5 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-500/50 flex items-center justify-center text-purple-400 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-black text-purple-300 font-display mb-1">
                  Grouped Table Complete!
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
                      className="btn btn-primary btn-sm px-5 py-2 font-bold bg-gradient-to-r from-purple-400 to-amber-400 text-black border-none"
                    >
                      Next Station: Tally & Frequency →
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
