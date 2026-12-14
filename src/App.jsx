import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TallyFrequencyTracker from './components/TallyFrequencyTracker';
import GroupedFrequencyAnalyzer from './components/GroupedFrequencyAnalyzer';
import TwoWayTableDetective from './components/TwoWayTableDetective';
import { Volume2, VolumeX } from 'lucide-react';
import { playSimulationSfx } from './utils/sfx';

// Global audio tracking variables
let currentAudio = null;
let isAudioMuted = false;
let lastPlayedFileKey = null;

const playAudio = (fileKey) => {
  lastPlayedFileKey = fileKey;
  if (isAudioMuted) return;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  currentAudio = new Audio(`/audio/${fileKey}.mp3`);
  currentAudio.play().catch(e => console.log('Audio play blocked:', e));
};

const stopAudio = () => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
};

const playSfx = (kind) => {
  if (isAudioMuted) return;
  playSimulationSfx(kind);
};

const PHASES = ["welcome", "wonder", "story", "simulate", "play", "reflect"];

const STATIC_QUESTIONS = [
  {
    id: "q1",
    prompt: "What is 'raw data'?",
    options: ["Data that hasn't been organized or processed yet", "Data that has already been charted and graphed", "Data that contains only negative numbers"],
    correctAnswer: "Data that hasn't been organized or processed yet"
  },
  {
    id: "q2",
    prompt: "In a tally chart, how many counts does a bundle with four vertical marks and one diagonal slash (卌) represent?",
    options: ["4", "5", "6"],
    correctAnswer: "5"
  },
  {
    id: "q3",
    prompt: "If a tally chart shows three bundles of 5 plus two single tally marks, what is the frequency?",
    options: ["15", "17", "12"],
    correctAnswer: "17"
  },
  {
    id: "q4",
    prompt: "What does 'frequency' mean in a frequency table?",
    options: ["The number of times a data value or category occurs", "The average of all values collected", "The highest possible number in the survey"],
    correctAnswer: "The number of times a data value or category occurs"
  },
  {
    id: "q5",
    prompt: "A frequency table shows: Apples = 8, Bananas = 14, Oranges = 6. What is the total frequency (Σ f)?",
    options: ["26", "28", "24"],
    correctAnswer: "28"
  },
  {
    id: "q6",
    prompt: "In the same table (Apples = 8, Bananas = 14, Oranges = 6), which fruit is the mode (most frequent)?",
    options: ["Apples", "Bananas", "Oranges"],
    correctAnswer: "Bananas"
  },
  {
    id: "q7",
    prompt: "A survey asked 30 students about pets. Dogs = 12, Cats = 10, Fish = ? What is the frequency of Fish?",
    options: ["8", "10", "6"],
    correctAnswer: "8"
  },
  {
    id: "q8",
    prompt: "Which of the following is an example of discrete data (counted in whole numbers)?",
    options: ["Number of books in a student's backpack", "Temperature of water in degrees Celsius", "Time taken to complete a 100-meter sprint"],
    correctAnswer: "Number of books in a student's backpack"
  },
  {
    id: "q9",
    prompt: "Which of the following is an example of continuous data (can take any decimal or fractional value)?",
    options: ["Number of students absent today", "Height of a growing sunflower plant", "Number of bicycles parked outside"],
    correctAnswer: "Height of a growing sunflower plant"
  },
  {
    id: "q10",
    prompt: "Why do we use grouped frequency tables when dealing with large sets of continuous data?",
    options: ["To make large ranges of data easier to organize and interpret", "To change the original data numbers into smaller values", "To make the data table as long as possible"],
    correctAnswer: "To make large ranges of data easier to organize and interpret"
  },
  {
    id: "q11",
    prompt: "In the class interval 20 – 29, what is the lower class limit?",
    options: ["20", "29", "24.5"],
    correctAnswer: "20"
  },
  {
    id: "q12",
    prompt: "In the class interval 10 – 19 for whole numbers inclusive, how many possible whole number values are included?",
    options: ["9", "10", "11"],
    correctAnswer: "10"
  },
  {
    id: "q13",
    prompt: "What is the primary purpose of a Two-Way Table (contingency table)?",
    options: ["Displaying and comparing data for two categorical variables at once", "Multiplying two columns of numbers together", "Showing only a single list of numbers without categories"],
    correctAnswer: "Displaying and comparing data for two categorical variables at once"
  },
  {
    id: "q14",
    prompt: "In a Two-Way Table, what must the sum of all row totals equal?",
    options: ["The sum of all column totals (the Grand Total)", "Always zero", "Always exactly 100"],
    correctAnswer: "The sum of all column totals (the Grand Total)"
  },
  {
    id: "q15",
    prompt: "In a survey of 40 students: 25 like Art and the rest like Music. How many students like Music?",
    options: ["15", "20", "10"],
    correctAnswer: "15"
  },
  {
    id: "q16",
    prompt: "A two-way table shows: Grade 7 Boys = 14, Grade 7 Girls = 16. What is the total number of Grade 7 students?",
    options: ["28", "30", "32"],
    correctAnswer: "30"
  },
  {
    id: "q17",
    prompt: "In a two-way table row with Total = 50: Bus = 22, Walk = 18, Car = ? What is the missing Car value?",
    options: ["10", "12", "8"],
    correctAnswer: "10"
  },
  {
    id: "q18",
    prompt: "What is 'primary data'?",
    options: ["Data you collect yourself firsthand through surveys or experiments", "Data you found secondhand in an old encyclopedia", "Data that was collected with measurement errors"],
    correctAnswer: "Data you collect yourself firsthand through surveys or experiments"
  },
  {
    id: "q19",
    prompt: "Which data collection method is best for finding out student opinions on school lunch choices?",
    options: ["Distributing a structured survey / questionnaire", "Measuring students' heights with a ruler", "Guessing without asking anyone"],
    correctAnswer: "Distributing a structured survey / questionnaire"
  },
  {
    id: "q20",
    prompt: "A frequency table shows 5 students out of 25 walk to school. What fraction of students walk?",
    options: ["1/5", "1/4", "1/10"],
    correctAnswer: "1/5"
  }
];

export default function App() {
  useEffect(() => {
    // Preload heavy story images
    const imagesToPreload = ["/story1.png", "/story2.png", "/story3.png"];
    imagesToPreload.forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const [phase, setPhase] = useState("welcome");
  const [muted, setMuted] = useState(false);
  const [playScore, setPlayScore] = useState({ correct: 0, total: 20, xp: 0 });

  const phaseIndex = PHASES.indexOf(phase);

  const handleNext = () => {
    if (phaseIndex < PHASES.length - 1) {
      setPhase(PHASES[phaseIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (phaseIndex > 0) {
      setPhase(PHASES[phaseIndex - 1]);
    }
  };

  const toggleMute = () => {
    isAudioMuted = !isAudioMuted;
    setMuted(isAudioMuted);
    if (isAudioMuted) {
      stopAudio();
    } else {
      if (lastPlayedFileKey) {
        if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; }
        currentAudio = new Audio(`/audio/${lastPlayedFileKey}.mp3`);
        currentAudio.play().catch(e => console.log(e));
      }
    }
  };

  useEffect(() => {
    return () => stopAudio();
  }, [phase]);

  return (
    <>
      <div className="floating-numbers">
        <div className="floating-number" style={{ top: '10%', left: '10%', animationDelay: '0s' }}>{'📊'}</div>
        <div className="floating-number" style={{ top: '30%', right: '20%', animationDelay: '2s' }}>{'📋'}</div>
        <div className="floating-number" style={{ bottom: '20%', left: '30%', animationDelay: '4s' }}>{'卌'}</div>
        <div className="floating-number" style={{ bottom: '40%', right: '10%', animationDelay: '6s' }}>{'📈'}</div>
      </div>

      <div className="app-container">
        {/* Audio Mute Button */}
        <button
          onClick={toggleMute}
          className="audio-toggle-btn"
          aria-label="Toggle audio mute"
        >
          {muted ? <VolumeX className="w-6 h-6 text-red-400" /> : <Volume2 className="w-6 h-6 text-white" />}
        </button>

        {/* Home Button */}
        {phase !== "welcome" && (
          <button className="home-btn" onClick={() => { stopAudio(); setPhase("welcome"); }}>
            🏠 Home
          </button>
        )}

        {/* Journey Progress Bar */}
        {phase !== "welcome" && (
          <div className="journey-bar">
            {[
              { id: "wonder", label: "Wonder", icon: "🔍" },
              { id: "story", label: "Story", icon: "📖" },
              { id: "simulate", label: "Simulate", icon: "🧪" },
              { id: "play", label: "Practice", icon: "🎮" },
              { id: "reflect", label: "Reflect", icon: "📓" }
            ].map((step, idx) => {
              const isActive = phase === step.id;
              const isPast = PHASES.indexOf(phase) > PHASES.indexOf(step.id);
              return (
                <div key={step.id} className="journey-step-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isPast ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isPast ? '✓' : step.icon}</div>
                    <div className="journey-step-label">{step.label}</div>
                  </div>
                  {idx < 4 && (
                    <div className={`journey-connector ${PHASES.indexOf(phase) > PHASES.indexOf(step.id) ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Main app content frame */}
        <AnimatePresence mode="wait">
          {phase === "welcome" && <WelcomeScreen onStart={handleNext} />}
          {phase === "wonder" && <WonderPhase onNext={handleNext} onBack={() => setPhase("welcome")} />}
          {phase === "story" && <StoryPhase onNext={handleNext} onBack={() => setPhase("wonder")} />}
          {phase === "simulate" && <SimulatePhase onNext={handleNext} onBack={() => setPhase("story")} />}
          {phase === "play" && <PracticePhase onComplete={(results) => { setPlayScore(results); handleNext(); }} onBack={() => setPhase("simulate")} />}
          {phase === "reflect" && <ReflectPhase score={playScore} onRestart={() => setPhase("welcome")} onBack={() => setPhase("play")} />}
        </AnimatePresence>
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                WELCOME SCREEN                              */
/* -------------------------------------------------------------------------- */
function WelcomeScreen({ onStart }) {
  const [learningStarted, setLearningStarted] = useState(false);

  return (
    <div className="intro-screen">
      <div className="intro-badge">✨ · Grade 7 Maths</div>
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Data Collection & Tables</span>{' '}
        <span style={{ color: 'var(--text-primary)' }}>- Organising Our World</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: 4, fontFamily: 'var(--font-display)' }}>
        Lesson: Collect Raw Data, Master Tally Charts, Grouped Frequency Distributions, and Two-Way Tables
      </p>

      <div className="mascot-container">
        <div className="mascot">📊</div>
        <div className="speech-bubble">
          Let's discover the hidden power of data! 📋
        </div>
      </div>

      <p className="intro-desc">
        Step into the <strong style={{ color: 'var(--gold)' }}>Data Lab</strong> and uncover how tables transform messy chaos into crystal-clear insights!
      </p>

      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {[
            { icon: "🔍", label: "Wonder", desc: "Chaos into Clarity" },
            { icon: "📖", label: "Story", desc: "Real-life data cases" },
            { icon: "🧪", label: "Simulate", desc: "Interactive sandbox" },
            { icon: "🎮", label: "Practice", desc: "20 Quiz challenges" },
            { icon: "📓", label: "Reflect", desc: "Data insights log" }
          ].map((p, i, arr) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < arr.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {!learningStarted ? (
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          onClick={() => { stopAudio(); playAudio("welcome"); setLearningStarted(true); }}
        >
          Start Learning
        </button>
      ) : (
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          style={{ marginTop: '20px' }}
          onClick={() => { stopAudio(); onStart(); }}
        >
          🚀 Begin Your Journey!
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                1. WONDER PHASE                             */
/* -------------------------------------------------------------------------- */
function WonderPhase({ onNext, onBack }) {
  const [stage, setStage] = useState(0);

  const particles = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 96}%`,
        top: `${(i * 53 + 7) % 94}%`,
        delay: `${(i % 5) * 1.1}s`,
        duration: `${9 + (i % 6) * 2}s`,
        size: `${1.1 + (i % 3) * 0.45}rem`
      })),
    []
  );

  useEffect(() => {
    playAudio("wonder_fixed");
    const t1 = setTimeout(() => setStage(1), 800);
    const t2 = setTimeout(() => setStage(2), 2500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleDiscover = () => {
    stopAudio();
    setTimeout(() => onNext(), 400);
  };

  return (
    <div className="wonder-phase">
      <div className="wonder-particles">
        {particles.map((p) => (
          <span
            key={p.id}
            className="wonder-particle"
            style={{
              left: p.left,
              top: p.top,
              animationDelay: p.delay,
              animationDuration: p.duration,
              fontSize: p.size,
            }}
          >
            ✨
          </span>
        ))}
      </div>

      <div className="wonder-content">
        <div className={`wonder-qmark ${stage >= 1 ? 'revealed' : ''}`}>
          <span className="wonder-qmark-icon">?</span>
          <div className="wonder-qmark-glow" />
        </div>

        <div className={`wonder-mascot ${stage >= 1 ? 'visible' : ''}`} style={{ marginBottom: '20px' }}>
          <div className="mascot thinking">📊</div>
        </div>

        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`} style={{ maxWidth: '800px', margin: '0 auto', padding: '36px' }}>
          <div className="wonder-emoji" style={{ fontSize: '3rem', marginBottom: '14px' }}>
            🗒️❓📊
          </div>
          <h2 className="wonder-question-text" style={{ fontSize: '1.65rem', lineHeight: '1.5', color: '#fff', textAlign: 'center' }}>
            Imagine your school surveys 200 students about their favorite lunch and hands you a giant pile of 200 scribbled sticky notes. How could you find the winner quickly without losing count?
          </h2>
          <p className="wonder-subtext" style={{ marginTop: '18px', fontSize: '1.05rem', color: 'rgba(255,255,255,0.78)', textAlign: 'center', lineHeight: '1.6' }}>
            And what if you also needed to compare two things at once—like Grade 7 vs. Grade 8 choices? Pause and wonder: how do tables turn messy chaos into instant answers?
          </p>
        </div>

        <button
          className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`}
          onClick={handleDiscover}
          id="discover-btn"
          style={{ marginTop: '30px' }}
        >
          <span className="wonder-btn-sparkle">📖</span>
          Explore Data Stories →
        </button>

        <div style={{ marginTop: '24px' }}>
          <button
            onClick={() => { stopAudio(); onBack(); }}
            className="btn btn-outline"
            style={{ background: 'rgba(255,255,255,0.1)' }}
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                2. STORY PHASE                              */
/* -------------------------------------------------------------------------- */
function StoryPhase({ onNext, onBack }) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "The Canteen Voting Day",
      text: "Maya and Leo surveyed their classmates to choose the new lunch special. Using tally marks in bundles of 5 (卌), they quickly built a frequency table. Tally charts make recording data on the fly effortless!",
      audio: "story1",
      image: "/story1.png",
      tag: "Tally Charts & Frequency Tables"
    },
    {
      title: "The Wildlife Sanctuary Census",
      text: "At the nature sanctuary, our explorers measured the wingspans of 40 songbirds. To organize all those numbers, they grouped continuous measurements into neat class intervals. Grouped tables make large data sets easy to read!",
      audio: "story2",
      image: "/story2.png",
      tag: "Grouped Frequency & Class Intervals"
    },
    {
      title: "The Sports Day Matrix",
      text: "On Sports Day, coaches wanted to compare Grade Levels and Favorite Sports at the same time. Leo and Maya created a Two-Way Table, calculating row and column totals to unlock every hidden insight!",
      audio: "story3",
      image: "/story3.png",
      tag: "Two-Way Contingency Tables"
    }
  ];

  useEffect(() => {
    stopAudio();
    playAudio(steps[step].audio);
  }, [step]);

  return (
    <div className="story-phase w-full flex flex-col items-center">
      <div
        className="story-card shadow-2xl"
        style={{
          width: "100%",
          maxWidth: "1000px",
          minHeight: "500px",
          background: "#1d1f3b",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "24px",
          display: "flex",
          overflow: "hidden",
          flexDirection: "row"
        }}
      >
        {/* Left Side: Image area */}
        <div style={{ flex: 1, position: "relative", background: "#090a15", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
          <img
            src={steps[step].image}
            alt={steps[step].title}
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.95 }}
          />
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "80px", background: "linear-gradient(to left, #1d1f3b, transparent)" }} />
        </div>

        {/* Right Side: Content area */}
        <div style={{ flex: 1, padding: "40px", display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "left", zIndex: 10, fontSize: "1.5rem" }}>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 bg-amber-400/15 px-3 py-1 rounded-full w-fit mb-3 border border-amber-400/30">
            {steps[step].tag}
          </span>

          <motion.h2
            key={`title-${step}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-display font-black text-[#ffb703] mb-4 drop-shadow-md"
            style={{ fontSize: "2.4rem", lineHeight: "1.2" }}
          >
            {steps[step].title}
          </motion.h2>

          <motion.p
            key={`text-${step}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-white/90 font-medium"
            style={{ fontSize: "1.3rem", lineHeight: "1.6" }}
          >
            {steps[step].text}
          </motion.p>
        </div>
      </div>

      {/* Nav */}
      <div className="flex justify-between w-full max-w-6xl mt-8 px-4 items-center">
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline text-lg">
          ← Back
        </button>
        <div className="flex gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-all ${
                i === step ? 'bg-[#ffb703] scale-125' : 'bg-white/20'
              }`}
            />
          ))}
        </div>
        <button
          onClick={() => {
            stopAudio();
            if (step < steps.length - 1) setStep(step + 1);
            else onNext();
          }}
          className="btn btn-primary text-lg"
        >
          {step < steps.length - 1 ? 'Next →' : 'To Data Sandbox →'}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               3. SIMULATE PHASE                            */
/* -------------------------------------------------------------------------- */
const STATIONS = [
  { id: 0, title: 'Two-Way Table Detective', icon: '🧩' },
  { id: 1, title: 'Grouped Frequency Analyzer', icon: '📑' },
  { id: 2, title: 'Tally & Frequency Tracker', icon: '📋' },
];

function SimulatePhase({ onNext, onBack }) {
  const [station, setStation] = useState(0);
  const nextStation = () => {
    if (station < 2) setStation(s => s + 1);
    else onNext();
  };

  return (
    <div className="simulate-phase w-full flex flex-col items-center">
      <div className="simulate-header w-full max-w-4xl text-center" style={{ marginBottom: '20px' }}>
        <h3 className="simulate-label flex items-center justify-center gap-3" style={{ fontSize: '1.8rem', marginBottom: '6px' }}>
          🧪 Data Interactive Sandbox
          <button
            onClick={() => playAudio("simulate")}
            className="btn btn-sm btn-outline"
            style={{ padding: '8px', border: 'none' }}
            aria-label="Play instructions"
          >
            🔊
          </button>
        </h3>
        <p className="text-sm text-white/75">
          Station {station + 1} of {STATIONS.length}: <strong className="text-amber-300">{STATIONS[station].title}</strong>
        </p>
      </div>

      {/* Simple clickable station tabs */}
      <div className="flex flex-wrap justify-center gap-2 mb-6">
        {STATIONS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setStation(i)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
              i === station
                ? 'bg-amber-400 text-black border-amber-300 shadow-md'
                : i < station
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                : 'bg-white/10 text-white/70 border-white/15 hover:bg-white/20'
            }`}
          >
            <span>{s.icon}</span>
            <span>{s.title}</span>
          </button>
        ))}
      </div>

      <div className="w-full max-w-4xl" style={{ minHeight: '480px' }}>
        {station === 0 && <TwoWayTableDetective onComplete={nextStation} playAudio={playAudio} playSfx={playSfx} />}
        {station === 1 && <GroupedFrequencyAnalyzer onComplete={nextStation} playAudio={playAudio} playSfx={playSfx} />}
        {station === 2 && <TallyFrequencyTracker onComplete={nextStation} playAudio={playAudio} playSfx={playSfx} />}
      </div>

      <div className="sim-nav w-full max-w-4xl" style={{ marginTop: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
          ← Back
        </button>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {station < STATIONS.length - 1 && (
            <button onClick={() => { stopAudio(); nextStation(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
              Skip Simulation →
            </button>
          )}
          <button onClick={() => { stopAudio(); onNext(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
            Skip to Quiz →
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                4. PLAY PHASE                               */
/* -------------------------------------------------------------------------- */
function PracticePhase({ onComplete, onBack }) {
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);

  const QUIZ = STATIC_QUESTIONS.map(q => ({
    type: "mcq",
    q: q.prompt,
    audio: q.id,
    opts: q.options,
    ans: q.correctAnswer
  }));

  useEffect(() => {
    stopAudio();
    setSelectedOpt(null);
    if (qIndex === 0) {
      playAudio("practice_intro");
      setTimeout(() => playAudio(QUIZ[qIndex].audio), 4000);
    } else {
      playAudio(QUIZ[qIndex].audio);
    }
  }, [qIndex]);

  const handleAns = (val) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(val);

    const isCorrect = val === QUIZ[qIndex].ans;
    if (isCorrect) {
      playAudio("correct");
      setScore(s => s + 1);
    } else {
      playAudio("wrong");
    }

    setTimeout(() => {
      if (qIndex < QUIZ.length - 1) {
        setQIndex(qIndex + 1);
      } else {
        stopAudio();
        onComplete({
          correct: score + (isCorrect ? 1 : 0),
          total: QUIZ.length,
          xp: (score + (isCorrect ? 1 : 0)) * 10
        });
      }
    }, 1500);
  };

  return (
    <div className="practice-phase w-full flex flex-col items-center justify-center" style={{ minHeight: "100vh", paddingTop: "80px", paddingBottom: "40px" }}>
      <div className="glass-card w-full max-w-4xl mt-6 p-8 flex flex-col items-center text-center shadow-2xl relative overflow-hidden" style={{ minHeight: "500px", justifyContent: "center" }}>
        {/* Decorative background gradients */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffb703] opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#06D6A0] opacity-10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        <h2 style={{ fontSize: '2.4rem', color: 'var(--gold)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px', zIndex: 10 }}>
          <span>🎮</span> Quiz Time! ({qIndex + 1}/{QUIZ.length})
        </h2>

        {/* Progress bar */}
        <div className="w-full max-w-md h-2 bg-white/10 rounded-full mb-6 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${((qIndex + 1) / QUIZ.length) * 100}%` }}
          />
        </div>

        <h3 style={{ fontSize: '1.8rem', marginBottom: '28px', color: '#fff', maxWidth: '800px', lineHeight: '1.4', zIndex: 10 }}>
          {QUIZ[qIndex].q}
        </h3>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center', zIndex: 10, marginTop: '20px', width: '100%' }}>
          {QUIZ[qIndex].opts.map(opt => {
            const isSelected = selectedOpt === opt;
            const isCorrect = opt === QUIZ[qIndex].ans;
            let btnStyle = "btn btn-primary";

            if (selectedOpt !== null) {
              if (isCorrect) {
                btnStyle = "btn btn-green text-white";
              } else if (isSelected) {
                btnStyle = "btn bg-rose-600 text-white border-rose-600";
              }
            }

            return (
              <button
                key={opt}
                className={btnStyle}
                style={{ fontSize: '1.3rem', padding: '16px 32px', minWidth: '220px', maxWidth: '750px', textAlign: 'center' }}
                onClick={() => handleAns(opt)}
                disabled={selectedOpt !== null}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-full max-w-4xl mt-8">
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
          ← Back
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                5. REFLECT PHASE                            */
/* -------------------------------------------------------------------------- */
function ReflectPhase({ score, onRestart, onBack }) {
  useEffect(() => {
    stopAudio();
    playAudio("reflect");
  }, []);

  return (
    <div className="reflect-phase w-full flex flex-col items-center">
      <div className="glass-card w-full max-w-3xl p-10 flex flex-col items-center text-center">
        <h2 className="text-[#06D6A0] font-black mb-3" style={{ fontSize: "4.5rem" }}>
          Great Job! 🏆
        </h2>
        <p className="text-2xl text-white/90 mb-4 font-bold">
          You scored {score.correct} out of {score.total}!
        </p>
        <span className="text-amber-400 font-mono text-lg mb-6 bg-amber-400/10 px-4 py-1.5 rounded-full border border-amber-400/20">
          +{score.xp} Data Mastery XP Earned
        </span>

        <div className="text-7xl mb-6 animate-bounce">📊</div>

        {/* Learning Journal Takeaways */}
        <div className="w-full text-left bg-black/30 border border-white/10 rounded-2xl p-5 mb-8">
          <h4 className="text-amber-300 font-bold text-sm uppercase tracking-wider mb-2 flex items-center gap-2">
            <span>📓</span> Learning Journal Highlights
          </h4>
          <ul className="text-white/80 text-sm space-y-2 list-disc list-inside">
            <li><strong>Raw Data:</strong> Unprocessed facts and figures that need organizing.</li>
            <li><strong>Tally Marks (卌):</strong> Grouping into bundles of 5 makes fast, error-free frequency counting.</li>
            <li><strong>Grouped Frequency Tables:</strong> Equal class intervals simplify wide ranges of continuous data.</li>
            <li><strong>Two-Way Tables:</strong> Cross-tabulate two variables; row totals & column totals sum to the Grand Total.</li>
          </ul>
        </div>

        <p className="text-base text-white/70 mb-8">
          What new data insights did you discover today? Write them down in your journal!
        </p>

        <div className="flex gap-4">
          <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline">
            ← Back
          </button>
          <button onClick={() => { stopAudio(); onRestart(); }} className="btn btn-primary">
            Play Again 🔄
          </button>
        </div>
      </div>
    </div>
  );
}
