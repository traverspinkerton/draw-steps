import { bicycle } from "./bicycle";
import { library, p, oval } from "./lessons";
const colors = {
  pink: "#ff92c4",
  red: "#ff6458",
  green: "#5ad09a",
  blue: "#6eb9ff",
  yellow: "#ffda50",
  purple: "#b18afa",
  orange: "#ff9e52",
  brown: "#bf815f",
  black: "#565265",
  white: "#fffdf8",
  teal: "#35c9c8",
};
const aliases = {
  kid: "child",
  children: "child",
  orange: "tangerine",
  kittycat: "cat face",
  puppy: "dog face",
  doggy: "dog face",
  dog: "dog face",
  bunny: "rabbit face",
  bear: "bear",
  teddy: "teddy bear",
  panda: "panda",
  fish: "tropical fish",
  apple: "red apple",
  tree: "evergreen tree",
  car: "automobile",
  racecar: "racing car",
  plane: "airplane",
  ball: "soccer ball",
  football: "american football",
  boat: "sailboat",
  bike: "bicycle",
  truck: "delivery truck",
  heart: "red heart",
  sun: "sun with face",
  moon: "crescent moon",
  earth: "globe showing americas",
  planet: "ringed planet",
  saturn: "ringed planet",
  cake: "birthday cake",
  donut: "doughnut",
  icecream: "ice cream",
  pizza: "pizza",
  hat: "top hat",
  glasses: "glasses",
  poop: "pile of poo",
  home: "house",
  bee: "honeybee",
  pony: "horse face",
  cap: "billed cap",
  ladybug: "lady beetle",
  tiger: "tiger face",
  lion: "lion",
  snake: "snake",
  snow: "snowflake",
  snowman: "snowman without snow",
  squirrel: "chipmunk",
  balloon: "balloon",
  mermaid: "mermaid",
  ship: "ship",
  space: "ringed planet",
  ocean: "water wave",
  rain: "cloud with rain",
  star: "star",
  fox: "fox",
  dragon: "dragon face",
  ufo: "flying saucer",
};
function describe(path) {
  const shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
  shape.setAttribute("d", path.d);
  const length = shape.getTotalLength();
  const points = Array.from({ length: 41 }, (_, i) =>
    shape.getPointAtLength((length * i) / 40),
  );
  const xs = points.map((point) => point.x),
    ys = points.map((point) => point.y);
  const width = Math.max(...xs) - Math.min(...xs),
    height = Math.max(...ys) - Math.min(...ys);
  const centerX = Math.min(...xs) + width / 2,
    centerY = Math.min(...ys) + height / 2;
  const where =
    centerY < 11
      ? "near the top"
      : centerY > 25
        ? "near the bottom"
        : centerX < 12
          ? "on the left"
          : centerX > 24
            ? "on the right"
            : "in the middle";
  const kind =
    width > height * 3
      ? "wide, flat shape"
      : height > width * 3
        ? "long, thin shape"
        : Math.max(width, height) < 6
          ? "little detail"
          : "shape";
  return "Draw the " + kind + " " + where + ".";
}
let cache;
async function getDictionary() {
  if (!cache)
    cache = await (
      await fetch(`${import.meta.env.BASE_URL}drawings.json`)
    ).json();
  return cache;
}
function fromSvg(svg, name) {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const shapes = Array.from(doc.querySelectorAll("path,circle,ellipse,rect"))
    .map((el) => {
      const a = (k) => Number(el.getAttribute(k)),
        c = el.closest("[fill]")?.getAttribute("fill") || "#333";
      let path;
      if (el.tagName === "path") path = p(el.getAttribute("d"), c, 0.43);
      else if (el.tagName === "rect")
        path = p(
          `M${a("x")} ${a("y")}h${a("width")}v${a("height")}h-${a("width")}Z`,
          c,
          0.43,
        );
      else
        path = oval(
          a("cx"),
          a("cy"),
          a("r") || a("rx"),
          a("r") || a("ry"),
          c,
          0.43,
        );
      return {
        ...path,
        transform:
          "translate(26 16) scale(4.1) " + (el.getAttribute("transform") || ""),
      };
    })
    .filter((x) => x.d);
  const count = Math.min(
    shapes.length,
    Math.min(9, Math.max(4, Math.ceil(shapes.length / 3))),
  );
  return {
    title: name,
    steps: Array.from({ length: count }, (_, i) => {
      const paths = shapes.slice(
        Math.floor((i * shapes.length) / count),
        Math.floor(((i + 1) * shapes.length) / count),
      );
      const text =
        i === 0
          ? `Trace the first shape for the ${name}.`
          : i === count - 1
            ? "Finish with the last little details."
            : paths.length === 1
              ? describe(paths[0])
              : `Add these ${paths.length} shapes, one at a time.`;
      return { paths, text };
    }),
  };
}
export async function generate(input) {
  const dict = await getDictionary();
  const words = input
    .toLowerCase()
    .replace(/t[- ]rex/g, "trex")
    .replace(
      /bicycle built for two|two[- ]seat(?:er)? (?:bike|bicycle)|tandem bike/g,
      "tandem bicycle",
    )
    .replace(/rocket ship/g, "rocket")
    .replace(/outer space/g, "space")
    .replace(/[^a-z0-9 ]/g, " ")
    .trim()
    .split(/\s+/);
  // Details already drawn in a library lesson should not create a second subject.
  const details = {
    "Happy Cupcake": ["frosting", "sprinkles", "cherry", "top", "icing"],
    "Baby Dino": ["spots", "spikes", "tail"],
    "Rocket Ship": ["flames", "flame", "window", "fins"],
    "Cozy Kitty": ["stripes", "striped", "whiskers"],
    "Sunny Flower": ["petals", "leaves"],
    "Blue Whale": ["water", "splash", "drops"],
    "Sweet Strawberry": ["seeds", "leaves"],
  };
  const builtIn = library.find((item) =>
    item.words.split(" ").some((word) => words.includes(word)),
  );
  const items = [];
  let color,
    quantity = 1;
  const missing = [];
  const tandem = words.includes("tandem") && words.includes("bicycle");
  const cycling =
    tandem ||
    (words.some((x) =>
      ["ride", "rides", "riding", "on", "pedaling"].includes(x),
    ) &&
      words.some((x) => ["bike", "bicycle"].includes(x)));
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (tandem && word === "tandem") continue;
    if (details[builtIn?.title]?.includes(word)) continue;
    if (["two", "2", "three", "3"].includes(word)) {
      quantity = ["two", "2"].includes(word) ? 2 : 3;
      continue;
    }
    if (
      Object.hasOwn(colors, word) &&
      !(word === "orange" && i === words.length - 1)
    ) {
      color = colors[word];
      continue;
    }
    if (
      [
        "a",
        "an",
        "with",
        "and",
        "my",
        "the",
        "in",
        "to",
        "draw",
        "drawing",
        "how",
        "wearing",
        "of",
        "on",
        "at",
        "is",
        "cute",
        "little",
        "small",
        "big",
        "please",
        "me",
        "make",
        "riding",
        "ride",
        "rides",
        "pedaling",
        "are",
        "beside",
        "below",
        "baby",
        "happy",
        "cartoon",
        "kawaii",
        "friendly",
        "side",
        "together",
        "sitting",
        "by",
        "under",
        "over",
        "above",
        "next",
      ].includes(word)
    )
      continue;
    const key = word
      .replace(/ies$/, "y")
      .replace(/xes$/, "x")
      .replace(/s$/, "");
    const built = library.find((x) =>
      x.words.split(" ").some((w) => w === word || w === key),
    );
    const name = [4, 3, 2]
      .map((n) => words.slice(i, i + n).join(" "))
      .find((n) => n.includes(" ") && Object.hasOwn(dict, n));
    const match =
      name ||
      [aliases[word], aliases[key], word, key].find((n) =>
        Object.hasOwn(dict, n),
      );
    const drawing = name
      ? fromSvg(dict[name], name)
      : built || (match && fromSvg(dict[match], match));
    if (!drawing?.steps.length) {
      missing.push(word);
      continue;
    }
    if (name) i += name.split(" ").length - 1;
    for (let n = 0; n < quantity; n++)
      items.push({ drawing, color, word: key, label: name || word });
    quantity = 1;
    color = undefined;
  }
  const meta = {
    title: input[0].toUpperCase() + input.slice(1),
    prompt: input,
    bg: "#e4dfff",
  };
  const bike = items.find((x) => x.drawing.title === "bicycle");
  if (cycling && bike) {
    const people = items.filter((x) => x !== bike);
    const riders = [];
    const faces = {
      kitty: "cat face",
      kitten: "cat face",
      puppy: "dog face",
      bunny: "rabbit face",
      doggy: "dog face",
      kid: "child",
      children: "child",
    };
    for (const person of people) {
      const name = person.word;
      const key =
        faces[name] ||
        [name + " face", name].find((x) => Object.hasOwn(dict, x));
      if (
        name === "alien" ||
        (key &&
          (/ face$/.test(key) ||
            [
              "bear",
              "fox",
              "lion",
              "panda",
              "robot",
              "girl",
              "boy",
              "child",
              "koala",
              "frog",
              "hamster",
              "teddy bear",
              "owl",
              "unicorn",
              "penguin",
              "tiger",
              "monkey",
            ].includes(key)))
      ) {
        riders.push({
          name,
          color: person.color,
          head: name === "alien" ? null : fromSvg(dict[key], key),
        });
      } else missing.push(person.label);
    }
    if (riders.length > 2) missing.push("more than two riders");
    const double = tandem || riders.length === 2;
    if (missing.length || (!riders.length && words.includes("riding"))) {
      return {
        missing,
        alternative: double
          ? "Two aliens riding a tandem bicycle"
          : "A cat riding a bike",
      };
    }
    return { ...meta, ...bicycle(riders, double, bike.color) };
  }
  if (items.length > 3) missing.push(...items.slice(3).map((x) => x.label));
  if (missing.length)
    return {
      missing,
      alternative: items.length
        ? items
            .slice(0, 3)
            .map((x) => x.label)
            .join(" and ")
        : "A cat and a dog riding a tandem bicycle",
    };
  if (!items.length) return null;
  const steps = [];
  items.forEach(({ drawing, color }, i) => {
    let scale = items.length === 1 ? 1 : items.length === 2 ? 0.56 : 0.38;
    let x = ((i + 0.5) * 200) / items.length,
      y = 95;
    if (items.length === 2) {
      const accessory = /\b(hat|crown|cap)$/.test(items[1].drawing.title);
      const below = /\b(under|below)\b/i.test(input);
      if (
        accessory ||
        below ||
        /\b(on|riding|above|over)\b/.test(input.toLowerCase())
      ) {
        scale = accessory ? (i ? 0.32 : 0.77) : 0.56;
        x = 100;
        y = accessory
          ? i
            ? items[0].drawing.title === "Cozy Kitty"
              ? 53
              : 40
            : 116
          : Boolean(i) !== below
            ? 137
            : 54;
      } else if (/\b(space|sky|moon|sun|stars?)\b/i.test(items[1].word)) {
        scale = i ? 0.33 : 0.78;
        x = i ? 165 : 78;
        y = i ? 36 : 110;
      }
    }
    const base = drawing.steps
      .flatMap((s) => s.paths)
      .find((q) => q.fill !== "none")?.fill;
    drawing.steps.forEach((step, j) =>
      steps.push({
        text:
          !j && i
            ? "Now add the " + drawing.title.toLowerCase() + "."
            : step.text,
        paths: step.paths.map((q) => ({
          ...q,
          fill: color && q.fill === base ? color : q.fill,
          transform: `translate(${x} ${y}) scale(${scale}) translate(-100 -95) ${drawing.transform || ""} ${q.transform || ""}`,
        })),
      }),
    );
  });
  return { ...meta, steps };
}
