import { p, oval, ink, mint, red, gold, blue } from "./lessons";

const step = (text, ...paths) => ({ text, paths });
function rider(x, subject, index) {
  const { name, head, color } = subject;
  const shirt = index ? gold : mint;
  const local = (...paths) =>
    paths.map((q) => ({
      ...q,
      transform: `translate(${x} 0) ${q.transform || ""}`,
    }));
  const steps = [
    step(
      `Draw a little shirt for the ${name} on the seat.`,
      ...local(p("M-9 93L-5 76Q0 67 10 72L16 93Q6 98 -9 93Z", shirt, 2.5)),
    ),
    step(
      "Bend a leg to the pedal. Reach an arm to the handle.",
      ...local(
        p("M-6 95L14 107L8 125L18 126M10 79L22 90L34 84", "none", 6),
        p("M-6 95L14 107L8 125L18 126M10 79L22 90L34 84", "none", 2.4, shirt),
      ),
    ),
  ];
  if (name === "alien") {
    const body = color || (index ? "#d59bf9" : blue);
    steps.push(
      step(
        "Make a round head with two curly antennae.",
        ...local(
          p("M-3 39Q-11 24 -16 32M12 38Q15 22 22 28", "none", 2.5),
          oval(-16, 32, 3, 3, gold, 2),
          oval(22, 28, 3, 3, gold, 2),
          p(
            "M-16 56Q-16 35 5 35Q27 35 27 56Q27 74 5 74Q-16 74 -16 56Z",
            body,
            2.6,
          ),
        ),
      ),
      step(
        "Draw three eyes and a big happy grin.",
        ...local(
          ...[-6, 5, 16].map((a) => oval(a, 52, 3, 4, ink)),
          p("M-2 62Q5 70 12 62", "none", 2.5),
        ),
      ),
    );
  } else {
    const shapes = head.steps.flatMap((s) => s.paths);
    const base = shapes[0].fill;
    const placed = shapes.map((q) => ({
      ...q,
      fill: color && q.fill === base ? color : q.fill,
      transform: `translate(${x + 5} 53) scale(.30) translate(-100 -95) ${q.transform}`,
    }));
    steps.push(
      step(
        `Outline the ${name}’s head above the shirt.`,
        ...placed.slice(0, 1),
      ),
    );
    if (placed.length > 1)
      steps.push(step("Add the face and little details.", ...placed.slice(1)));
  }
  return steps;
}

export function bicycle(riders, tandem, color = red) {
  const front = tandem ? 168 : 108,
    seats = tandem ? [51, 111] : [51];
  const frame = (d) => [p(d, "none", 6), p(d, "none", 2.7, color)];
  const steps = [
    step(
      "Draw two big circles for the wheels.",
      ...[32, front].map((x) => oval(x, 132, 26, 26, "#fff", 4)),
    ),
    step(
      "Add a hub in each wheel and lines for spokes.",
      ...[32, front].flatMap((x) => [
        p(`M${x - 18} 114l36 36m-36 0l36-36`, "none", 1.5),
        oval(x, 132, 4, 4, gold, 2),
      ]),
    ),
    step(
      "Connect the wheels with triangles for the frame.",
      ...frame(
        `M32 132L53 104L65 132H${front - 43}L${front - 16} 104H53M32 132H65M${front} 132L${front - 20} 92`,
      ),
      ...(tandem ? frame("M113 104L125 132") : []),
    ),
    step(
      "Add a saddle and handlebars for each seat.",
      ...seats.flatMap((x) => [
        p(`M${x} 94l3 11m-11-11h20M${x + 40} 104l-3-18h-7`, "none", 4),
      ]),
    ),
    step(
      "Give each rider a round pedal gear.",
      ...seats.flatMap((x) => [
        oval(x + 14, 132, 7, 7, gold, 2.5),
        p(`M${x + 14} 132l-6-7h8`, "none", 2.5),
      ]),
    ),
    ...riders.flatMap((person, i) => rider(seats[i], person, i)),
  ];
  return {
    steps,
    transform: tandem
      ? riders.length
        ? ""
        : "translate(0 -25)"
      : "translate(16 -14) scale(1.2)",
  };
}
