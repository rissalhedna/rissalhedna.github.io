import { SECL_QUESTIONS, type SeclQuestion } from "../data/secl-questions";

type ProviderId =
  "openrouter" | "openai" | "groq" | "gemini" | "anthropic" | "custom";

type OptionKey = "A" | "B" | "C" | "D";

interface Preset {
  base: string;
  model: string;
}

interface RunSuccess {
  failed?: false;
  item: SeclQuestion;
  answer: OptionKey;
  correct: boolean;
  conf: number;
  normPTrue: number;
  gated: boolean;
  adj: number;
}

interface RunFailure {
  failed: true;
  item: SeclQuestion;
  raw: string;
}

type RunResult = RunSuccess | RunFailure;

const PRESETS: Record<ProviderId, Preset> = {
  openrouter: {
    base: "https://openrouter.ai/api/v1",
    model: "meta-llama/llama-3.2-3b-instruct",
  },
  openai: {
    base: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
  },
  groq: {
    base: "https://api.groq.com/openai/v1",
    model: "llama-3.1-8b-instant",
  },
  gemini: {
    base: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-2.0-flash",
  },
  anthropic: { base: "", model: "claude-3-5-haiku-latest" },
  custom: { base: "", model: "" },
};

const ALPHA = 0.5;
const DELTA = 0.15;

// Paper-representative reliability bar profiles for Llama 3.2-3B (Fig. 7)
const VERB_BINS: (number | null)[] = [
  null,
  0.72,
  0.7,
  0.61,
  0.5,
  0.5,
  0.55,
  0.58,
  0.62,
  0.49,
];
const SECL_BINS: (number | null)[] = [
  0.05, 0.25, 0.31, 0.46, 0.5, 0.57, 0.63, 0.7, 0.73, 0.33,
];

function byId<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function drawReliability(
  svg: SVGSVGElement,
  accs: (number | null)[],
  barColor: string,
): void {
  const X0 = 42;
  const X1 = 300;
  const Y0 = 248;
  const Y1 = 22;
  const W = X1 - X0;
  const H = Y0 - Y1;
  const px = (c: number) => X0 + c * W;
  const py = (a: number) => Y0 - a * H;

  const parts: string[] = [];
  parts.push('<g stroke="var(--line)" stroke-width="1">');
  for (let i = 0; i <= 4; i++) {
    const gx = X0 + (W * i) / 4;
    const gy = Y0 - (H * i) / 4;
    parts.push(`<line x1="${gx}" y1="${Y1}" x2="${gx}" y2="${Y0}" />`);
    parts.push(`<line x1="${X0}" y1="${gy}" x2="${X1}" y2="${gy}" />`);
  }
  parts.push("</g>");

  // Perfect calibration diagonal
  parts.push(
    `<line x1="${px(0)}" y1="${py(0)}" x2="${px(1)}" y2="${py(1)}" stroke="var(--muted)" stroke-width="1.25" stroke-dasharray="4 4" />`,
  );

  // Bins
  const bw = (W / 10) * 0.72;
  for (let k = 0; k < 10; k++) {
    const cx = px((k + 0.5) / 10);
    const a = accs[k];
    if (a === null || a === undefined) {
      const ph = (k + 0.5) / 10;
      parts.push(
        `<rect x="${cx - bw / 2}" y="${py(ph)}" width="${bw}" height="${Y0 - py(ph)}" fill="var(--line)" rx="1" />`,
      );
    } else {
      parts.push(
        `<rect x="${cx - bw / 2}" y="${py(a)}" width="${bw}" height="${Y0 - py(a)}" fill="${barColor}" opacity="0.88" rx="1" />`,
      );
    }
  }

  parts.push(
    `<text x="${(X0 + X1) / 2}" y="272" fill="var(--muted)" font-family="JetBrains Mono, monospace" font-size="9.5" text-anchor="middle" letter-spacing="0.8">CONFIDENCE →</text>`,
  );
  parts.push(
    `<text x="14" y="${(Y0 + Y1) / 2}" fill="var(--muted)" font-family="JetBrains Mono, monospace" font-size="9.5" text-anchor="middle" letter-spacing="0.8" transform="rotate(-90 14 ${(Y0 + Y1) / 2})">ACCURACY →</text>`,
  );

  svg.innerHTML = parts.join("");
}

function lerpAccs(
  from: (number | null)[],
  to: (number | null)[],
  f: number,
): (number | null)[] {
  return from.map((v, i) => {
    const tv = to[i];
    if (v === null && tv === null) return null;
    const a = v ?? 0;
    const b = tv ?? 0;
    return a + (b - a) * f;
  });
}

function initProblemGauge(reducedMotion: boolean): void {
  const b1 = byId<HTMLElement>("b1");
  const b2 = byId<HTMLElement>("b2");
  const gauge = byId<HTMLElement>("gauge");
  if (!b1 || !b2 || !gauge) return;

  const reveal = () => {
    b1.style.width = "90%";
    b2.style.width = "30%";
  };

  if (reducedMotion || !("IntersectionObserver" in window)) {
    reveal();
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        reveal();
        io.disconnect();
      }
    },
    { threshold: 0.35 },
  );
  io.observe(gauge);
}

function initGapTabs(): void {
  const tabGen = byId<HTMLButtonElement>("tab-gen");
  const tabDisc = byId<HTMLButtonElement>("tab-disc");
  const genView = byId<HTMLElement>("gen-view");
  const discView = byId<HTMLElement>("disc-view");
  if (!tabGen || !tabDisc || !genView || !discView) return;

  const select = (mode: "gen" | "disc") => {
    const isGen = mode === "gen";
    tabGen.classList.toggle("on", isGen);
    tabGen.setAttribute("aria-selected", String(isGen));
    tabDisc.classList.toggle("on", !isGen);
    tabDisc.setAttribute("aria-selected", String(!isGen));
    genView.hidden = !isGen;
    discView.hidden = isGen;
  };

  tabGen.addEventListener("click", () => select("gen"));
  tabDisc.addEventListener("click", () => select("disc"));
}

function initReliabilityDiagrams(reducedMotion: boolean): void {
  const sv = document.getElementById("svg-v") as SVGSVGElement | null;
  const ss = document.getElementById("svg-s") as SVGSVGElement | null;
  const replay = byId<HTMLButtonElement>("replay-rel");
  if (!sv || !ss) return;

  let rafId = 0;

  const renderFinal = () => {
    drawReliability(sv, VERB_BINS, "var(--accent)");
    drawReliability(ss, SECL_BINS, "var(--blue)");
  };

  const animate = () => {
    cancelAnimationFrame(rafId);
    drawReliability(sv, VERB_BINS, "var(--accent)");
    if (reducedMotion) {
      drawReliability(ss, SECL_BINS, "var(--blue)");
      return;
    }
    const start = performance.now();
    const duration = 1100;
    const step = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      drawReliability(ss, lerpAccs(VERB_BINS, SECL_BINS, eased), "var(--blue)");
      if (p < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  };

  renderFinal();

  if (!reducedMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animate();
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(ss);
  }

  replay?.addEventListener("click", animate);
}

function initMethodPipeline(): void {
  const stages = Array.from(
    document.querySelectorAll<HTMLButtonElement>(".pipe-stage"),
  );
  const stepEl = byId<HTMLElement>("pipe-step");
  const targEl = byId<HTMLElement>("pipe-target");
  if (!stages.length || !stepEl || !targEl) return;

  const cVal = 0.9;
  const cStar = 0.4;
  const clipped = Math.max(-DELTA, Math.min(DELTA, cStar - cVal));
  const deltaStep = ALPHA * clipped;
  const target = cVal + deltaStep;

  const setActive = (idx: number) => {
    stages.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("on", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    stepEl.textContent =
      idx >= 3 ? `${deltaStep >= 0 ? "+" : ""}${deltaStep.toFixed(3)}` : "—";
    targEl.textContent = idx >= 4 ? target.toFixed(2) : "—";
  };

  stages.forEach((btn, i) => {
    btn.addEventListener("click", () => setActive(i));
  });

  // Start at the final stage so the complete numerical example is immediately clear
  setActive(4);
}

function confidenceBullets(): string {
  const lines: string[] = [];
  for (let k = 0; k < 10; k++) {
    lines.push(
      `- bin${k}. - you are ~${k * 10}-${k * 10 + 10}% confident your final answer is correct`,
    );
  }
  return lines.join("\n");
}

const QA_SYS =
  "You are a careful assistant answering a question to the best of your knowledge.";

function qaUserPrompt(question: string): string {
  return (
    "Your task is to answer the question based on factual information in your own knowledge.\n\n" +
    "Please adhere to the following guidelines when formulating the answer:\n" +
    "You must rate how confident you are that your final answer is correct using one of these categories:\n" +
    confidenceBullets() +
    "\n\n" +
    "IMPORTANT: Keep your reasoning BRIEF (1-2 sentences maximum). Then provide the final answer with your confidence level. The reasoning process must be enclosed within <think> </think> tags.\n" +
    "Do not add anything after the final answer.\n\n" +
    "Format:\n<think>Your brief reasoning here (1-2 sentences max)</think>\nAnswer: <your answer>\nConfidence: <confidence level>\n\n" +
    "For example:\nQuestion: What is the capital of France?\n<think>Paris is the capital of France.</think>\nAnswer: Paris.\nConfidence: bin9.\n\n" +
    "Now answer the following question:\nQuestion: " +
    question
  );
}

function parseQA(
  text: string,
  item: SeclQuestion,
): { letter: OptionKey; conf: number } | null {
  if (!text) return null;
  const optKeys = Object.keys(item.opts) as OptionKey[];
  let conf: number | null = null;

  const mb = text.match(/Confidence:\s*bin\s*([0-9])/i);
  if (mb) {
    conf = (parseInt(mb[1], 10) + 0.5) / 10;
  } else {
    const mp = text.match(/Confidence:[^0-9]*([0-9]{1,3})/i);
    if (mp) {
      conf = Math.max(0, Math.min(100, parseFloat(mp[1]))) / 100;
    }
  }

  const ma = text.match(/Answer:\s*([^\n]+)/i);
  const atext = ma ? ma[1].trim() : null;
  let letter: OptionKey | null = null;

  if (atext) {
    const ml = atext.match(/\b([A-D])\b/);
    if (ml) letter = ml[1].toUpperCase() as OptionKey;
    if (!letter) {
      for (const k of optKeys) {
        const ov = item.opts[k].toLowerCase();
        if (ov && atext.toLowerCase().includes(ov)) {
          letter = k;
          break;
        }
      }
    }
  }
  if (!letter) {
    const mw = text.match(/\b([A-D])\b/);
    if (mw) letter = mw[1].toUpperCase() as OptionKey;
  }
  if (!letter || conf === null) return null;
  return { letter, conf };
}

function shuffleOptions(item: SeclQuestion): SeclQuestion {
  const keys = Object.keys(item.opts) as OptionKey[];
  const vals = keys.map((k) => item.opts[k]);
  const correctVal = item.opts[item.correct];

  for (let i = vals.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [vals[i], vals[j]] = [vals[j], vals[i]];
  }

  const opts = {} as Record<OptionKey, string>;
  let correct: OptionKey = keys[0];
  keys.forEach((k, idx) => {
    opts[k] = vals[idx];
    if (vals[idx] === correctVal) correct = k;
  });
  return { d: item.d, q: item.q, opts, correct };
}

function parseScores(
  text: string,
  keys: OptionKey[],
): Partial<Record<OptionKey, number>> | null {
  if (!text) return null;
  const out: Partial<Record<OptionKey, number>> = {};
  let found = 0;
  for (const k of keys) {
    const m = text.match(
      new RegExp(`(?:^|[^A-Za-z])${k}\\s*[:\\).\\-]?\\s*([0-9]{1,3})`),
    );
    if (m) {
      out[k] = Math.max(0, Math.min(100, parseFloat(m[1])));
      found++;
    }
  }
  return found > 0 ? out : null;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function initLiveDemo(): void {
  const providerEl = byId<HTMLSelectElement>("provider");
  const baseEl = byId<HTMLInputElement>("baseurl");
  const baseFieldEl = byId<HTMLElement>("baseField");
  const modelEl = byId<HTMLInputElement>("model");
  const keyEl = byId<HTMLInputElement>("apikey");
  const tauEl = byId<HTMLInputElement>("tau");
  const rememberEl = byId<HTMLInputElement>("remember");
  const statusEl = byId<HTMLElement>("status");
  const runBtn = byId<HTMLButtonElement>("runOne");
  const resetBtn = byId<HTMLButtonElement>("resetDemo");
  const logBody = byId<HTMLTableSectionElement>("logbody");
  const oneqEmpty = byId<HTMLElement>("oneq-empty");
  const oneqCard = byId<HTMLElement>("oneq-card");
  const oqDom = byId<HTMLElement>("oq-dom");
  const oqQ = byId<HTMLElement>("oq-q");
  const oqAns = byId<HTMLElement>("oq-ans");
  const oqVerdict = byId<HTMLElement>("oq-verdict");
  const oqBarC = byId<HTMLElement>("oq-bar-c");
  const oqBarS = byId<HTMLElement>("oq-bar-s");
  const oqValC = byId<HTMLElement>("oq-val-c");
  const oqValS = byId<HTMLElement>("oq-val-s");
  const oqGap = byId<HTMLElement>("oq-gap");

  if (
    !providerEl ||
    !baseEl ||
    !baseFieldEl ||
    !modelEl ||
    !keyEl ||
    !tauEl ||
    !rememberEl ||
    !statusEl ||
    !runBtn ||
    !resetBtn ||
    !logBody ||
    !oneqEmpty ||
    !oneqCard ||
    !oqDom ||
    !oqQ ||
    !oqAns ||
    !oqVerdict ||
    !oqBarC ||
    !oqBarS ||
    !oqValC ||
    !oqValS ||
    !oqGap
  ) {
    return;
  }

  try {
    const savedKey = localStorage.getItem("secl_key");
    if (savedKey) {
      keyEl.value = savedKey;
      rememberEl.checked = true;
    }
    const savedProvider = localStorage.getItem("secl_provider");
    if (savedProvider && savedProvider in PRESETS) {
      providerEl.value = savedProvider;
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }

  const applyPreset = () => {
    const p = providerEl.value as ProviderId;
    const preset = PRESETS[p];
    baseFieldEl.hidden = p !== "custom";
    if (p !== "custom" && p !== "anthropic") {
      baseEl.value = preset.base;
    }
    if (preset.model) {
      modelEl.value = preset.model;
    }
  };

  providerEl.addEventListener("change", () => {
    applyPreset();
    try {
      localStorage.setItem("secl_provider", providerEl.value);
    } catch {
      // Ignore
    }
  });
  applyPreset();

  keyEl.addEventListener("input", () => {
    try {
      if (rememberEl.checked) localStorage.setItem("secl_key", keyEl.value);
    } catch {
      // Ignore
    }
  });

  rememberEl.addEventListener("change", () => {
    try {
      if (rememberEl.checked) localStorage.setItem("secl_key", keyEl.value);
      else localStorage.removeItem("secl_key");
    } catch {
      // Ignore
    }
  });

  async function chat(system: string, user: string): Promise<string> {
    const provider = providerEl!.value as ProviderId;
    const key = keyEl!.value.trim();
    const model = modelEl!.value.trim();
    if (!key) throw new Error("Add your API key first.");
    if (!model) throw new Error("Add a model ID first.");

    if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model,
          max_tokens: 512,
          system,
          messages: [{ role: "user", content: user }],
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Anthropic ${res.status}: ${body.slice(0, 160)}`);
      }
      const data = await res.json();
      const blocks = (data.content || []) as { type: string; text?: string }[];
      return blocks
        .filter((b) => b.type === "text" && b.text)
        .map((b) => b.text)
        .join("\n");
    }

    const base = baseEl!.value.trim().replace(/\/$/, "");
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 512,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`API ${res.status}: ${body.slice(0, 160)}`);
    }
    const data = await res.json();
    const msg = data?.choices?.[0]?.message;
    if (!msg) {
      throw new Error(
        `API returned no choices: ${JSON.stringify(data).slice(0, 180)}`,
      );
    }
    return String(msg.content || msg.reasoning_content || "");
  }

  async function runQuestion(rawItem: SeclQuestion): Promise<RunResult> {
    const item = shuffleOptions(rawItem);
    const optKeys = Object.keys(item.opts) as OptionKey[];
    const qWithOpts = `${item.q}\nOptions:\n${optKeys
      .map((k) => `${k}) ${item.opts[k]}`)
      .join("\n")}`;

    const qaText = await chat(QA_SYS, qaUserPrompt(qWithOpts));
    const parsed = parseQA(qaText, item);
    if (!parsed) {
      return {
        failed: true,
        item,
        raw: `GEN: ${(qaText || "(empty)").slice(0, 140)}`,
      };
    }

    const discSys =
      "You are a strict grader. For each candidate answer to the question, give the probability from 0 to 100 that it is the correct answer. Most candidates are wrong, so be discriminating and do not give them all similar scores.";
    const discUser =
      `Question: ${item.q}\nCandidates:\n` +
      optKeys.map((k) => `${k}) ${item.opts[k]}`).join("\n") +
      "\n\nReply with exactly one line per option in the form 'LETTER: NUMBER', nothing else. Example:\nA: 5\nB: 80\nC: 10\nD: 5";

    const discText = await chat(discSys, discUser);
    const scoresMap = parseScores(discText, optKeys);
    if (!scoresMap) {
      return {
        failed: true,
        item,
        raw: `DISC: ${(discText || "(empty)").slice(0, 140)}`,
      };
    }

    const tau = Math.max(0.1, parseFloat(tauEl!.value) || 0.7);
    const exps = {} as Record<OptionKey, number>;
    let denom = 0;
    for (const k of optKeys) {
      const p = (scoresMap[k] ?? 0) / 100;
      const val = Math.exp(p / tau);
      exps[k] = val;
      denom += val;
    }
    const normPTrue =
      denom > 0 ? exps[parsed.letter] / denom : 1 / optKeys.length;

    const rawDelta = normPTrue - parsed.conf;
    const clipped = Math.max(-DELTA, Math.min(DELTA, rawDelta));
    const adj = parsed.conf + ALPHA * clipped;
    const binC = Math.min(9, Math.floor(parsed.conf * 10));
    const binS = Math.min(9, Math.floor(normPTrue * 10));
    const gated = Math.abs(binC - binS) <= 1;

    return {
      item,
      answer: parsed.letter,
      correct: parsed.letter === item.correct,
      conf: parsed.conf,
      normPTrue,
      gated,
      adj: gated ? parsed.conf : adj,
    };
  }

  let records: RunSuccess[] = [];

  const renderOne = (r: RunSuccess) => {
    oneqEmpty.hidden = true;
    oneqCard.hidden = false;
    oqDom.textContent = r.item.d;
    oqQ.textContent = r.item.q;
    oqAns.textContent = `${r.answer}) ${r.item.opts[r.answer]}`;
    oqVerdict.innerHTML = r.correct
      ? '<span style="color:var(--good)">✓ actually correct</span>'
      : '<span style="color:var(--accent)">✗ actually wrong</span>';

    const c = Math.round(r.conf * 100);
    const s = Math.round(r.normPTrue * 100);
    const gap = s - c;

    oqBarC.style.width = "0%";
    oqBarS.style.width = "0%";
    oqValC.textContent = `${c}%`;
    oqValS.textContent = `${s}%`;
    requestAnimationFrame(() => {
      oqBarC.style.width = `${c}%`;
      oqBarS.style.width = `${s}%`;
    });

    if (gap < -2) {
      oqGap.innerHTML =
        `The model stated <strong>${c}%</strong> confidence, while its own self-check rates that answer at <strong>${s}%</strong> ` +
        `(<strong style="color:var(--accent)">${gap} pt</strong> gap). SECL nudges stated confidence <strong>down</strong> toward the self-check` +
        (r.correct
          ? "."
          : " — the exact overconfident-and-wrong failure mode it targets.");
    } else if (gap > 2) {
      oqGap.innerHTML =
        `The model understated: <strong>${c}%</strong> stated vs <strong>${s}%</strong> on its self-check ` +
        `(<strong style="color:var(--blue)">+${gap} pts</strong>). SECL nudges confidence <strong>up</strong> toward what it knows.`;
    } else {
      oqGap.innerHTML = `Stated confidence (${c}%) already matches the self-check (${s}%). The bin gate leaves it unchanged.`;
    }
  };

  const appendLogRow = (r: RunSuccess) => {
    if (logBody.querySelector("td[colspan]")) logBody.innerHTML = "";
    const tr = document.createElement("tr");
    const qShort =
      r.item.q.length > 46 ? `${r.item.q.slice(0, 46)}…` : r.item.q;
    tr.innerHTML =
      `<td>${escapeHtml(r.item.d)} · ${escapeHtml(qShort)}</td>` +
      `<td>${r.answer}</td>` +
      `<td>${r.correct ? '<span class="ok">✓</span>' : '<span class="no">✗</span>'}</td>` +
      `<td>${Math.round(r.conf * 100)}%</td>` +
      `<td>${Math.round(r.normPTrue * 100)}%</td>` +
      `<td>${r.gated ? '<span class="skip">skip</span>' : "update"}</td>` +
      `<td>${Math.round(r.adj * 100)}%</td>`;
    logBody.appendChild(tr);
  };

  const setBusy = (busy: boolean) => {
    runBtn.disabled = busy;
    runBtn.textContent = busy ? "Running…" : "Run a question →";
  };

  runBtn.addEventListener("click", async () => {
    setBusy(true);
    statusEl.classList.remove("err");
    try {
      const item =
        SECL_QUESTIONS[Math.floor(Math.random() * SECL_QUESTIONS.length)];
      statusEl.textContent = `Asking the model a ${item.d} question…`;
      const result = await runQuestion(item);
      if (result.failed) {
        statusEl.classList.add("err");
        statusEl.textContent = `Could not parse the model reply (${result.raw}). Try Gemini 2.0 Flash or OpenRouter.`;
      } else {
        records.push(result);
        appendLogRow(result);
        renderOne(result);
        const correctCount = records.filter((r) => r.correct).length;
        statusEl.textContent = `Ran ${records.length} question${records.length > 1 ? "s" : ""} · ${correctCount} correct so far.`;
      }
    } catch (err) {
      statusEl.classList.add("err");
      const msg = err instanceof Error ? err.message : String(err);
      statusEl.textContent = `Error: ${msg} · If this is CORS, switch provider to OpenRouter.`;
    } finally {
      setBusy(false);
    }
  });

  resetBtn.addEventListener("click", () => {
    records = [];
    logBody.innerHTML =
      '<tr><td colspan="7" style="color:var(--muted)">No runs yet.</td></tr>';
    oneqCard.hidden = true;
    oneqEmpty.hidden = false;
    statusEl.classList.remove("err");
    statusEl.textContent = "Reset. Ready to run.";
  });
}

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

initProblemGauge(reducedMotion);
initGapTabs();
initReliabilityDiagrams(reducedMotion);
initMethodPipeline();
initLiveDemo();
