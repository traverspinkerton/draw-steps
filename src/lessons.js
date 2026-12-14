export const ink = "#30283b",
  white = "#fffdf7",
  pink = "#ff909e",
  gold = "#ffd34a",
  mint = "#72dbab",
  red = "#ff655b",
  blue = "#82caff";
export const p = (d, fill = "none", w = 4, stroke = ink) => ({
  d,
  fill,
  w,
  stroke,
});
export const oval = (x, y, r, h = r, c = ink, w = 0) =>
  p(
    `M${x - r} ${y}a${r} ${h} 0 1 0 ${2 * r} 0a${r} ${h} 0 1 0 ${-2 * r} 0Z`,
    c,
    w,
  );
const eyes = (x, y, g) => [
  oval(x - g, y, 4, 5),
  oval(x + g, y, 4, 5),
  oval(x - g - 5, y + 7, 6, 3.6, pink),
  oval(x + g + 5, y + 7, 6, 3.6, pink),
];
const face = (x, y, g) => [
  ...eyes(x, y, g),
  p(`M${x - 5} ${y + 3}q5 7 10 0`, "none", 3.2),
];
const s = (text, ...paths) => ({ text, paths });
const lesson = (title, category, bg, words, ...steps) => ({
  title,
  category,
  bg,
  words,
  steps,
});
const animal = "Animals",
  food = "Food",
  fun = "Fun stuff",
  nature = "Nature";
const dino = lesson(
  "Baby Dino",
  animal,
  "#cbf3df",
  "dino dinosaur trex",
  s(
    "Start with a round head and a wide snout.",
    p(
      "M102 97C98 76 129 28 87 24C63 20 56 37 53 43C22 43 21 83 52 86L70 87",
      mint,
    ),
  ),
  s(
    "Curve down into a tummy and two little feet.",
    p(
      "M70 87Q70 104 62 119Q55 137 62 148Q54 163 69 163H82Q89 163 89 155Q99 157 110 154Q107 164 118 164H132Q141 164 140 150Q162 145 172 120Q177 107 165 113Q146 125 133 109L106 78",
      mint,
    ),
    { ...p("M71 85L103 76L116 100L68 108Z", mint, 0), mask: true },
  ),
  s(
    "Add a chain of soft spikes along the back.",
    p(
      "M96 26Q117 8 118 41Q141 34 125 60Q149 65 128 80Q151 89 138 111L107 78Q118 40 96 26Z",
      gold,
    ),
  ),
  s(
    "Give your dino a curved belly and tiny arms.",
    p("M71 90Q97 101 92 153L85 151Q59 144 71 110Z", "#fff2ad", 0),
    p(
      "M75 117Q56 125 57 111L67 105M102 108Q85 105 87 118Q91 124 103 120",
      mint,
      3.6,
    ),
    p("M110 154Q114 142 125 143M89 155L87 146", "none", 3.5),
  ),
  s(
    "Draw one shiny eye, a nose and a smile.",
    oval(86, 55, 5, 6),
    oval(85, 53, 1.5, 1.5, white),
    oval(44, 57, 2.4),
    oval(90, 67, 8, 4, pink),
    p("M53 71Q62 78 69 69", "none", 3.4),
  ),
  s(
    "Finish with a few round spots.",
    oval(119, 109, 5, 6, "#38b888"),
    oval(130, 120, 4, 4, "#38b888"),
    oval(114, 122, 3, 3, "#38b888"),
    p("M68 160v-3m7 3v-3m44 4v-3m7 3v-3", "none", 2.5),
  ),
);
const cupcake = lesson(
  "Happy Cupcake",
  food,
  "#ffdae6",
  "cupcake muffin",
  s(
    "Draw a wrapper with sloping sides.",
    p("M46 94L59 151Q61 161 71 161H129Q140 161 142 151L154 94Z", "#be98fa"),
  ),
  s(
    "Add stripes down the wrapper.",
    p(
      "M65 108l7 40m12-40 3 41m13-40v40m16-40-3 40m22-41-7 40",
      "none",
      4,
      "#9565d9",
    ),
  ),
  s(
    "Draw three big swirls of frosting.",
    p(
      "M52 83Q37 64 70 56Q64 40 98 34Q112 31 112 22Q139 31 133 53Q162 62 148 82Q172 108 145 113Q131 115 124 105Q100 124 78 105Q57 123 41 106Q32 93 52 83Z",
      "#ff9dbb",
    ),
    p("M52 83q7-4 15-4M70 56q20 0 33-6m30 3q-3 7-9 9m24 20-12-4", "none", 3.5),
  ),
  s(
    "Top it with a cherry and a curved stem.",
    oval(95, 29, 15, 15, red, 4),
    p("M95 20Q96 7 109 6", "none", 3.5),
    oval(89, 25, 3, 3, white),
  ),
  s("Give the frosting a happy face.", ...face(99, 85, 20)),
  s(
    "Draw short lines for sprinkles.",
    ...[
      [63, 68, white],
      [86, 65, gold],
      [114, 66, white],
      [134, 72, "#9655cb"],
      [54, 94, gold],
      [90, 46, white],
      [144, 98, gold],
    ].map(([x, y, c], i) => p(`M${x} ${y}l6 ${i % 2 ? 4 : -4}`, "none", 4, c)),
  ),
);
const rocket = lesson(
  "Rocket Ship",
  fun,
  "#ddd9ff",
  "rocket spaceship spacecraft",
  s(
    "Draw a long oval with a point at the top.",
    p("M100 12Q50 45 71 128Q100 136 129 128Q150 45 100 12Z", white),
  ),
  s(
    "Mark the tip with a curved line.",
    p("M100 12Q81 25 73 49Q100 58 127 49Q119 25 100 12Z", red),
  ),
  s(
    "Add a fin on each side.",
    p("M66 93Q43 106 49 149L72 128ZM134 93Q157 106 151 149L128 128Z", red),
  ),
  s(
    "Draw two circles for the window.",
    oval(100, 83, 22, 22, blue, 4),
    oval(100, 83, 15, 15, "#65baff", 3),
    p("M93 82q1-5 6-6", "none", 4, white),
  ),
  s(
    "Draw the engine below the rocket.",
    p("M74 129L78 139Q100 145 122 139L126 129Q100 135 74 129Z", "#9aa1cb"),
  ),
  s(
    "Make a big flame with a smaller one inside.",
    p("M84 141Q84 161 100 178Q116 161 116 141Q100 144 84 141Z", "#ff914f"),
    p("M94 144Q94 154 100 165Q106 154 106 144Z", gold, 0),
  ),
);
rocket.transform = "rotate(36 100 95)";
const cat = lesson(
  "Cozy Kitty",
  animal,
  "#ffebbc",
  "cat kitten kitty tabby",
  s(
    "Start with two pointy ears and a round face.",
    p(
      "M44 70Q38 14 51 21L83 39Q100 35 117 39L148 21Q162 18 156 71C184 139 20 139 44 70Z",
      "#ffb352",
    ),
  ),
  s(
    "Draw smaller triangles inside the ears.",
    p("M54 57L52 35L71 45ZM129 45L148 35L146 57Z", pink, 3),
  ),
  s(
    "Add three soft stripes on top.",
    p("M81 41q7 29 11-1m3 0q5 38 11 0m3 0q5 28 11 1", "#de7836", 0),
  ),
  s(
    "Draw a little nose, eyes and whiskers.",
    ...eyes(100, 78, 28),
    p("M96 81h8l-4 4Z", ink, 2),
    p(
      "M89 87q6 8 11-2q5 10 11 2M50 83l-21-4m22 12-19 5m118-13 21-4m-22 12 19 5",
      "none",
      3.3,
    ),
  ),
  s(
    "Curl a long tail around the sleeping spot.",
    p(
      "M55 113C44 128 51 156 82 156H140C180 156 182 111 160 116Q149 117 151 132Q134 136 136 113Q100 129 55 113Z",
      "#ffb352",
    ),
    p("M153 124l15 5m-19 5 12 13", "none", 5, "#dc7b35"),
  ),
  s(
    "Add two paws with tiny toes.",
    oval(78, 143, 18, 13, white, 4),
    oval(119, 143, 18, 13, white, 4),
    p("M74 153v-6m8 6v-6m33 6v-6m8 6v-6", "none", 2.6),
  ),
);
const flower = lesson(
  "Sunny Flower",
  nature,
  "#d4edff",
  "flower daisy sunflower",
  s("Draw a stem with a gentle bend.", p("M100 88Q96 130 102 164", "none", 6)),
  s(
    "Give it two pointy leaves.",
    p(
      "M99 145Q67 151 57 117Q95 117 99 145ZM100 155Q105 121 143 124Q140 154 100 155Z",
      mint,
    ),
  ),
  s(
    "Draw eight round petals.",
    ...Array.from({ length: 8 }, (_, i) => ({
      ...oval(100, 36, 17, 27, gold, 4),
      transform: `rotate(${45 * i} 100 69)`,
    })),
  ),
  s("Make a circle in the middle.", oval(100, 69, 32, 32, "#ffab47", 4)),
  s("Add a sunny smile.", ...face(100, 69, 13)),
);
const ghost = lesson(
  "Little Ghost",
  fun,
  "#e6dafa",
  "ghost spooky",
  s("Make a tall upside-down U.", p("M44 144V80C44 2 155 2 155 80V144", white)),
  s(
    "Connect the ends with a wavy line.",
    p("M44 144q12 25 28 4q14-16 28 0t28 0q15-15 27-4", white),
  ),
  s(
    "Draw two short arms.",
    p("M60 108C23 118 18 70 45 87M139 108C179 118 181 70 155 87", white),
  ),
  s("Add big eyes and round cheeks.", ...eyes(100, 76, 22)),
  s("Draw an open mouth like a little O.", oval(100, 87, 7, 9)),
);
const berry = lesson(
  "Sweet Strawberry",
  food,
  "#ffdfce",
  "berry strawberry",
  s(
    "Draw a wide heart with a round bottom.",
    p("M100 51C4 14 37 136 99 164C164 137 197 15 100 51Z", red),
  ),
  s(
    "Make a leafy cap with five points.",
    p(
      "M95 43Q80 17 54 24L73 43Q53 42 39 62Q62 65 82 56L97 79L114 55Q135 66 160 60Q144 42 125 43L142 22Q118 20 106 42L106 15H95Z",
      mint,
    ),
  ),
  s(
    "Dot the berry with tiny seeds.",
    ...[
      [56, 79],
      [66, 116],
      [98, 133],
      [134, 116],
      [144, 79],
      [81, 82],
      [119, 82],
    ].map(([x, y]) => oval(x, y, 2.8, 4.5, "#ffed97")),
  ),
  s("Give your berry a sweet smile.", ...face(100, 100, 18)),
);
const whale = lesson(
  "Blue Whale",
  animal,
  "#cceef6",
  "whale",
  s(
    "Draw a big curve for the whale’s back.",
    p("M24 108C20 28 104 23 128 88Q140 118 162 94", blue),
  ),
  s(
    "Curve back around for its belly.",
    p("M162 94C166 167 36 174 24 108", blue),
  ),
  s(
    "Add two lobes for a splashy tail.",
    p(
      "M157 100Q133 81 141 63Q160 65 164 82Q173 63 190 71Q188 95 157 100Z",
      blue,
    ),
  ),
  s(
    "Draw the lower belly and flipper.",
    p("M30 123Q71 154 145 130Q79 177 30 123Z", white, 0),
    p("M90 112Q126 144 119 106", blue),
  ),
  s(
    "Draw a happy face.",
    oval(67, 93, 5, 6),
    oval(69, 104, 8, 4, pink),
    p("M26 106Q44 116 48 103"),
  ),
  s(
    "Add three drops of water.",
    p(
      "M75 33Q60 4 75 7Q89 8 75 33ZM62 39Q28 33 43 23Q53 17 62 39ZM88 37Q97 11 108 21Q116 33 88 37Z",
      "#61caff",
      3,
    ),
  ),
);
export const library = [
  dino,
  cupcake,
  rocket,
  cat,
  flower,
  ghost,
  berry,
  whale,
];
