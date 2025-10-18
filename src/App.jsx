import React, { useState, useEffect } from "react";

// Momentum DEX Quiz - Single-file React Component
// Usage: Drop this component into any React app (Vite / Create React App / Next.js page)
// Requires Tailwind CSS to be available in the project for styling.
// Optional: swap the `questions` array with a fetched source or CMS for dynamic updates.

export default function MomentumQuiz() {
  // sample question bank derived from Momentum docs (overview + DEX + xSUI + MSafe + TGL)
  const defaultQuestions = [
    {
      id: 1,
      q: "Momentum DEX is built on which concentrated-liquidity architecture (inspired by)?",
      choices: [
        "Uniswap v3-style CLMM",
        "Balancer-style weighted pools",
        "Constant product AMM (Uniswap v2)",
        "Orderbook-based CEX"
      ],
      a: 0,
      explanation: "Momentum DEX is a CLMM (concentrated liquidity market maker) inspired by Uniswap v3-style architecture."
    },
    {
      id: 2,
      q: "Which blockchain ecosystem is Momentum initially focused on?",
      choices: ["Ethereum", "Sui", "Solana", "Aptos"],
      a: 1,
      explanation: "Momentum begins by building liquidity and infrastructure for the Sui ecosystem."
    },
    {
      id: 3,
      q: "What does xSUI represent in Momentum?",
      choices: [
        "A governance token",
        "A liquid staking token that represents staked SUI",
        "A stablecoin pegged to SUI",
        "A wrapped BTC token"
      ],
      a: 1,
      explanation: "xSUI is the liquid staking token representing staked SUI and can be used across DeFi."
    },
    {
      id: 4,
      q: "Which feature allows bundling multiple DEX actions into a single atomic action on Momentum?",
      choices: ["Programmable Transaction Blocks (PTB)", "Meta-transactions", "Gasless txs", "State channels"],
      a: 0,
      explanation: "Momentum leverages Sui's Programmable Transaction Blocks (PTB) to bundle actions atomically."
    },
    {
      id: 5,
      q: "MSafe primarily provides which capability?",
      choices: [
        "Centralized custody for users",
        "Institutional-grade multi-sig treasury management",
        "A lending protocol",
        "A cross-chain bridge"
      ],
      a: 1,
      explanation: "MSafe is Momentum's multi-sig solution for treasury management, vesting, and secure execution."
    },
    {
      id: 6,
      q: "What is the role of the Token Generation Lab (TGL)?",
      choices: [
        "A retail marketplace for NFTs",
        "A launchpad for bluechip projects and token launches",
        "A yield aggregator",
        "A price oracle"
      ],
      a: 1,
      explanation: "TGL is Momentum's launchpad designed for bluechip projects, aligning incentives and liquidity."
    },
    {
      id: 7,
      q: "Which cross-chain messaging layer is mentioned for expanding Momentum beyond Sui?",
      choices: ["LayerZero", "Wormhole", "Polkadot XCM", "Cosmos IBC"],
      a: 1,
      explanation: "Momentum plans to use Wormhole's universal messaging layer to enable cross-chain support."
    },
    {
      id: 8,
      q: "CLMM provides capital efficiency primarily by:",
      choices: [
        "Spreading liquidity evenly across the whole curve",
        "Allowing LPs to concentrate liquidity within price ranges",
        "Using orderbooks for tighter spreads",
        "Minting LP tokens representing fixed shares"
      ],
      a: 1,
      explanation: "Concentrated liquidity lets LPs allocate capital where trading occurs, increasing capital efficiency."
    },
    {
      id: 9,
      q: "What advantage does Sui's parallel execution provide for Momentum DEX?",
      choices: [
        "Improved UI themes",
        "Independent pools update simultaneously for higher throughput",
        "Cheaper cross-chain bridging",
        "Automated KYC"
      ],
      a: 1,
      explanation: "Parallel execution ensures pools don't block each other, resulting in higher throughput and faster finality."
    },
    {
      id: 10,
      q: "Momentum's long-term vision includes integrating which asset class onto the platform?",
      choices: ["Only cryptocurrencies", "Tokenized real-world assets (RWAs)", "Only NFTs", "Central bank digital currencies (CBDCs) only"],
      a: 1,
      explanation: "Momentum aims to integrate tokenized RWAs like securities, real estate, and commodities into its marketplace."
    }
  ];

  const [questions, setQuestions] = useState(() => {
    // allow questions to be extended from localStorage (editable quiz)
    const saved = localStorage.getItem("mmt_quiz_questions");
    return saved ? JSON.parse(saved) : defaultQuestions;
  });

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timerSec, setTimerSec] = useState(0);
  const [timePerQuestion] = useState(30); // seconds per question - adjustable

  useEffect(() => {
    // simple timer for question when quiz started
    if (!started || finished) return;
    setTimerSec(timePerQuestion);
    const t = setInterval(() => {
      setTimerSec((s) => {
        if (s <= 1) {
          // auto move to next question if time expires
          handleSubmit(null, true);
          return timePerQuestion;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, index, finished]);

  function startQuiz() {
    setStarted(true);
    setIndex(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
    setShowExplanation(false);
    setTimerSec(timePerQuestion);
  }

  function handleSelect(i) {
    setSelected(i);
  }

  function handleSubmit(choiceIndex, auto = false) {
    // auto = true when timer runs out; treat as incorrect if null
    const q = questions[index];
    const isCorrect = choiceIndex === q.a;
    if (!auto && choiceIndex == null) return; // nothing chosen and not auto

    if (isCorrect) setScore((s) => s + 1);

    setShowExplanation(true);

    // brief delay then next question
    setTimeout(() => {
      const next = index + 1;
      if (next >= questions.length) {
        // finish
        setFinished(true);
        setStarted(false);
        saveResult(score + (isCorrect ? 1 : 0));
      } else {
        setIndex(next);
        setSelected(null);
        setShowExplanation(false);
      }
    }, 1200);
  }

  function saveResult(finalScore) {
    const results = JSON.parse(localStorage.getItem("mmt_quiz_results") || "[]");
    const record = {
      date: new Date().toISOString(),
      score: finalScore,
      total: questions.length
    };
    results.push(record);
    localStorage.setItem("mmt_quiz_results", JSON.stringify(results));
  }

  function resetQuestionsToDefault() {
    setQuestions(defaultQuestions);
    localStorage.removeItem("mmt_quiz_questions");
  }

  function addQuestion(newQ) {
    // newQ = { q, choices:[], a: index, explanation }
    const nextId = questions.length ? Math.max(...questions.map((x) => x.id)) + 1 : 1;
    const updated = [...questions, { id: nextId, ...newQ }];
    setQuestions(updated);
    localStorage.setItem("mmt_quiz_questions", JSON.stringify(updated));
  }

  function renderIntro() {
    return (
      <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur p-6 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold mb-2">Momentum DEX — Quick Quiz</h1>
        <p className="mb-4 text-sm text-gray-700">Test your knowledge about Momentum's core products: Momentum DEX, xSUI, MSafe, and TGL. There are <strong>{questions.length}</strong> questions. You have <strong>{timePerQuestion}</strong> seconds per question.</p>
        <div className="flex gap-3">
          <button onClick={startQuiz} className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow">Start Quiz</button>
          <button onClick={() => { setFinished(false); setStarted(false); setIndex(0); setSelected(null); }} className="px-4 py-2 rounded-lg border">Preview</button>
          <button onClick={resetQuestionsToDefault} className="px-4 py-2 rounded-lg border text-sm">Reset Questions</button>
        </div>
      </div>
    );
  }

  function renderQuestion() {
    const q = questions[index];
    return (
      <div className="max-w-3xl mx-auto bg-white/90 p-6 rounded-xl shadow-lg">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-lg font-semibold">Question {index + 1} / {questions.length}</h2>
            <p className="mt-2 text-sm text-gray-800">{q.q}</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500">Time left</div>
            <div className="font-mono text-lg">{timerSec}s</div>
            <div className="text-xs text-gray-500">Score: {score}</div>
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          {q.choices.map((c, i) => {
            const isChosen = selected === i;
            const isCorrect = showExplanation && i === q.a;
            const isWrongPicked = showExplanation && selected === i && i !== q.a;
            return (
              <button
                key={i}
                onClick={() => { if (!showExplanation) { handleSelect(i); handleSubmit(i); } }}
                className={`text-left p-3 rounded-lg border w-full flex justify-between items-center ${isChosen ? "bg-indigo-50 border-indigo-300" : "bg-white"} ${isCorrect ? "ring-2 ring-green-300" : ""} ${isWrongPicked ? "ring-2 ring-red-300" : ""}`}
                aria-pressed={isChosen}
              >
                <span>{String.fromCharCode(65 + i)}. {c}</span>
                {isCorrect && <span className="text-sm font-medium">Correct</span>}
                {isWrongPicked && <span className="text-sm font-medium">Wrong</span>}
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="mt-4 p-3 bg-gray-50 rounded-md text-sm text-gray-700">
            <strong>Explanation:</strong> {q.explanation}
          </div>
        )}

      </div>
    );
  }

  function renderResult() {
    const results = JSON.parse(localStorage.getItem("mmt_quiz_results") || "[]");
    const last = results.length ? results[results.length - 1] : null;
    return (
      <div className="max-w-3xl mx-auto bg-white/95 p-6 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold">Quiz Complete</h2>
        <p className="mt-2">You scored <strong>{score}</strong> out of <strong>{questions.length}</strong>.</p>
        {last && <p className="text-sm text-gray-600">Recorded: {new Date(last.date).toLocaleString()}</p>}

        <div className="mt-4 flex gap-3">
          <button onClick={() => { startQuiz(); }} className="px-4 py-2 rounded-lg bg-indigo-600 text-white">Retry</button>
          <button onClick={() => { setStarted(false); setFinished(false); setIndex(0); setSelected(null); }} className="px-4 py-2 rounded-lg border">Back</button>
        </div>

        <div className="mt-6">
          <h3 className="font-semibold">Past Attempts</h3>
          <ol className="list-decimal list-inside text-sm mt-2 text-gray-700">
            {results.slice(-5).reverse().map((r, i) => (
              <li key={i}>{new Date(r.date).toLocaleString()} — {r.score}/{r.total}</li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  function renderPreviewList() {
    return (
      <div className="max-w-4xl mx-auto">
        <h3 className="text-lg font-semibold mb-2">Question Bank (editable)</h3>
        <div className="grid gap-3">
          {questions.map((q) => (
            <div key={q.id} className="p-3 rounded-lg border bg-white">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">{q.q}</div>
                  <div className="text-sm text-gray-600">Choices: {q.choices.length}</div>
                </div>
                <div className="text-sm">Answer: {String.fromCharCode(65 + q.a)}</div>
              </div>
            </div>
          ))}
        </div>

        <AddQuestionForm onAdd={(nq) => addQuestion(nq)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        {!started && !finished && renderIntro()}

        {started && !finished && renderQuestion()}

        {!started && finished && renderResult()}

        <div className="mt-6">{renderPreviewList()}</div>

        <footer className="mt-10 text-center text-xs text-gray-500">Built for Momentum DEX — quiz derived from https://docs.mmt.finance/</footer>
      </div>
    </div>
  );
}

function AddQuestionForm({ onAdd }) {
  const [q, setQ] = useState("");
  const [c0, setC0] = useState("");
  const [c1, setC1] = useState("");
  const [c2, setC2] = useState("");
  const [c3, setC3] = useState("");
  const [a, setA] = useState(0);
  const [ex, setEx] = useState("");

  function submit(e) {
    e.preventDefault();
    const choices = [c0, c1, c2, c3].filter(Boolean);
    if (!q || choices.length < 2) return alert("Provide question text and at least two choices.");
    onAdd({ q, choices, a, explanation: ex });
    setQ(""); setC0(""); setC1(""); setC2(""); setC3(""); setA(0); setEx("");
  }

  return (
    <form onSubmit={submit} className="mt-4 p-4 bg-white rounded-lg border">
      <h4 className="font-semibold mb-2">Add a question</h4>
      <input className="w-full p-2 border rounded mb-2" placeholder="Question text" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input className="p-2 border rounded" placeholder="Choice A" value={c0} onChange={(e) => setC0(e.target.value)} />
        <input className="p-2 border rounded" placeholder="Choice B" value={c1} onChange={(e) => setC1(e.target.value)} />
        <input className="p-2 border rounded" placeholder="Choice C (optional)" value={c2} onChange={(e) => setC2(e.target.value)} />
        <input className="p-2 border rounded" placeholder="Choice D (optional)" value={c3} onChange={(e) => setC3(e.target.value)} />
      </div>
      <div className="mt-2 flex items-center gap-2">
        <label className="text-sm">Correct answer:</label>
        <select value={a} onChange={(e) => setA(Number(e.target.value))} className="p-2 border rounded">
          <option value={0}>A</option>
          <option value={1}>B</option>
          <option value={2}>C</option>
          <option value={3}>D</option>
        </select>
      </div>
      <textarea className="w-full p-2 border rounded mt-2" placeholder="Short explanation (shown after answering)" value={ex} onChange={(e) => setEx(e.target.value)} />
      <div className="mt-2 flex gap-2">
        <button type="submit" className="px-3 py-2 rounded bg-green-600 text-white">Add</button>
      </div>
    </form>
  );
}

