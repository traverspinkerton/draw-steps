// Leave the last quarter of each step still so the artist can catch up.
export function progress(lengths, time) {
  const weights = lengths.map((l) => Math.sqrt(l) + 2);
  let left = Math.min(1, time / 0.75) * weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => {
    const part = left / w;
    left -= w;
    return part > 0.999999 ? 1 : Math.max(0, part);
  });
}

// Use opaque paper for overlapping shapes, then reveal the palette in drawing order.
export const coloring = "Now color your drawing with your favorite colors!";
export function paint(path, index, total, time) {
  const reveal = Math.min(1, Math.max(0, (time / 0.75) * total - index));
  if (reveal === 1) return path;
  const ink = "#30283b";
  const { fill, stroke, w } = path;
  const line = fill === ink || fill === "#333";
  const width = w || (line || path.mask ? 0 : 1.5);
  return {
    fill: fill === "none" ? fill : blend(line ? ink : "#ffffff", fill, reveal),
    stroke: blend(ink, stroke, reveal),
    w: width + (w - width) * reveal,
  };
}
function blend(a, b, t) {
  if (!t || a === b) return a;
  if (!/^#[a-f0-9]{6}$/i.test(b)) return b;
  return (
    "rgb(" +
    [1, 3, 5]
      .map((i) =>
        Math.round(
          parseInt(a.slice(i, i + 2), 16) * (1 - t) +
            parseInt(b.slice(i, i + 2), 16) * t,
        ),
      )
      .join(",") +
    ")"
  );
}
