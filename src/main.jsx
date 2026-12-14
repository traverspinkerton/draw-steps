import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Download,
  Heart,
  Volume2,
  VolumeX,
  Sparkles,
  Dices,
  PawPrint,
  Apple,
  Flower2,
  Rocket,
  LayoutGrid,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  X,
  Layers,
  ChevronRight,
  PencilLine,
} from "lucide-react";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import { library } from "./lessons";
import { coloring } from "./progress";
import { levels, modes, adapt } from "./difficulty";
import { generate } from "./generate";
import { Rainbow, Pencil } from "./Decor";
import { Art } from "./Art";
import "./style.css";
const hasLocalAI = import.meta.env.VITE_STATIC !== "1";
const filters = [
  ["All", LayoutGrid],
  ["Animals", PawPrint],
  ["Food", Apple],
  ["Nature", Flower2],
  ["Fun stuff", Rocket],
];
let audio;
function chime(freq = 523) {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  const osc = audio.createOscillator(),
    volume = audio.createGain(),
    t = audio.currentTime;
  osc.frequency.value = freq;
  volume.gain.setValueAtTime(0.075, t);
  volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  osc.connect(volume).connect(audio.destination);
  osc.start();
  osc.stop(t + 0.42);
}
function Player({ lesson, close, heart, soundButton, sound }) {
  const [time, seek] = useState(0.005),
    [playing, play] = useState(true),
    [speed, rate] = useState(1);
  const [percent, setPercent] = useState(null);
  const abort = useRef();
  useEffect(() => () => abort.current?.abort(), []);
  async function download() {
    abort.current = new AbortController();
    setPercent(0);
    try {
      const { video } = await import("./export");
      if (!abort.current.signal.aborted)
        await video(
          dialog.current.querySelector(".art"),
          lesson,
          setPercent,
          abort.current.signal,
        );
      setPercent(null);
    } catch {
      setPercent(-1);
    }
  }
  const dialog = useRef(),
    count = lesson.steps.length + 1,
    done = time >= count,
    index = Math.min(count - 1, Math.floor(time));
  useEffect(() => {
    dialog.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  useEffect(() => {
    if (!playing || done) return;
    let prev = performance.now(),
      id;
    function tick(t) {
      const dt = Math.max(0, Math.min(100, t - prev));
      prev = t;
      seek((x) => Math.min(count, x + (dt * speed) / 6000));
      id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, speed, done]);
  useEffect(() => {
    if (sound) chime(done ? 1046 : 523 + index * 24);
  }, [index, done]);
  function jump(i) {
    seek(i + (playing && !done ? 0.004 : 0.8));
  }
  function toggle() {
    if (done) {
      seek(0.005);
      play(true);
    } else play(!playing);
  }
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      aria-label={lesson.title}
    >
      <div className="inner">
        <div className="bar">
          <h2>{lesson.title}</h2>
          {soundButton}
          {heart}
          <button className="round" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <div className="paper" style={{ backgroundColor: lesson.bg }}>
          <Art lesson={lesson} time={time} />
        </div>
        <div className="instruction">
          <b>{done ? "Hooray!" : `Step ${index + 1} of ${count}`}</b>
          {done
            ? "You did it! Sign your drawing."
            : (lesson.steps[index]?.text ?? coloring)}
        </div>
        <input
          className="timeline"
          aria-label="Video progress"
          type="range"
          min="0"
          max={count}
          step=".001"
          value={time}
          onChange={(e) => seek(+e.target.value)}
        />
        <div className="controls">
          <button
            aria-label="Replay step"
            onClick={() => {
              seek(index + 0.005);
              play(true);
            }}
          >
            <RotateCcw />
          </button>
          <button
            aria-label="Previous step"
            disabled={!index && !done}
            onClick={() => jump(done ? index : index - 1)}
          >
            <SkipBack />
          </button>
          <button
            className="primary round"
            aria-label={done ? "Replay" : playing ? "Pause" : "Play"}
            onClick={toggle}
          >
            {done ? (
              <RotateCcw />
            ) : playing ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </button>
          <button
            aria-label="Next step"
            disabled={done}
            onClick={() =>
              index + 1 === count ? seek(count) : jump(index + 1)
            }
          >
            <SkipForward />
          </button>
          <button
            aria-label="Playback speed"
            onClick={() =>
              rate(
                speed === 1 ? 0.5 : speed === 0.5 ? 1.5 : speed === 1.5 ? 2 : 1,
              )
            }
          >
            {speed}×
          </button>
        </div>
        {window.VideoEncoder && (
          <button
            className="download"
            onClick={download}
            disabled={percent !== null && percent >= 0}
          >
            <Download />
            {percent === null
              ? "Download video"
              : percent === -1
                ? "Couldn’t export. Try again"
                : `Making video… ${percent}%`}
          </button>
        )}
      </div>
    </dialog>
  );
}
function saved() {
  try {
    return (JSON.parse(localStorage.getItem("doodlepop")) || []).map((item) => {
      if (!item.prompt)
        return library.find((x) => x.title === item.title) || item;
      return {
        ...item,
        steps: item.steps.filter(
          (s) => !s.text.startsWith("Now color in your "),
        ),
      };
    });
  } catch {
    return [];
  }
}
function preference(key, initial) {
  try {
    return [0, 1, 2].includes(Number(localStorage.getItem(key)))
      ? Number(localStorage.getItem(key))
      : initial;
  } catch {
    return initial;
  }
}
function App() {
  const [level, changeLevel] = useState(() => preference("artistLevel", 0));
  const [mode, changeMode] = useState(() => preference("artistMode", 0));
  const [preview, setPreview] = useState(null);
  const pending = useRef();

  function setting(label, options, value, change, key) {
    return (
      <label>
        {label}
        <select
          disabled={busy}
          aria-label={label}
          value={value}
          onChange={(e) => {
            change(Number(e.target.value));
            setPreview(null);
            warn("");
            try {
              localStorage.setItem(key, e.target.value);
            } catch {}
          }}
        >
          {options.map((name, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
      </label>
    );
  }

  const [favorites, setFavorites] = useState(saved),
    [category, filter] = useState("All"),
    [lesson, open] = useState(null),
    [sound, mute] = useState(true),
    [prompt, type] = useState(""),
    [error, warn] = useState(""),
    [busy, setBusy] = useState(false);
  const activeLesson = React.useMemo(
    () => lesson && adapt(lesson, level),
    [lesson, level],
  );
  const input = useRef();
  const isSaved = category === "Saved";
  const list = isSaved
    ? favorites
    : library.filter((x) => category === "All" || x.category === category);
  const soundButton = (
    <button
      className="round"
      aria-label={sound ? "Mute sounds" : "Enable sounds"}
      onClick={() => {
        if (!sound) chime();
        mute(!sound);
      }}
    >
      {sound ? <Volume2 /> : <VolumeX />}
    </button>
  );
  function heart(item) {
    const active = favorites.some((x) => x.title === item.title);
    return (
      <button
        className="round heart"
        aria-label={(active ? "Remove " : "Save ") + item.title}
        aria-pressed={active}
        onClick={() => {
          const next = active
            ? favorites.filter((x) => x.title !== item.title)
            : [item, ...favorites];
          if (sound) chime(active ? 390 : 784);
          setFavorites(next);
          try {
            localStorage.setItem("doodlepop", JSON.stringify(next));
          } catch {
            warn("Storage is full. New favorites will last until you reload.");
          }
        }}
      >
        <Heart fill={active ? "currentColor" : "none"} />
      </button>
    );
  }
  async function create(e, idea = prompt.trim(), refresh = false) {
    e.preventDefault();
    if (!prompt.trim()) {
      warn("Tell me what to draw first!");
      input.current.focus();
      return;
    }
    warn("");
    setPreview(null);
    setBusy(true);
    const controller = new AbortController();
    pending.current = controller;
    try {
      const result =
        !hasLocalAI || mode === 0 || /\bstitch\b/i.test(idea)
          ? await generate(idea)
          : null;
      const restricted =
        /\b(stitch|mickey mouse|pikachu|spongebob|super mario)\b/i.test(idea);
      const useAI =
        hasLocalAI &&
        (mode !== 0 ||
          !result ||
          result.missing ||
          (!result.transform &&
            /\b(holding|wearing|standing|flying|playing|sleeping|inside|behind)\b/i.test(
              idea,
            ) &&
            !/(crown|cap|hat)/i.test(idea)));
      if (useAI && !restricted) {
        let aiHandled = false;
        try {
          const response = await fetch("/api/illustrate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idea, level, detail: mode === 2, refresh }),
            signal: controller.signal,
          });
          if (!response.ok) throw Error("local");
          const data = await response.json();
          if (data.decline) {
            warn(
              "Try an original, kid-friendly idea like two aliens riding a tandem bicycle.",
            );
            return;
          }
          setPreview({
            title: idea[0].toUpperCase() + idea.slice(1),
            prompt: idea,
            bg: "#e4dfff",
            steps: data.steps,
            ai: true,
            level,
          });
          aiHandled = true;
        } catch (aiError) {
          if (controller.signal.aborted || mode !== 0 || !result) throw aiError;
        }
        if (aiHandled) return;
      }
      if (restricted && !result?.missing) {
        warn("Try an original character like a friendly three-eyed alien.");
        return;
      }
      if (result?.missing) {
        const { missing, alternative } = result;
        warn(
          <div className="suggestion">
            <strong>
              {missing.length
                ? "I couldn’t draw “" + missing.join("”, “") + "” yet."
                : "Who should ride the bike?"}
            </strong>
            <button
              onClick={(event) => {
                type(alternative);
                warn("");
                create(event, alternative);
              }}
            >
              Try “{alternative}” <ChevronRight />
            </button>
          </div>,
        );
        return;
      }
      if (result) {
        open(result);
        warn("");
      } else
        warn(
          "I don’t know that one yet. Try a purple dragon, a puppy or a castle!",
        );
    } catch {
      if (!controller.signal.aborted)
        warn(
          "The local artist couldn’t finish this drawing. Try again or choose a library lesson.",
        );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header>
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}star.svg`} alt="" />
          Doodle<span>pop</span>
        </div>
        <button
          className="saved"
          aria-pressed={isSaved}
          onClick={() => filter(isSaved ? "All" : "Saved")}
        >
          <Heart color="#ff617d" fill="#ff617d" />
          My favorites
        </button>
        {soundButton}
      </header>
      <main>
        <section className="hero">
          <Rainbow />
          <Pencil />
          <h1>
            What should we{" "}
            <span>
              draw?
              <svg viewBox="0 0 200 16">
                <path
                  d="M6 12Q96-3 194 9"
                  fill="none"
                  stroke="#ffce43"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p>Describe your idea and get a step-by-step drawing video!</p>
          <form onSubmit={create}>
            <PencilLine className="hint" />
            <input
              aria-label="What would you like to draw?"
              ref={input}
              disabled={busy}
              maxLength="160"
              value={prompt}
              onChange={(e) => {
                type(e.target.value);
                setPreview(null);
                warn("");
              }}
              placeholder="A cute cat wearing a crown..."
            />
            <button className="primary" disabled={busy}>
              <Sparkles />
              {busy ? "Creating…" : "Create video"}
            </button>
          </form>
          <div className="settings">
            {setting("Difficulty", levels, level, changeLevel, "artistLevel")}
            {hasLocalAI &&
              setting("Engine", modes, mode, changeMode, "artistMode")}
          </div>
          {busy && (
            <div className="waiting" role="status">
              Sketching your drawing…{" "}
              <button onClick={() => pending.current?.abort()}>Cancel</button>
            </div>
          )}
          {error && <div role="alert">{error}</div>}
          {preview && (
            <div className="proof">
              <Art lesson={preview} />
              <div>
                <h3>{preview.title}</h3>
                <small>
                  {levels[level]} · {adapt(preview, level).steps.length + 1}{" "}
                  steps
                </small>
                <button className="primary" onClick={() => open(preview)}>
                  <Play />
                  Start drawing
                </button>
                <button onClick={(e) => create(e, preview.prompt, true)}>
                  <RotateCcw />
                  Try another version
                </button>
              </div>
            </div>
          )}
          <button
            className="surprise"
            onClick={() => {
              warn("");
              open(library[Math.floor(Math.random() * library.length)]);
            }}
          >
            <Dices />
            Surprise me!
          </button>
        </section>
        <section className="library">
          <div className="toolbar">
            <h2>
              {isSaved ? "My favorites" : "Drawing library"}
              <svg viewBox="0 0 32 32">
                <path
                  d="M6 14L9 3M14 19L25 8M18 27l11-3"
                  fill="none"
                  stroke="#ff9464"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </svg>
            </h2>
            <div className="filters">
              {filters.map(([name, Icon]) => (
                <button
                  key={name}
                  aria-pressed={category === name}
                  onClick={() => filter(name)}
                >
                  <Icon />
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="grid">
            {list.map((item) => (
              <article key={item.title}>
                <button className="card" onClick={() => open(item)}>
                  <div className="poster" style={{ background: item.bg }}>
                    <Art lesson={item} thumb />
                  </div>
                  <div className="label">
                    <div>
                      <h3>{item.title}</h3>
                      <small>
                        <Layers />
                        {adapt(item, level).steps.length + 1} steps
                      </small>
                    </div>
                    <span>
                      <Play fill="currentColor" />
                    </span>
                  </div>
                </button>
                {heart(item)}
              </article>
            ))}
          </div>
          {!list.length && (
            <div className="empty">
              <Heart />
              Tap the heart on a drawing to save it here.
              <button onClick={() => filter("All")}>
                Explore drawings <ChevronRight />
              </button>
            </div>
          )}
        </section>
      </main>
      <footer>
        Custom drawings include adapted{" "}
        <a href="https://github.com/twitter/twemoji">
          Twemoji graphics by Twitter and contributors
        </a>{" "}
        · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </footer>
      {lesson && (
        <Player
          lesson={activeLesson}
          close={() => open(null)}
          soundButton={soundButton}
          sound={sound}
          heart={heart(lesson)}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
