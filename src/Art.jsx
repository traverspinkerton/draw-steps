import React, { useLayoutEffect, useRef } from "react";
import { progress, paint } from "./progress";
import { Spark } from "./Decor";
export function Art({ lesson, time = Infinity, thumb = false }) {
  const ref = useRef();
  const current = Math.floor(time);
  useLayoutEffect(() => {
    if (thumb) return;
    const svg = ref.current,
      pen = svg.lastElementChild;
    pen.style.display = "none";
    const group = svg.children[current];
    if (!group || group === pen) return;
    const paths = [...group.children];
    const lengths = paths.map((el) => el.getTotalLength());
    const fractions = progress(lengths, time - current);
    paths.forEach((path, i) => {
      const f = fractions[i];
      path.style.visibility = f === 0 ? "hidden" : "visible";
      path.style.strokeDasharray =
        f < 1 ? `${lengths[i] * f} ${lengths[i] + 1}` : "none";
      path.style.fillOpacity = Math.max(0, (f - 0.87) / 0.13);
      path.style.strokeWidth =
        f < 1 && !Number(path.getAttribute("stroke-width"))
          ? "1.5"
          : path.getAttribute("stroke-width");
      if (f > 0 && f < 1) {
        const point = path
          .getPointAtLength(lengths[i] * f)
          .matrixTransform(
            svg.getScreenCTM().inverse().multiply(path.getScreenCTM()),
          );
        pen.style.display = "";
        pen.setAttribute(
          "transform",
          `translate(${point.x} ${point.y}) rotate(35)`,
        );
      }
    });
  }, [time, lesson, thumb]);
  return (
    <svg
      ref={ref}
      className="art"
      viewBox="0 0 200 190"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {thumb && (
        <g stroke="#423448">
          <Spark x={10} y={58} size={0.65} />
          <Spark x={191} y={126} size={0.82} />
          <path
            d="M178 55v12m-6-6h12M17 132v10m-5-5h10"
            strokeWidth="3"
            stroke="white"
          />
        </g>
      )}
      {lesson.steps.map(({ paths }, i) => (
        <g
          key={i + (i === current ? "active" : "")}
          transform={lesson.transform}
          visibility={i > current ? "hidden" : "visible"}
        >
          {paths.map((path, j) => {
            const { d, transform } = path;
            const { fill, w, stroke } = paint(
              path,
              i,
              lesson.steps.length,
              time - lesson.steps.length,
            );
            return (
              <path
                key={j}
                d={d}
                fill={fill}
                stroke={stroke}
                strokeWidth={w}
                transform={transform}
              />
            );
          })}
        </g>
      ))}
      {!thumb && (
        <g stroke="#30283b" strokeWidth="1.2" style={{ display: "none" }}>
          <path fill="#ffcf3e" d="M0 0L-4-9V-33H4V-9Z" />
          <path d="M0 0L-4-9H4Z" fill="#ffe6bc" />
          <rect x="-4" y="-37" width="8" height="6" rx="2" fill="#ff91a6" />
        </g>
      )}
    </svg>
  );
}
