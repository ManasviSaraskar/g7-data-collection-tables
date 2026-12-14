// ============================================================
// generate_data_tables_audio.cjs
// Generates all narration (Alice voice) and simulation SFX
// using the ElevenLabs API.
// ============================================================

require('dotenv').config();
const fs = require('fs');
const path = require('path');

const API_KEY = process.env.ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error('Error: ELEVENLABS_API_KEY is not set in .env');
  process.exit(1);
}

const OUTPUT_DIR = path.join(__dirname, 'public', 'audio');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const AUDIO_SCRIPTS = {
  // ── WELCOME ─────────────────────────────────────────────
  welcome: `Data Collection and Tables, Organising Our World. Lesson: Collect Raw Data, Master Tally Charts, Grouped Frequency Distributions, and Two-Way Tables. Step into the Data Lab and uncover how tables transform messy chaos into crystal-clear insights!`,

  // ── WONDER ──────────────────────────────────────────────
  wonder_fixed: `Imagine your school surveys two hundred students about their favorite lunch and hands you a giant pile of two hundred scribbled sticky notes. How could you find the winner quickly without losing count? And what if you also needed to compare two things at once, like Grade Seven versus Grade Eight choices? Pause and wonder: how do tables turn messy chaos into instant answers?`,

  // ── STORY ───────────────────────────────────────────────
  story1: `The Canteen Voting Day. Maya and Leo surveyed their classmates to choose the new lunch special. Using tally marks in bundles of five, they quickly built a frequency table. Tally charts make recording data on the fly effortless!`,
  story2: `The Wildlife Sanctuary Census. At the nature sanctuary, our explorers measured the wingspans of forty songbirds. To organize all those numbers, they grouped continuous measurements into neat class intervals. Grouped tables make large data sets easy to read!`,
  story3: `The Sports Day Matrix. On Sports Day, coaches wanted to compare Grade Levels and Favorite Sports at the same time. Leo and Maya created a Two-Way Table, calculating row and column totals to unlock every hidden insight!`,

  // ── SIMULATE ────────────────────────────────────────────
  simulate: `Data Interactive Sandbox. Explore the Two-Way Table Detective, Grouped Frequency Analyzer, and Tally and Frequency Tracker!`,

  // ── PRACTICE INTRO ──────────────────────────────────────
  practice_intro: `Quiz Time! Let's test your knowledge with twenty challenges on Data Collection and Tables.`,

  // ── REFLECT ─────────────────────────────────────────────
  reflect: `Great job! What new data insights did you discover today? Write them down in your learning journal!`,

  // ── FEEDBACK ────────────────────────────────────────────
  correct: `That is correct! Excellent data detective work!`,
  wrong: `Not quite! Review the table values and give it another try.`,

  // ── QUIZ QUESTIONS ──────────────────────────────────────
  q1: `What is raw data?`,
  q2: `In a tally chart, how many counts does a bundle with four vertical marks and one diagonal slash represent?`,
  q3: `If a tally chart shows three bundles of five plus two single tally marks, what is the frequency?`,
  q4: `What does frequency mean in a frequency table?`,
  q5: `A frequency table shows: Apples eight, Bananas fourteen, Oranges six. What is the total frequency?`,
  q6: `In the same table with Apples eight, Bananas fourteen, and Oranges six, which fruit is the mode, or most frequent?`,
  q7: `A survey asked thirty students about pets. Dogs twelve, Cats ten, and Fish. What is the frequency of Fish?`,
  q8: `Which of the following is an example of discrete data, counted in whole numbers?`,
  q9: `Which of the following is an example of continuous data, which can take any decimal or fractional value?`,
  q10: `Why do we use grouped frequency tables when dealing with large sets of continuous data?`,
  q11: `In the class interval twenty to twenty-nine, what is the lower class limit?`,
  q12: `In the class interval ten to nineteen for whole numbers inclusive, how many possible whole number values are included?`,
  q13: `What is the primary purpose of a Two-Way Table, or contingency table?`,
  q14: `In a Two-Way Table, what must the sum of all row totals equal?`,
  q15: `In a survey of forty students, twenty-five like Art and the rest like Music. How many students like Music?`,
  q16: `A two-way table shows: Grade Seven Boys fourteen, Grade Seven Girls sixteen. What is the total number of Grade Seven students?`,
  q17: `In a two-way table row with a total of fifty: Bus is twenty-two, Walk is eighteen. What is the missing Car value?`,
  q18: `What is primary data?`,
  q19: `Which data collection method is best for finding out student opinions on school lunch choices?`,
  q20: `A frequency table shows five students out of twenty-five walk to school. What fraction of students walk?`,
};

const SFX_PROMPTS = {
  sfx_tally: { text: 'Short crisp wooden tap click UI confirmation sound', duration_seconds: 0.5 },
  sfx_place: { text: 'Soft pleasant bright marimba pop chime UI sound', duration_seconds: 0.6 },
  sfx_select: { text: 'Subtle soft digital button click UI sound', duration_seconds: 0.5 },
  sfx_error: { text: 'Gentle soft low muted thud error UI sound', duration_seconds: 0.6 },
  sfx_complete: { text: 'Bright cheerful celebratory sparkle chime level complete sound', duration_seconds: 1.5 },
};

// ElevenLabs built-in Alice voice ID
const ALICE_VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';

async function generateTTS(voiceId, text, outputFile) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_turbo_v2_5',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`TTS error ${res.status}: ${await res.text()}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outputFile, buffer);
}

async function generateSFX(prompt, durationSeconds, outputFile) {
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: prompt,
      duration_seconds: durationSeconds,
      prompt_influence: 0.5,
    }),
  });

  if (!res.ok) {
    throw new Error(`SFX error ${res.status}: ${await res.text()}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outputFile, buffer);
}

async function main() {
  const voiceId = ALICE_VOICE_ID;

  const narrationKeys = Object.keys(AUDIO_SCRIPTS);
  console.log(`\nGenerating ${narrationKeys.length} narration files with Alice...`);
  for (let i = 0; i < narrationKeys.length; i++) {
    const key = narrationKeys[i];
    const outFile = path.join(OUTPUT_DIR, `${key}.mp3`);
    process.stdout.write(`[${i + 1}/${narrationKeys.length}] ${key}.mp3... `);
    await generateTTS(voiceId, AUDIO_SCRIPTS[key], outFile);
    console.log(`✓ (${fs.statSync(outFile).size} bytes)`);
  }

  const sfxKeys = Object.keys(SFX_PROMPTS);
  console.log(`\nGenerating ${sfxKeys.length} simulation sound effects...`);
  for (let i = 0; i < sfxKeys.length; i++) {
    const key = sfxKeys[i];
    const { text, duration_seconds } = SFX_PROMPTS[key];
    const outFile = path.join(OUTPUT_DIR, `${key}.mp3`);
    process.stdout.write(`[${i + 1}/${sfxKeys.length}] ${key}.mp3... `);
    try {
      await generateSFX(text, duration_seconds, outFile);
      console.log(`✓ (${fs.statSync(outFile).size} bytes)`);
    } catch (err) {
      if (err.message.includes('missing_permissions') || err.message.includes('401')) {
        console.log('skipped (API key lacks sound_generation permission; using Web Audio SFX in app)');
        break;
      }
      throw err;
    }
  }

  console.log('\nDone!');
}

main().catch(err => {
  console.error('Generation failed:', err);
  process.exit(1);
});
