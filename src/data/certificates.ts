import type { Text } from "@/data/content";
import type { FigureName } from "@/scene/models/moments";

const s = (en: string, ar: string): Text => ({ en, ar });

/*
 * Every number here opens the issuer's own page for that certificate.
 * What each course covers comes from the issuer's description of it.
 */
export type Certificate = {
  title: string;
  issuer: string;
  issued: Text;
  id: string;
  group: number;
  figure: FigureName;
  about: Text;
  /** Heading over the points, when it isn’t what the course covers. */
  heading?: Text;
  points: Text[];
  /** What the figure looks like, for people who can’t see it. */
  shows: Text;
};

export const certificateFields: Text[] = [s("AI", "الذكاء الاصطناعي"), s("Web and mobile", "الويب والموبايل"), s("Data", "البيانات"), s("Languages", "اللغات")];

export const certificates: Certificate[] = [
  {
    title: "Building with the Claude API",
    issuer: "Anthropic",
    issued: s("Aug 2026", "آب 2026"),
    id: "k4i2s2p3vda3",
    group: 0,
    figure: "agent",
    about: s("Building applications on a language model, from the first request to agents.", "بناء تطبيقات على نموذج لغوي، من أول طلب حتى الوكلاء."),
    points: [
      s("Tool use, so the model can call functions", "استخدام الأدوات، ليستدعي النموذج دوالّ برمجية"),
      s("Retrieval: chunking, embeddings and keyword search", "الاسترجاع: تقسيم النصوص والتضمينات والبحث بالكلمات"),
      s("Prompt evaluation, and connecting tools through MCP", "تقييم الأوامر، وربط الأدوات عبر MCP"),
    ],
    shows: s("A model at the centre, sending signals out to four tools.", "نموذج في الوسط يرسل إشارات إلى أربع أدوات."),
  },
  {
    title: "Claude 101",
    issuer: "Anthropic",
    issued: s("Aug 2026", "آب 2026"),
    id: "zttatimcozh6",
    group: 0,
    figure: "speech",
    about: s("Using Claude for everyday work.", "استخدام Claude في العمل اليومي."),
    points: [
      s("Projects that keep files and instructions together", "المشاريع التي تجمع الملفات والتعليمات"),
      s("Making documents and tools as artifacts", "إنشاء مستندات وأدوات داخل المحادثة"),
      s("Skills, and connecting the tools you already use", "المهارات، وربط الأدوات المستخدمة أصلًا"),
    ],
    shows: s("Two speech bubbles in conversation.", "فقاعتا حوار تتبادلان الكلام."),
  },
  {
    title: "Claude Code 101",
    issuer: "Anthropic",
    issued: s("Jul 2026", "تموز 2026"),
    id: "8bhn8xhuf2w9",
    group: 0,
    figure: "loop",
    about: s("Working with a coding agent on a real codebase.", "العمل مع وكيل برمجة على مشروع حقيقي."),
    points: [
      s("The cycle: explore, plan, code, commit", "دورة العمل: استكشف، خطّط، برمج، احفظ"),
      s("Managing context and project memory", "إدارة السياق وذاكرة المشروع"),
      s("Subagents, hooks and MCP servers", "الوكلاء الفرعيون والخطافات وخوادم MCP"),
    ],
    shows: s("Four steps in a ring, with a ball hopping from one to the next.", "أربع خطوات في حلقة، وكرة تقفز من واحدة إلى التالية."),
  },
  {
    title: "AI Fluency Framework & Foundations",
    issuer: "Anthropic",
    issued: s("Jul 2026", "تموز 2026"),
    id: "fhf5emboi3uj",
    group: 0,
    figure: "fluency",
    about: s("Working with AI effectively, ethically and safely, through four skills.", "العمل مع الذكاء الاصطناعي بفاعلية وأخلاق وأمان، عبر أربع مهارات."),
    points: [
      s("Delegation: what to hand to AI and what to keep", "التفويض: ما يُسند إلى الذكاء الاصطناعي وما يبقى لك"),
      s("Description and discernment: asking clearly, judging the answer", "الوصف والتمييز: طلب واضح وحكم على الإجابة"),
      s("Diligence: taking responsibility for the result", "الحرص: تحمّل مسؤولية النتيجة"),
    ],
    shows: s("A person and a robot, with four blocks passing between them.", "شخص وروبوت، وبينهما أربع قطع تنتقل."),
  },
  {
    title: "Machine Learning Introduction for Everyone",
    issuer: "IBM",
    issued: s("Nov 2025", "تشرين الثاني 2025"),
    id: "Z9H1355M3F1C",
    group: 0,
    figure: "neurons",
    about: s("How machine learning models are built, and when to use which kind.", "كيف تُبنى نماذج تعلّم الآلة، ومتى يُستخدم كل نوع."),
    points: [
      s("The life cycle of a model", "دورة حياة النموذج"),
      s("Supervised and unsupervised learning", "التعلّم الموجّه وغير الموجّه"),
      s("Judging a classifier: confusion matrix, precision, recall", "تقييم المصنّف: مصفوفة الالتباس والدقة والاسترجاع"),
    ],
    shows: s("A small neural network with signals moving through it.", "شبكة عصبية صغيرة تمرّ فيها الإشارات."),
  },
  {
    title: "Developing with GitHub Copilot and VS Code",
    issuer: "Microsoft",
    issued: s("Aug 2024", "آب 2024"),
    id: "VEPFTLYC03FH",
    group: 0,
    figure: "tomato",
    about: s("Coding with an AI assistant, by building a Pomodoro timer in Next.js.", "البرمجة بمساعد ذكي، من خلال بناء مؤقّت بومودورو بـ Next.js."),
    points: [
      s("Setting up Copilot in VS Code", "إعداد Copilot في VS Code"),
      s("Refactoring, testing and debugging with it", "إعادة الهيكلة والاختبار وتصحيح الأخطاء بمساعدته"),
    ],
    shows: s("A tomato-shaped kitchen timer, like the one the Pomodoro method is named after.", "مؤقّت مطبخ على شكل حبة طماطم، ومنه جاء اسم طريقة بومودورو."),
  },
  {
    title: "Advanced React",
    issuer: "Meta",
    issued: s("Nov 2024", "تشرين الثاني 2024"),
    id: "PO8GJJBF3BHP",
    group: 1,
    figure: "nested",
    about: s("Reusable React components, data from an API, and tests.", "مكوّنات React قابلة لإعادة الاستخدام، وبيانات من واجهة برمجية، واختبارات."),
    points: [
      s("Context and custom hooks", "السياق المشترك والخطافات المخصّصة"),
      s("Composition, higher-order components and render props", "تركيب المكوّنات وأنماطها المتقدّمة"),
      s("Testing with React Testing Library", "الاختبار بـ React Testing Library"),
    ],
    shows: s("Coloured blocks sliding into the frame of a page.", "قطع ملوّنة تنزلق إلى إطار صفحة."),
  },
  {
    title: "React Basics",
    issuer: "Meta",
    issued: s("Nov 2024", "تشرين الثاني 2024"),
    id: "KUS2TBF1OB5Q",
    group: 1,
    figure: "calculator",
    about: s("The core ideas of React, ending with a small calculator app.", "أساسيات React، وتنتهي بتطبيق آلة حاسبة صغير."),
    points: [
      s("Components, JSX and props", "المكوّنات وJSX والخصائص"),
      s("State, events and forms", "الحالة والأحداث والنماذج"),
      s("Moving between pages", "التنقل بين الصفحات"),
    ],
    shows: s("A calculator whose keys press down one after another.", "آلة حاسبة تنضغط أزرارها واحدًا تلو الآخر."),
  },
  {
    title: "Introduction to Front-End Development",
    issuer: "Meta",
    issued: s("Aug 2024", "آب 2024"),
    id: "GIWR2T9PA61Q",
    group: 1,
    figure: "responsive",
    about: s("What a front-end developer does, ending with a responsive page.", "عمل مطوّر الواجهات، وتنتهي بصفحة متجاوبة."),
    points: [
      s("How the web works", "كيف يعمل الويب"),
      s("Pages in HTML and CSS", "صفحات بـ HTML وCSS"),
      s("Responsive layout with Bootstrap, and what React is", "تخطيط متجاوب بـ Bootstrap، وتعريف بـ React"),
    ],
    shows: s("A web page that narrows to phone width and widens again, its blocks rearranging.", "صفحة ويب تضيق إلى عرض الهاتف ثم تتسع، وتترتّب أجزاؤها من جديد."),
  },
  {
    title: "Introduction to Back-End Development",
    issuer: "Meta",
    issued: s("Nov 2024", "تشرين الثاني 2024"),
    id: "KLHEGZ5PZRER",
    group: 1,
    figure: "fullstack",
    about: s("The first course of Meta’s back-end programme: what each kind of developer does, and the web underneath.", "أول مساق في برنامج Meta للواجهات الخلفية: دور كل نوع من المطوّرين، والويب الذي يقوم عليه عملهم."),
    points: [
      s("Servers, browsers and hosting", "الخوادم والمتصفحات والاستضافة"),
      s("Pages in HTML and CSS", "صفحات بـ HTML وCSS"),
      s("What interface frameworks are for", "فائدة أطر عمل الواجهات"),
    ],
    shows: s("A web page and a server passing packets to each other.", "صفحة ويب وخادم يتبادلان الحزم."),
  },
  {
    title: "Introduction to HTML, CSS, & JavaScript",
    issuer: "IBM",
    issued: s("Nov 2024", "تشرين الثاني 2024"),
    id: "UXQ2CLOLY624",
    group: 1,
    figure: "layers",
    about: s("The three languages of a web page, ending with a page of your own.", "اللغات الثلاث لصفحة الويب، وتنتهي ببناء صفحة كاملة."),
    points: [
      s("HTML5 structure and forms", "بنية HTML5 والنماذج"),
      s("CSS layout with Flexbox and Tailwind", "تخطيط CSS بـ Flexbox وTailwind"),
      s("JavaScript that reads and changes the page", "JavaScript لقراءة الصفحة وتغييرها"),
    ],
    shows: s("Three sheets that separate and close again: structure, style and behaviour.", "ثلاث طبقات تنفصل ثم تلتقي: البنية والشكل والسلوك."),
  },
  {
    title: "Get Started with Android App Development",
    issuer: "SkillUp",
    issued: s("Nov 2024", "تشرين الثاني 2024"),
    id: "BKOU8LVHH5QW",
    group: 1,
    figure: "tracker",
    about: s("Android apps from the ground up, ending with a fitness tracker.", "تطبيقات أندرويد من البداية، وتنتهي بتطبيق لتتبّع اللياقة."),
    points: [
      s("The Android system and its tools", "نظام أندرويد وأدواته"),
      s("Android Studio and the emulator", "Android Studio والمحاكي"),
      s("Designing screens and testing the app", "تصميم الشاشات واختبار التطبيق"),
    ],
    shows: s("A phone with three fitness rings filling up.", "هاتف عليه ثلاث حلقات لياقة تمتلئ."),
  },
  {
    title: "Python for Data Science, AI & Development",
    issuer: "IBM",
    issued: s("Aug 2026", "آب 2026"),
    id: "HDDQ6Z090XD8",
    group: 2,
    figure: "code",
    about: s("Python from the first line to working with real data.", "بايثون من أول سطر حتى التعامل مع بيانات حقيقية."),
    points: [
      s("Data structures, functions and classes", "هياكل البيانات والدوال والأصناف"),
      s("NumPy and pandas in Jupyter notebooks", "NumPy وpandas في دفاتر Jupyter"),
      s("Collecting data from APIs and web pages", "جمع البيانات من الواجهات البرمجية وصفحات الويب"),
    ],
    shows: s("A screen with lines of code being typed.", "شاشة تُكتب عليها أسطر شفرة."),
  },
  {
    title: "Foundations: Data, Data, Everywhere",
    issuer: "Google",
    issued: s("Oct 2025", "تشرين الأول 2025"),
    id: "Y098SUWVHBRO",
    group: 2,
    figure: "columns",
    about: s("The first course of Google’s data analytics programme: how data turns into decisions.", "أول مساق في برنامج Google لتحليل البيانات: كيف تتحوّل البيانات إلى قرارات."),
    points: [
      s("The data life cycle and the steps of an analysis", "دورة حياة البيانات وخطوات التحليل"),
      s("Thinking analytically", "التفكير التحليلي"),
      s("What spreadsheets, SQL and charts are each for", "دور الجداول وSQL والرسوم البيانية"),
    ],
    shows: s("Cells of a table rising into a bar chart.", "خلايا جدول ترتفع لتصير أعمدة رسم بياني."),
  },
  {
    title: "Understanding Research Methods",
    issuer: "University of London (SOAS)",
    issued: s("Feb 2026", "شباط 2026"),
    id: "HI94FC8VH80O",
    group: 2,
    figure: "magnifier",
    about: s("The basics of planning research, taught for postgraduate level.", "أساسيات التخطيط للبحث، لمستوى الدراسات العليا."),
    points: [
      s("What makes a good research question", "ما الذي يجعل سؤال البحث جيدًا"),
      s("Why and how to review the literature", "مراجعة الدراسات السابقة: لماذا وكيف"),
      s("Planning and shaping a project", "التخطيط للمشروع ورسم ملامحه"),
    ],
    shows: s("A magnifying glass moving over a page.", "عدسة مكبّرة تتحرك فوق صفحة."),
  },
  {
    title: "Welcome to Game Theory",
    issuer: "The University of Tokyo",
    issued: s("Jun 2026", "حزيران 2026"),
    id: "9R9HHXX6EJDH",
    group: 2,
    figure: "payoff",
    about: s("How people choose when the best move depends on what others do.", "كيف يختار الناس حين تعتمد أفضل خطوة على ما يفعله الآخرون."),
    points: [
      s("Nash equilibrium", "توازن ناش"),
      s("Rationality, and results nobody wanted", "العقلانية، ونتائج لم يردها أحد"),
      s("How cooperation can last", "كيف يستمر التعاون"),
    ],
    shows: s("Two players on a board of four squares, settling on one of them.", "لاعبان على رقعة من أربعة مربعات، يستقران على واحد منها."),
  },
  {
    title: "EF SET English Certificate, C1",
    issuer: "EF Education First",
    issued: s("Jul 2025", "تموز 2025"),
    id: "vLGdu4",
    group: 3,
    figure: "levels",
    about: s("A test of English in four skills. The result is 61 out of 100, C1 Advanced on the CEFR scale.", "اختبار للغة الإنجليزية في أربع مهارات. النتيجة 61 من 100، أي المستوى المتقدّم C1 في الإطار الأوروبي CEFR."),
    heading: s("Score for each skill", "النتيجة في كل مهارة"),
    points: [
      s("Listening: 73, C2", "الاستماع: 73، المستوى C2"),
      s("Reading: 64, C1", "القراءة: 64، المستوى C1"),
      s("Speaking: 55, B2", "التحدّث: 55، المستوى B2"),
      s("Writing: 51, B2", "الكتابة: 51، المستوى B2"),
    ],
    shows: s("Six steps, one for each level of the scale. A figure hops up and stops on the fifth, C1.", "ست درجات، واحدة لكل مستوى. يقفز شخص عليها ويتوقف عند الخامسة، C1."),
  },
  {
    title: "C#",
    issuer: "Sololearn",
    issued: s("Nov 2018", "تشرين الثاني 2018"),
    id: "CT-MKERLDO2",
    group: 3,
    figure: "piano",
    about: s("An introduction to C#, finished in 2018, four years before university.", "مدخل إلى C#، أنهيته عام 2018، قبل الجامعة بأربع سنوات."),
    points: [
      s("Variables, conditions, loops and methods", "المتغيّرات والشروط والحلقات والدوال"),
      s("Classes, inheritance and generics", "الأصناف والوراثة والأنواع العامة"),
    ],
    shows: s("A piano keyboard playing C sharp, the note the language is named after.", "مفاتيح بيانو تعزف نغمة دو دييز (C sharp)، ومنها جاء اسم اللغة."),
  },
  {
    title: "Java",
    issuer: "Sololearn",
    issued: s("Jul 2018", "تموز 2018"),
    id: "CT-YJSIENLH",
    group: 3,
    figure: "coffee",
    about: s("An introduction to Java, finished in 2018, four years before university.", "مدخل إلى Java، أنهيته عام 2018، قبل الجامعة بأربع سنوات."),
    points: [
      s("Conditions, loops and arrays", "الشروط والحلقات والمصفوفات"),
      s("Classes, objects and inheritance", "الأصناف والكائنات والوراثة"),
      s("Exceptions, threads and files", "الاستثناءات والخيوط والملفات"),
    ],
    shows: s("A steaming cup of coffee, the drink the language is named after.", "فنجان قهوة يتصاعد منه البخار، ومن القهوة جاء اسم اللغة."),
  },
];

const sites = {
  Coursera: (id: string) => `https://www.coursera.org/verify/${id}`,
  Skilljar: (id: string) => `https://verify.skilljar.com/c/${id}`,
  Sololearn: (id: string) => `https://www.sololearn.com/en/certificates/${id}`,
  "EF SET": (id: string) => `https://cert.efset.org/${id}`,
};
export const proofSite = ({ issuer }: Certificate): keyof typeof sites =>
  issuer === "Anthropic" ? "Skilljar" : issuer === "Sololearn" ? "Sololearn" : issuer === "EF Education First" ? "EF SET" : "Coursera";
/** The issuer's public page for a certificate. */
export const proof = (item: Certificate) => sites[proofSite(item)](item.id);
