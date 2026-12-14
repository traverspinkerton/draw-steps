import { install } from "./server/api.js";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import data from "emojibase-data/en/data.json" with { type: "json" };
// Include only the artwork used by the local prompt dictionary.
function dictionary() {
  const items = {};
  for (const { label, hexcode, group } of data) {
    if (!(
      [3, 4, 5, 6, 7].includes(group) ||
      [
        "robot",
        "red heart",
        "alien",
        "mermaid",
        "fairy",
        "princess",
        "astronaut",
        "superhero",
        "wizard",
        "boy",
        "child",
        "girl",
        "snowman",
        "clown face",
      ].includes(label)
    ))
      continue;
    if (
      /knife|bomb|sword|pistol|gun|axe|cigarette|coffin|headstone|syringe|blood|beer|wine|cocktail|champagne|liquor|dagger|bow and arrow|amphora|tobacco|razor|shield|alcohol|martini|pill\b/.test(
        label,
      )
    )
      continue;
    const file =
      "node_modules/@twemoji/svg/" +
      hexcode.toLowerCase().replace(/-fe0f/g, "") +
      ".svg";
    if (fs.existsSync(file))
      items[label.toLowerCase()] = fs.readFileSync(file, "utf8");
  }
  return JSON.stringify(items);
}
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const allowedHosts = env.VITE_ALLOWED_HOSTS
    ? env.VITE_ALLOWED_HOSTS.split(",")
        .map((host) => host.trim())
        .filter(Boolean)
    : undefined;
  return {
    base: "./",
    server: allowedHosts?.length ? { allowedHosts } : undefined,
    plugins: [
      react(),
      {
        name: "dictionary",
        configurePreviewServer: install,
        configureServer(server) {
          install(server);
          const json = dictionary();
          server.middlewares.use("/drawings.json", (_, res) => {
            res.setHeader("Content-Type", "application/json");
            res.end(json);
          });
        },
        generateBundle() {
          this.emitFile({
            type: "asset",
            fileName: "drawings.json",
            source: dictionary(),
          });
        },
      },
    ],
  };
});
