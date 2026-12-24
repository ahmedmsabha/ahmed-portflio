import type { Text } from "@/data/content";
import { exhibits } from "@/data/works";

/*
 * Each tool with the projects on this page that use it, by the ids in works.ts.
 * Checked against the project's own package.json or requirements file, or its `stack` in content.ts where the code isn't at hand.
 */
type Row = [name: string, ...projects: string[]];

const shoreline = "shoreline-tracker-for-sea-video";
const classifier = "breast-cancer-classifier";
const tracking = "people-detection-and-tracking";
const copilot = "academic-research-copilot";
const temperature = "global-temperature-dashboard";
const compass = "academic-compass";

const groups: { label: Text; note?: Text; rows: Row[] }[] = [
  {
    label: { en: "AI and machine learning", ar: "الذكاء الاصطناعي وتعلّم الآلة" },
    note: { en: "PyTorch and TensorFlow in coursework.", ar: "PyTorch وTensorFlow ضمن المساقات." },
    rows: [
      ["Python", "gaza-disease-care-map", classifier, "medrelay", shoreline, copilot, tracking, temperature],
      ["OpenCV", shoreline],
      ["YOLO", tracking],
      ["DeepSORT", tracking],
      ["NumPy", classifier, shoreline],
      ["pandas", classifier, temperature],
      ["scikit-learn", classifier, shoreline],
      ["XGBoost", classifier],
      ["Gemini API", copilot, "tell-me-a-story", "ai-novelist"],
      ["pgvector", copilot],
      ["LLM tool-calling", copilot],
      ["FastAPI", "medrelay", copilot],
      ["Streamlit", classifier, temperature],
      ["Plotly", temperature],
    ],
  },
  {
    label: { en: "Web and mobile", ar: "الويب والموبايل" },
    rows: [
      ["TypeScript", copilot, "almulhim", "homex", compass, "vidly", "penspace", "broadify", "rankify", "tell-me-a-story", "dishify", "store-it", "movie-hub"],
      ["React", copilot, "almulhim", "homex", compass, "vidly", "penspace", "broadify", "rankify", "tell-me-a-story", "ai-novelist", "dishify", "store-it", "mini-drive"],
      ["Next.js", copilot, "almulhim", "homex", compass, "vidly", "penspace", "tell-me-a-story", "dishify", "store-it"],
      ["Node.js", "almulhim", "homex", "penspace"],
      ["NestJS", "almulhim", "homex", "penspace"],
      ["Prisma", "almulhim", "homex", compass, "penspace"],
      ["PostgreSQL", copilot, "almulhim", "homex", compass, "vidly", "tell-me-a-story"],
      ["Tailwind CSS", copilot, "almulhim", "homex", compass, "vidly", "penspace", "broadify", "rankify", "tell-me-a-story", "dishify", "store-it", "movie-hub"],
      ["React Native", "almulhim", "movie-hub"],
      ["Expo", "almulhim", "movie-hub"],
    ],
  },
  {
    label: { en: "Systems and languages", ar: "الأنظمة ولغات البرمجة" },
    rows: [["Java"], ["SystemVerilog", "traffic-light-controller"], ["MATLAB"]],
  },
];

const find = (id: string) => {
  const index = exhibits.findIndex((item) => item.id === id);
  if (index < 0) throw new Error(`No project called ${id}`);
  return index;
};

export type Tool = { name: string; group: number; projects: number[] };
export const tools: Tool[] = groups.flatMap(({ rows }, group) => rows.map(([name, ...projects]) => ({ name, group, projects: projects.map(find) })));
export const toolGroups = groups.map(({ label, note }, group) => ({ label, note, tools: tools.flatMap((tool, index) => (tool.group === group ? [index] : [])) }));
