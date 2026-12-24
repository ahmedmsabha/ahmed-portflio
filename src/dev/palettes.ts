import { hue } from "@/lib/hue";

/*
 * Colour choices to compare on the real page. Development only: main.tsx leaves this file out of the build.
 * To adopt one, copy `day` and `night` into index.css and `scene` into lib/hue.ts.
 */
type Vars = Record<string, string>;
type Palette = { name: string; day?: Vars; night?: Vars; scene?: Partial<typeof hue> };

const day = (bg: string, fg: string, card: string, primary: string, secondary: string, secondaryText: string, muted: string, mutedText: string, border: string, wash: string, sea: string, seaText: string, boat: string, onPrimary = "#ffffff"): Vars => ({
  background: bg, foreground: fg, card, "card-foreground": fg, popover: card, "popover-foreground": fg, primary, "primary-foreground": onPrimary, secondary, "secondary-foreground": secondaryText,
  muted, "muted-foreground": mutedText, accent: secondary, "accent-foreground": fg, border, input: border, ring: primary, wash, sea, "sea-foreground": seaText, boat,
});

export const palettes: Record<string, Palette> = {
  tide: { name: "البحر (الحالي)" },
  olive: {
    name: "الزيتون",
    day: day("#eef1e8", "#1f2d1a", "#f8faf4", "#b4231f", "#dbe4cf", "#3d5527", "#e1e8d8", "#56634c", "#c6d1b8", "#f0e2c2", "#2f421f", "#f1f5e8", "#e0a52c"),
    night: day("#141c10", "#e6ecdc", "#1d2817", "#ff8a7a", "#2b3a21", "#b9d196", "#243019", "#a9b79a", "#3a4c2c", "#263419", "#35491f", "#f1f5e8", "#e0a52c", "#2b0503"),
    scene: { ink: "#1f2d1a", white: "#fafbf6", foam: "#dbe4cf", sea: "#5a7a34", signal: "#b4231f", amber: "#e0a52c", green: "#7c9a4a", soft: "#56634c", rule: "#d5dec9", fog: "#eef1e8", nightInk: "#6c8456", nightWhite: "#dde4d2", nightFoam: "#a3b38f", nightSignal: "#ff8a7a", nightLine: "#cfdcbd", nightFog: "#141c10", nightRaw: "#e6ecdc" },
  },
  night: {
    name: "ليل وزعفران",
    day: day("#eeeffa", "#1b1c4a", "#f8f8fe", "#b93c00", "#dcdef5", "#3b3fa0", "#e2e4f6", "#565a86", "#c5c8e8", "#fbe6c8", "#24276b", "#eff0fd", "#f5b83d"),
    night: day("#0f1030", "#e6e7fb", "#191b45", "#ff9a5c", "#252863", "#b4b9ff", "#1f2250", "#a5a9d6", "#34387a", "#1f2250", "#2c307f", "#eff0fd", "#f5b83d", "#2b0f00"),
    scene: { ink: "#1b1c4a", white: "#fafaff", foam: "#dcdef5", sea: "#4b52c4", signal: "#c94400", amber: "#f5b83d", green: "#2f9c86", soft: "#565a86", rule: "#d3d6f0", fog: "#eeeffa", nightInk: "#6a6fc0", nightWhite: "#dadcf3", nightFoam: "#a0a5da", nightSignal: "#ff9a5c", nightLine: "#cdd0f7", nightFog: "#0f1030", nightRaw: "#e6e7fb" },
  },
  thread: {
    name: "التطريز",
    day: day("#f1efef", "#231a1c", "#fbfafa", "#b01030", "#e6dcdd", "#7a1a2c", "#e9e3e3", "#675a5c", "#d3c8c9", "#f3e3cd", "#4a0f1e", "#faf0ee", "#d9972f"),
    night: day("#181112", "#f0e6e6", "#241a1c", "#ff7d8e", "#3a2529", "#f0b3ba", "#302124", "#bba9ab", "#4c363a", "#332327", "#5c1426", "#faf0ee", "#d9972f", "#2b0008"),
    scene: { ink: "#2a1a1d", white: "#fcfafa", foam: "#e6dcdd", sea: "#35605a", signal: "#b01030", amber: "#d9972f", green: "#5f8f5a", soft: "#675a5c", rule: "#dfd5d6", fog: "#f1efef", nightInk: "#8a6a70", nightWhite: "#e6dcdc", nightFoam: "#b8a5a8", nightSignal: "#ff7d8e", nightLine: "#e3cfd2", nightFog: "#181112", nightRaw: "#f0e6e6" },
  },
};

export function applyPalette() {
  if (typeof document === "undefined") return;
  const asked = new URLSearchParams(location.search).get("palette");
  if (asked) sessionStorage.setItem("palette", asked);
  const chosen = sessionStorage.getItem("palette") ?? "tide";
  const { day, night, scene } = palettes[chosen] ?? palettes.tide;
  Object.assign(hue, scene);
  const rules = (vars?: Vars) => Object.entries(vars ?? {}).map(([key, value]) => `--${key}:${value}`).join(";");
  const style = document.createElement("style");
  style.textContent = `html:root{${rules(day)}} html.dark{${rules(night)}}
    #palettes{position:fixed;inset-inline:0;bottom:12px;z-index:45;display:flex;justify-content:center;gap:6px;flex-wrap:wrap;pointer-events:none}
    #palettes button{pointer-events:auto;min-height:44px;padding-inline:16px;border-radius:99px;background:var(--card);color:var(--foreground);border:1px solid var(--border);cursor:pointer}
    #palettes button[aria-pressed=true]{background:var(--foreground);color:var(--background)}`;
  document.head.append(style);
  if (new URLSearchParams(location.search).has("nobar")) return;
  const bar = document.createElement("div");
  bar.id = "palettes";
  bar.dir = "rtl";
  for (const [key, { name }] of Object.entries(palettes)) {
    const button = document.createElement("button");
    button.textContent = name;
    button.ariaPressed = String(key === chosen);
    // The scenes paint their colours in when they load, so start the page again.
    button.onclick = () => {
      sessionStorage.setItem("palette", key);
      const url = new URL(location.href);
      url.searchParams.delete("palette");
      location.replace(url);
      if (url.href === location.href) location.reload();
    };
    bar.append(button);
  }
  document.body.append(bar);
}
