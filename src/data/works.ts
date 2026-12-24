import { almulhim, builds, classifier, diseaseMap, earlier, research, type Text, type Work } from "@/data/content";
import type { ModelName } from "@/scene/models/builders";

const s = (en: string, ar: string): Text => ({ en, ar });

/** What the opened window shows for one project. */
export type Exhibit = {
  id: string;
  /** The small object that stands for it: a figure’s name, or "shelf:3". */
  token: string;
  name: Text | string;
  meta: Text[];
  summary: Text;
  points: Text[];
  stack: string[];
  code?: string;
  live?: string;
  /** Says what the picture is: a screenshot, a drawing, or a model. */
  caption: Text;
  shows: Text;
  model: ModelName;
  labels: { en: string[]; ar: string[] };
  values: number[];
};

const SHOT = s("A real screenshot of the app.", "لقطة شاشة حقيقية من التطبيق.");
const DRAWN = s("A drawing of the idea, not a screenshot.", "رسم للفكرة، وليس لقطة شاشة.");

type Extra = Partial<Pick<Exhibit, "points" | "caption" | "shows" | "live">> & { image?: string | [string, string]; figure?: string; model?: ModelName; bars?: [string, number][] };

const extras: Record<string, Extra> = {
  "Gaza Disease & Care Map": {
    image: ["shots/map-en", "shots/map-ar"],
    figure: "globe",
    caption: SHOT,
    shows: s("The map’s page in a window: the Gaza Strip coloured by governorate, beside a table of diseases.", "صفحة الخريطة في نافذة: قطاع غزة ملوّن حسب المحافظة، وبجانبه رسم وجدول للأمراض."),
    points: [
      s("Browse by disease, by place, or by class of medicine.", "تصفّح حسب المرض أو المكان أو صنف الدواء."),
      s("Download the numbers behind each view.", "نزّل الأرقام التي وراء كل عرض."),
      s("A section on every page says what the data can’t tell you.", "في الصفحة قسم يوضح ما لا تستطيع البيانات قوله."),
    ],
  },
  "Breast cancer classifier": {
    figure: "bell",
    model: "scores",
    bars: [["Naive Bayes", 889], ["Decision tree", 899], ["Random forest", 951], ["SVM", 965], ["XGBoost", 988]],
    caption: s("F1 on the 114 test rows, malignant class. The columns start at 0.85.", "مقياس F1 على 114 صف اختبار، للصنف الخبيث. تبدأ الأعمدة من 0.85."),
    shows: s("Five columns, one for each classifier: naive Bayes 0.889, decision tree 0.899, random forest 0.951, SVM 0.965 and XGBoost 0.988.", "خمسة أعمدة، عمود لكل مصنّف: Naive Bayes بـ0.889، وشجرة القرار 0.899، والغابة العشوائية 0.951، وSVM بـ0.965، وXGBoost بـ0.988."),
    points: [
      s("The test set held 72 benign and 42 malignant cases.", "ضمّت مجموعة الاختبار 72 حالة حميدة و42 خبيثة."),
      s("A missed malignant case costs the most, so recall broke the ties.", "أغلى خطأ هو تفويت حالة خبيثة، لذلك حسم الاستدعاءُ حالات التعادل."),
    ],
  },
  MedRelay: {
    figure: "speech",
    points: [
      s("The rules it is designed to follow: no drug names or doses, ever.", "من القواعد التي يُصمَّم عليها: لا أسماء أدوية ولا جرعات أبدًا."),
      s("When it is unsure, it hands the case to a person.", "حين لا يكون متأكدًا، يحيل الحالة إلى إنسان."),
      s("Synthetic data only, until consent and legal questions are settled.", "بيانات مصطنعة فقط، إلى أن تُحسم أسئلة الموافقة والقانون."),
    ],
  },
  "Shoreline tracker for sea video": {
    figure: "waves",
    points: [
      s("Version 1: Canny edges and least squares. Foam made the line jump.", "الإصدار 1: حواف Canny والمربعات الصغرى. كان الزبد يجعل الخط يقفز."),
      s("Version 2: sand colour and RANSAC. It picked up the trees.", "الإصدار 2: لون الرمل مع RANSAC. التقط الأشجار أيضًا."),
      s("Version 3: where sand meets water, with a robust Welsch fit.", "الإصدار 3: حيث يلتقي الرمل بالماء، مع مطابقة Welsch المتينة."),
      s("Version 4: fit twice, average 15 frames, ignore sudden jumps.", "الإصدار 4: مطابقة مرتين، ومتوسط 15 إطارًا، وتجاهل القفزات المفاجئة."),
    ],
  },
  "Academic research copilot": {
    image: "shots/copilot",
    figure: "magnifier",
    caption: SHOT,
    shows: s("The copilot’s page in a window: a question, an answer, and the file and pages it came from.", "صفحة المساعد في نافذة: سؤال وإجابة والملف والصفحات التي جاءت منها."),
  },
  Almulhim: {
    image: "almulhim-web",
    figure: "cradle",
    caption: s("The new version of the web app, not released yet, with demo data.", "النسخة الجديدة من تطبيق الويب، لم تصدر بعد، وببيانات تجريبية."),
    shows: s("The Almulhim web app in a window, with a physics pendulum in front of it.", "تطبيق الملهم على الويب في نافذة، وأمامه بندول فيزياء."),
  },
  HomeX: {
    image: "shots/homex",
    figure: "house",
    caption: s("A real screenshot. The people and prices in it are demo data.", "لقطة شاشة حقيقية. الأشخاص والأسعار فيها بيانات تجريبية."),
    shows: s("The HomeX home page in a window, with a small house in front of it.", "الصفحة الرئيسية لـHomeX في نافذة، وأمامها بيت صغير."),
  },
  "Traffic-light controller": {
    figure: "timing",
    model: "signal",
    caption: s("The cycle from my SystemVerilog code. Each block is one clock.", "الدورة كما في شفرتي بـSystemVerilog. كل قطعة نبضة ساعة واحدة."),
    shows: s("A traffic light inside a ring of eighteen blocks: five red, ten green and three yellow. A marker hops around the ring and the light follows it.", "إشارة مرور داخل حلقة من ثماني عشرة قطعة: خمس حمراء وعشر خضراء وثلاث صفراء. تقفز علامة حول الحلقة وتتبعها الإشارة."),
    points: [
      s("Red for 5 clocks, green for 10, yellow for 3, then red again.", "أحمر 5 نبضات، ثم أخضر 10، ثم أصفر 3، ثم أحمر من جديد."),
      s("A reset always returns it to red.", "إعادة الضبط ترجعه دائمًا إلى الأحمر."),
    ],
  },
  "People detection and tracking": { figure: "pixels" },
  "Tell Me a Story": { image: "shots/story", live: "https://tell-me-a-story-green.vercel.app" },
  "AI Novelist": {
    image: "shots/novelist",
    live: "https://ai-novelest.vercel.app",
    caption: s("A real screenshot. The live site goes by the name StoryForge AI.", "لقطة شاشة حقيقية. الموقع المنشور يحمل اسم StoryForge AI."),
  },
  "Global Temperature Dashboard": { caption: s("A drawing of the idea. The columns aren’t the real data.", "رسم للفكرة. الأعمدة ليست البيانات الحقيقية.") },
  Dishify: { image: "shots/dishify", live: "https://dishify-bice.vercel.app" },
  "Store It": { image: "shots/storeit", live: "https://upload-it-tau.vercel.app", caption: s("A real screenshot of the sign-in page. The files are behind it.", "لقطة حقيقية لصفحة الدخول. الملفات وراءها.") },
};

const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");

function exhibit(name: Text | string, base: Pick<Exhibit, "meta" | "summary" | "stack" | "code"> & { shows?: Text; model?: ModelName }, order = -1): Exhibit {
  const id = typeof name === "string" ? name : name.en;
  const extra = extras[id] ?? {};
  const { image, figure = "", bars } = extra;
  const [en, ar] = Array.isArray(image) ? image : [image ?? "", image ?? ""];
  const framed = Boolean(image) || order >= 0;
  return {
    ...base,
    id: slug(id),
    token: order >= 0 ? `shelf:${order}` : figure || "gears",
    name,
    points: extra.points ?? [],
    live: extra.live,
    model: extra.model ?? (framed ? "window" : (base.model ?? "window")),
    labels: bars ? { en: bars.map(([label]) => label), ar: bars.map(([label]) => label) } : { en: [en, slug(id), figure], ar: [ar, slug(id), figure] },
    values: bars ? bars.map(([, value]) => value) : [order],
    caption: extra.caption ?? (image ? SHOT : framed ? DRAWN : s("A model of the idea. Drag to turn it.", "مجسّم للفكرة. اسحبه لتديره.")),
    shows: extra.shows ?? base.shows ?? s(`${id} in a window, with its small model in front of it.`, `${id} في نافذة، وأمامها مجسّمه الصغير.`),
  };
}

const fromWork = (work: Work) =>
  exhibit(work.name, { meta: [work.dates, work.status], summary: work.summary, stack: work.stack, code: work.href, shows: work.shows, model: work.model });

/** Every project on the page, in the order it appears. */
export const exhibits: Exhibit[] = [
  ...[diseaseMap, classifier, ...research].map(fromWork),
  exhibit(almulhim.name, { meta: [almulhim.role], summary: almulhim.summary, stack: almulhim.stack, code: undefined }),
  ...builds.map(fromWork),
  ...earlier.map((project, order) => exhibit(project.name, { meta: [], summary: project.summary, stack: project.stack, code: project.href }, order)),
];

export const exhibitOf = (name: Text | string) => exhibits.findIndex((item) => item.id === slug(typeof name === "string" ? name : name.en));
