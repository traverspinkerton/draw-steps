import { p, oval, gold, mint, pink } from "./lessons";
export const levels = ["Little Artist", "Growing Artist", "Super Artist"];
export const modes = ["Hybrid", "Fast AI", "Detailed AI"];
const accents = [
  {
    text: "Make a sparkle with four curved sides.",
    paths: [
      p("M23 26Q25 36 33 38Q25 40 23 50Q21 40 13 38Q21 36 23 26Z", gold, 2),
    ],
  },
  {
    text: "Add a matching sparkle on the other side.",
    paths: [
      p(
        "M177 29Q179 37 185 39Q179 41 177 49Q175 41 169 39Q175 37 177 29Z",
        mint,
        2,
      ),
    ],
  },
  {
    text: "Add a tiny heart next to your drawing.",
    paths: [p("M23 155C5 145 17 135 23 143C29 135 41 145 23 155Z", pink, 2)],
  },
  {
    text: "Finish the pattern with a few bubbles.",
    paths: [
      oval(176, 151, 5, 5, mint, 2),
      oval(186, 140, 3, 3, pink, 2),
      oval(37, 28, 3, 3, pink, 2),
    ],
  },
];
export function adapt(lesson, level) {
  let steps = lesson.steps.slice();
  const max = [7, 14, 24][level];
  if (!lesson.ai && level > 0 && steps.length < max) {
    const count = level === 1 ? 2 : 4;
    steps.push(
      ...accents.slice(0, count).map((s) => ({
        ...s,
        paths: s.paths.map((q) => ({
          ...q,
          transform: lesson.transform?.startsWith("rotate")
            ? "rotate(-36 100 95)"
            : undefined,
        })),
      })),
    );
  }
  const goal = [4, 7, 14][level];
  while (steps.length < goal) {
    const n = steps.reduce(
      (best, s, i) => (s.paths.length > steps[best].paths.length ? i : best),
      0,
    );
    const step = steps[n];
    if (step.paths.length < 2) break;
    const mid = Math.ceil(step.paths.length / 2);
    steps.splice(
      n,
      1,
      { ...step, paths: step.paths.slice(0, mid) },
      {
        text: "Follow the pencil to finish this part.",
        paths: step.paths.slice(mid),
      },
    );
  }
  if (steps.length > max) {
    const source = steps;
    steps = Array.from({ length: max }, (_, i) => {
      const parts = source.slice(
        Math.floor((i * source.length) / max),
        Math.floor(((i + 1) * source.length) / max),
      );
      return {
        text: parts.map((s) => s.text).join(" "),
        paths: parts.flatMap((s) => s.paths),
      };
    });
  }
  return { ...lesson, steps };
}
