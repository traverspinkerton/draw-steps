import {
  Output,
  BufferTarget,
  WebMOutputFormat,
  CanvasSource,
} from "mediabunny";
import { progress, paint, coloring } from "./progress";
export async function video(svg, lesson, update, signal) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  const output = new Output({
    format: new WebMOutputFormat(),
    target: new BufferTarget(),
  });
  const source = new CanvasSource(canvas, { codec: "vp9", bitrate: 1300000 });
  const fps = 20,
    frames = 6 * fps;
  output.addVideoTrack(source, { frameRate: fps });
  const inverse = svg.getScreenCTM().inverse();
  const groups = lesson.steps.map((step, i) =>
    step.paths.map((q, j) => {
      const el = svg.children[i].children[j];
      return {
        ...q,
        el,
        path: new Path2D(q.d),
        matrix: inverse.multiply(el.getScreenCTM()),
        length: el.getTotalLength(),
      };
    }),
  );
  await output.start();
  ctx.textAlign = "center";
  ctx.lineCap = ctx.lineJoin = "round";
  for (let i = 0; i <= groups.length; i++) {
    for (let frame = 0; frame < frames; frame++) {
      if (signal.aborted) {
        await output.cancel();
        return;
      }
      const n = i * frames + frame;
      ctx.fillStyle = "#fffbf3";
      ctx.fillRect(0, 0, 960, 720);
      ctx.fillStyle = "#7852ed";
      ctx.font = "600 33px Fredoka";
      ctx.fillText(lesson.title, 480, 47, 850);
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.roundRect(45, 68, 870, 510, 26);
      ctx.fill();
      ctx.save();
      ctx.translate(220, 76);
      ctx.scale(2.6, 2.6);
      const fractions = progress(
        (groups[i] || []).map((q) => q.length),
        frame / frames,
      );
      for (let k = 0; k <= i && k < groups.length; k++) {
        groups[k].forEach((shape, j) => {
          const { el, path, matrix, length } = shape;
          const { stroke, w, fill } = paint(
            shape,
            k,
            groups.length,
            i + frame / frames - groups.length,
          );
          const f = k < i ? 1 : fractions[j];
          if (!f) return;
          ctx.save();
          ctx.transform(
            matrix.a,
            matrix.b,
            matrix.c,
            matrix.d,
            matrix.e,
            matrix.f,
          );
          if (fill !== "none" && f > 0.87) {
            ctx.globalAlpha = Math.min(1, (f - 0.87) / 0.13);
            ctx.fillStyle = fill;
            ctx.fill(path);
            ctx.globalAlpha = 1;
          }
          if (w || f < 1) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = w || 1.5;
            if (f < 1) ctx.setLineDash([length * f, length + 1]);
            ctx.stroke(path);
          }
          ctx.restore();
          if (f < 1) {
            const pos = el.getPointAtLength(length * f).matrixTransform(matrix);
            ctx.fillStyle = "#7852ed";
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }
      ctx.restore();
      ctx.fillStyle = "#7852ed";
      ctx.font = "600 24px Fredoka";
      ctx.fillText(`Step ${i + 1} of ${groups.length + 1}`, 480, 615);
      ctx.fillStyle = "#30283b";
      ctx.font = "800 27px Nunito";
      ctx.fillText(lesson.steps[i]?.text ?? coloring, 480, 654, 880);
      ctx.font = "700 14px Nunito";
      ctx.fillStyle = "#797087";
      ctx.fillText(
        lesson.prompt && !lesson.ai
          ? "Doodlepop • Adapted Twemoji by Twitter and contributors • creativecommons.org/licenses/by/4.0/"
          : "Doodlepop",
        480,
        698,
      );
      await source.add(n / fps, 1 / fps);
      if (n % 10 === 0)
        update(Math.floor((n * 100) / (frames * (groups.length + 1))));
    }
  }
  await output.finalize();
  if (signal.aborted) return;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([output.target.buffer], { type: "video/webm" }),
  );
  link.download = lesson.title + ".webm";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
