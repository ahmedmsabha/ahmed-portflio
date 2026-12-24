import { ViteReactSSG } from "vite-react-ssg";
import { applyPalette } from "./dev/palettes";
import { routes } from "./routes";
import "./index.css";

if (import.meta.env.DEV) applyPalette();

export const createRoot = ViteReactSSG({ routes });
