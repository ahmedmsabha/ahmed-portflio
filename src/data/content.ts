import type { ModelName } from "@/scene/models/builders";

export type Text = { en: string; ar: string };

const s = (en: string, ar: string): Text => ({ en, ar });

/* Source of truth: the Cambridge MPhil ACS CV, December 2026. */

export const degrees = [
  {
    degree: s("B.Sc. Computer Engineering", "بكالوريوس هندسة الحاسوب"),
    school: s("Islamic University of Gaza", "الجامعة الإسلامية بغزة"),
    dates: s("Sep 2022 to Jan 2027 (expected)", "أيلول 2022 إلى كانون الثاني 2027 (متوقع)"),
    result: "95.27/100",
    note: s("Cumulative average, ranked 1st in my cohort.", "المعدل التراكمي، والأول على دفعتي."),
  },
  {
    degree: s("B.Sc. Computer Science", "بكالوريوس علوم الحاسوب"),
    school: s("University of the People, online", "جامعة الشعب، عن بُعد"),
    dates: s("Jan 2025 to present", "كانون الثاني 2025 إلى الآن"),
    result: "3.92/4.00",
    note: s("CGPA. President’s List, Term 5, 2025–2026.", "المعدل التراكمي. قائمة الرئيس، الفصل الخامس 2025–2026."),
  },
  {
    degree: s("Tawjihi, secondary school certificate", "الثانوية العامة (التوجيهي)"),
    school: s("Al Mutanabi Secondary Boys School", "مدرسة المتنبي الثانوية للبنين"),
    dates: s("2022", "2022"),
    result: "99.3",
    note: s("First in the school and 20th in Gaza.", "الأول على المدرسة والعشرون على غزة."),
  },
];

export const modules = [
  { name: s("Calculus II", "تفاضل وتكامل 2"), mark: 100 },
  { name: s("Calculus I", "تفاضل وتكامل 1"), mark: 99 },
  { name: s("Probability Theory and Statistics", "نظرية الاحتمالات والإحصاء"), mark: 98 },
  { name: s("Digital Image Processing", "معالجة الصور الرقمية"), mark: 96 },
  { name: s("Signals and Linear Systems", "الإشارات والأنظمة الخطية"), mark: 96 },
  { name: s("Database Management Systems", "أنظمة إدارة قواعد البيانات"), mark: 95 },
  { name: s("Linear Algebra", "الجبر الخطي"), mark: 92 },
  { name: s("Data Structures and Algorithms", "هياكل البيانات والخوارزميات"), mark: 91 },
  { name: s("Embedded Systems", "الأنظمة المدمجة"), mark: 91 },
  { name: s("Deep Learning for Vision Systems", "التعلم العميق لأنظمة الرؤية"), mark: 86 },
];

export type Work = {
  model: ModelName;
  /** What the model shows, for people who can’t see it. */
  shows: Text;
  name: Text;
  dates: Text;
  /** What state the work is really in. Shown on the page, never hidden. */
  status: Text;
  summary: Text;
  stack: string[];
  href?: string;
};

export const diseaseMap: Work = {
  model: "map",
  shows: s("A raised map of the Gaza Strip. Khan Younis stands tallest at 49 suspected cases of acute watery diarrhoea per 1,000 consultations, then North Gaza at 37, Gaza at 34, Rafah at 31 and Deir Al-Balah at 30.", "مجسّم لقطاع غزة. خان يونس الأعلى بـ49 حالة إسهال مائي حاد مشتبهًا بها لكل 1,000 استشارة، ثم شمال غزة 37، وغزة 34، ورفح 31، ودير البلح 30."),
  name: s("Gaza Disease & Care Map", "خريطة الأمراض والرعاية في غزة"),
  dates: s("Nov 2026", "تشرين الثاني 2026"),
  status: s("Live. Shows suspected cases only.", "منشورة. تعرض الحالات المشتبه بها فقط."),
  summary: s(
    "A public map, in Arabic and English, of 17 notifiable non-injury conditions in Gaza from 2024 to 2026. The data comes from WHO/MoH EWARS, WHO HeRAMS and OCHA boundaries. I wrote the pipeline that cleans it, and 70 tests that check the numbers against the published totals.",
    "خريطة عامة بالعربية والإنجليزية لـ17 مرضًا واجب التبليغ من غير الإصابات، في غزة من 2024 إلى 2026. البيانات من نظام EWARS لمنظمة الصحة العالمية ووزارة الصحة، ومن HeRAMS، وحدود OCHA. كتبت خط المعالجة الذي ينظّفها، و70 اختبارًا يطابق الأرقام مع المجاميع المنشورة.",
  ),
  stack: ["Python", "SQLite", "JavaScript", "Leaflet"],
  href: "https://ahmedmsabha.github.io/medrelay/",
};

export const classifier: Work = {
  model: "beads",
  shows: s("A tray of 42 beads. Forty-one sit in their places and one has rolled off.", "صينية فيها 42 خرزة. إحدى وأربعون في أماكنها، وواحدة تدحرجت خارجها."),
  name: s("Breast cancer classifier", "مصنّف سرطان الثدي"),
  dates: s("Jul to Aug 2026", "تموز إلى آب 2026"),
  status: s("Training project on the Wisconsin dataset. Not clinical.", "مشروع تدريبي على بيانات ويسكونسن. ليس للاستخدام السريري."),
  summary: s(
    "I compared five classifiers on 569 rows, with a stratified 80/20 split, cross-validated tuning and F1-optimised thresholds. XGBoost came out best: test F1 0.988 on the malignant class, precision 1.00, recall 0.976.",
    "قارنت خمسة مصنّفات على 569 صفًا، بتقسيم طبقي 80/20 وضبط بالتحقق المتقاطع وعتبات محسّنة لمقياس F1. تفوّق XGBoost: بلغ F1 للاختبار 0.988 على الصنف الخبيث، بدقة 1.00 واستدعاء 0.976.",
  ),
  stack: ["Python", "scikit-learn", "XGBoost", "Streamlit"],
  href: "https://github.com/ahmedmsabha/ai-camp",
};

export const research: Work[] = [
  {
    model: "relay",
    shows: s("A voice wave passes through a rules gate and then a model drawn only as an outline. An urgent case skips the model and goes straight to the doctor.", "موجة صوت تعبر بوابة القواعد ثم نموذجًا مرسومًا كخطوط فقط. الحالة العاجلة تتجاوز النموذج وتصل إلى الطبيب مباشرة."),
    name: s("MedRelay", "MedRelay"),
    dates: s("Nov 2026 to present", "تشرين الثاني 2026 إلى الآن"),
    status: s("Design stage. A FastAPI skeleton, no models trained yet.", "مرحلة التصميم. هيكل FastAPI، ولم يُدرَّب أي نموذج بعد."),
    summary: s(
      "A pipeline that will turn a patient’s Arabic voice message into a short written summary for a doctor, with symptoms and warning signs highlighted. Rule-based checks run before any model, so an urgent case reaches a doctor even if the model is wrong. The doctor makes every clinical decision.",
      "خط معالجة سيحوّل رسالة المريض الصوتية بالعربية إلى ملخص مكتوب قصير للطبيب، مع إبراز الأعراض وعلامات الخطر. تعمل فحوص مبنية على قواعد قبل أي نموذج، فتصل الحالة العاجلة إلى الطبيب حتى لو أخطأ النموذج. كل قرار سريري يتخذه الطبيب.",
    ),
    stack: ["Python", "FastAPI"],
    href: "https://github.com/ahmedmsabha/medrelay",
  },
  {
    model: "shore",
    shows: s("A small beach. Dots mark guesses at the water’s edge, hollow ones are rejected, and a straight line holds through the rest.", "شاطئ صغير. النقاط تخمينات لحافة الماء، والمفرغة منها مرفوضة، وخط مستقيم يثبت عبر الباقي."),
    name: s("Shoreline tracker for sea video", "متتبّع خط الشاطئ في فيديو البحر"),
    dates: s("Apr to Jun 2026", "نيسان إلى حزيران 2026"),
    status: s("Checked by eye. No labelled evaluation yet.", "فُحص بالعين. لا تقييم على بيانات موسومة بعد."),
    summary: s(
      "The project at the top of this page. Four versions, from Canny edges with a least-squares line to HSV colour masks with RANSAC and robust Welsch fitting. The fourth stays steady under camera motion and breaking waves.",
      "المشروع الذي تراه أعلى الصفحة. أربعة إصدارات، من حواف Canny مع خط المربعات الصغرى إلى أقنعة ألوان HSV مع RANSAC ومطابقة Welsch المتينة. يبقى الإصدار الرابع ثابتًا مع حركة الكاميرا وتكسّر الموج.",
    ),
    stack: ["Python", "OpenCV", "scikit-learn"],
    href: "https://github.com/ahmedmsabha/shoreline-tracker",
  },
  {
    model: "drone",
    shows: s("An outline drawing of a quadcopter carrying a medical kit over rough ground.", "رسم خطي لطائرة رباعية تحمل حقيبة طبية فوق أرض وعرة."),
    name: s("Drone-edge AI for medical triage", "ذكاء طرفي بالطائرات المسيّرة للفرز الطبي"),
    dates: s("Feb to Mar 2026", "شباط إلى آذار 2026"),
    status: s("Proposal only. Not built, not published.", "مقترح فقط. لم يُبنَ ولم يُنشر."),
    summary: s(
      "I proposed the idea and led a team of four in writing a proposal for a low-cost, offline-first triage system that combines drones and edge AI, for areas where the network can’t be relied on.",
      "طرحت الفكرة وقدت فريقًا من أربعة في كتابة مقترح لنظام فرز منخفض الكلفة يعمل دون اتصال، ويجمع الطائرات المسيّرة والذكاء الطرفي للمناطق التي لا يُعتمد على شبكاتها.",
    ),
    stack: [],
  },
  {
    model: "copilot",
    shows: s("A chat answer with a thread running from its citation to the highlighted line of a page.", "إجابة محادثة يمتد من مرجعها خيط إلى السطر المظلّل في الصفحة."),
    name: s("Academic research copilot", "مساعد البحث الأكاديمي"),
    dates: s("Aug 2026", "آب 2026"),
    status: s("Training project.", "مشروع تدريبي."),
    summary: s(
      "Chat with history, PDF answers that cite the file and page, an agent that can call tools, and a lab for comparing prompt versions.",
      "محادثة تحفظ السجل، وإجابات من ملفات PDF تذكر الملف والصفحة، ووكيل يستدعي أدوات، ومختبر لمقارنة نسخ الأوامر.",
    ),
    stack: ["Next.js", "FastAPI", "Gemini", "pgvector", "Docker"],
    href: "https://github.com/ahmedmsabha/academic-research-copilot",
  },
  {
    model: "tracking",
    shows: s("Five figures walking, each inside a numbered box with a trail behind it.", "خمسة أشخاص يمشون، كل واحد داخل صندوق مرقّم وخلفه أثر مساره."),
    name: s("People detection and tracking", "كشف الأشخاص وتتبّعهم"),
    dates: s("Autumn 2025", "خريف 2025"),
    status: s("Course project, Deep Learning for Vision Systems.", "مشروع مساق التعلم العميق لأنظمة الرؤية."),
    summary: s(
      "Detected people with YOLO and followed them across video frames with DeepSORT.",
      "كشفت الأشخاص بـYOLO وتتبّعتهم عبر إطارات الفيديو بـDeepSORT.",
    ),
    stack: ["Python", "YOLO", "DeepSORT"],
  },
];

export const almulhim = {
  name: s("Almulhim", "الملهم"),
  role: s("Platform developer and student support coordinator, 2026 to present", "مطوّر المنصة ومنسّق دعم الطلبة، 2026 إلى الآن"),
  summary: s(
    "The online learning platform of a private physics teacher in Gaza, for Tawjihi (Grade 12) students. I built it and I run it: four apps on one NestJS API. I also answer students on Telegram and handle enrolment.",
    "منصة تعليمية لمدرّس فيزياء خاص في غزة، لطلبة التوجيهي. بنيتها وأشغّلها: أربعة تطبيقات على واجهة NestJS واحدة. وأجيب الطلبة على تلغرام وأتابع طلبات التسجيل.",
  ),
  next: s(
    "In progress, not released: offline use and lighter downloads for weak internet and old devices, a staging environment, and a study assistant that answers lesson questions and points to the PDF page and video time.",
    "قيد العمل ولم يصدر بعد: استخدام دون اتصال وتنزيلات أخف للإنترنت الضعيف والأجهزة القديمة، وبيئة تجريبية قبل أي إصدار، ومساعد دراسي يجيب عن أسئلة الدرس ويشير إلى صفحة الـPDF ووقت الفيديو.",
  ),
  figures: [
    { value: "5,300+", label: s("registered students", "طالب مسجّل") },
    { value: "4,500", label: s("subscribers, approximately", "مشترك تقريبًا") },
  ],
  apps: [s("Web", "ويب"), s("Desktop", "سطح المكتب"), s("Mobile", "موبايل"), s("Admin", "الإدارة")],
  stack: ["Next.js", "React Native", "NestJS", "PostgreSQL", "Cloudflare R2"],
};

export const builds: Work[] = [
  {
    model: "house",
    shows: s("A house with a light bulb, a hammer, a paint roller and a water drop circling it.", "بيت يدور حوله مصباح ومطرقة وفرشاة دهان وقطرة ماء."),
    name: s("HomeX", "HomeX"),
    dates: s("2026 to present", "2026 إلى الآن"),
    status: s("Final-year capstone, team of three. In progress.", "مشروع التخرج، فريق من ثلاثة. قيد العمل."),
    summary: s(
      "A home-services marketplace. I do the web front end, the NestJS backend, the database design and the admin dashboard.",
      "سوق للخدمات المنزلية. أتولى واجهة الويب، والخادم بـNestJS، وتصميم قاعدة البيانات، ولوحة الإدارة.",
    ),
    stack: ["Next.js", "NestJS", "Prisma", "PostgreSQL"],
  },
  {
    model: "crossing",
    shows: s("A crossroads with two traffic lights changing in turn while cars wait for green.", "تقاطع عليه إشارتان تتبدلان بالتناوب والسيارات تنتظر الأخضر."),
    name: s("Traffic-light controller", "متحكّم إشارة المرور"),
    dates: s("Jul to Sep 2026", "تموز إلى أيلول 2026"),
    status: s("Digital system design field training, IUG.", "تدريب ميداني في تصميم الأنظمة الرقمية، الجامعة الإسلامية."),
    summary: s(
      "Designed and simulated a finite-state machine in SystemVerilog, with a testbench and waveform verification.",
      "صمّمت وحاكيت آلة حالات محدودة بـSystemVerilog، مع منصة اختبار وتحقق من الموجات.",
    ),
    stack: ["SystemVerilog"],
  },
];

export type ProjectTag = "ai" | "web" | "mobile";

export type Project = {
  name: string;
  summary: Text;
  tags: ProjectTag[];
  stack: string[];
  href?: string;
};

export const earlier: Project[] = [
  {
    name: "Academic Compass",
    summary: s(
      "A private notebook for planning graduate study abroad: countries, universities, programs, professors, scholarships, and applications, in English and Arabic.",
      "دفتر خاص للتخطيط للدراسة العليا في الخارج: دول، وجامعات، وبرامج، وأساتذة، ومنح، وطلبات، بالإنجليزية والعربية.",
    ),
    tags: ["web"],
    stack: ["Next.js", "Prisma", "PostgreSQL"],
    href: "https://github.com/ahmedmsabha/study-abraod-notebook",
  },
  {
    name: "Vidly",
    summary: s(
      "A video platform in the shape of YouTube, with title, description, and thumbnail suggestions drawn from subtitles.",
      "منصة فيديو على هيئة يوتيوب، تقترح العنوان والوصف والصورة المصغّرة من الترجمة.",
    ),
    tags: ["web", "ai"],
    stack: ["Next.js", "tRPC", "Mux", "OpenAI"],
    href: "https://github.com/ahmedmsabha/vidly",
  },
  {
    name: "PenSpace",
    summary: s(
      "A blogging platform in a Turborepo: rich text, authentication, and a GraphQL API.",
      "منصة تدوين داخل Turborepo: نص غني، وتوثيق دخول، وواجهة GraphQL.",
    ),
    tags: ["web"],
    stack: ["Next.js", "NestJS", "GraphQL", "Prisma"],
    href: "https://github.com/ahmedmsabha/Penspace",
  },
  {
    name: "Broadify",
    summary: s(
      "A project board for workspaces, tasks, drag-and-drop, and a calendar.",
      "لوحة مشاريع لمساحات العمل والمهام والسحب والإفلات والتقويم.",
    ),
    tags: ["web"],
    stack: ["React", "Hono", "Appwrite"],
    href: "https://github.com/ahmedmsabha/broadify",
  },
  {
    name: "Rankify",
    summary: s(
      "A resume scanner that reads a CV and returns practical notes for applicant tracking systems.",
      "ماسح سيرة يقرأ الـ CV ويعيد ملاحظات عملية لأنظمة تتبّع المتقدمين.",
    ),
    tags: ["web", "ai"],
    stack: ["React"],
    href: "https://github.com/ahmedmsabha/Rankify",
  },
  {
    name: "Tell Me a Story",
    summary: s(
      "A children's story generator with illustrations. It comes out of my fiction writing: software for making stories, not a published book.",
      "مولّد قصص للأطفال مع رسوم. خرج من كتابتي للقصص: برنامج لصناعة الحكاية، لا كتاب منشور.",
    ),
    tags: ["web", "ai"],
    stack: ["Next.js", "Gemini", "PayPal"],
    href: "https://github.com/ahmedmsabha/tell-me-a-story",
  },
  {
    name: "AI Novelist",
    summary: s(
      "A writing desk that uses Gemini to draft fiction with the writer, rather than instead of them.",
      "مكتب كتابة يستخدم Gemini لمساعدة الكاتب على المسودة، لا ليكتب بدلًا عنه.",
    ),
    tags: ["web", "ai"],
    stack: ["React", "Gemini"],
  },
  {
    name: "Global Temperature Dashboard",
    summary: s(
      "A Streamlit dashboard of global temperature anomalies from 1850, comparing NOAA GCAG and NASA GISTEMP. Built to practice pandas, cached loads, and Plotly.",
      "لوحة Streamlit لشذوذ الحرارة العالمية منذ 1850، تقارن GCAG من NOAA وGISTEMP من NASA. بُنيت للتدرّب على pandas والتحميل المخزَّن وPlotly.",
    ),
    tags: ["ai"],
    stack: ["Python", "pandas", "Plotly", "Streamlit"],
    href: "https://github.com/ahmedmsabha/ai-camp",
  },
  {
    name: "Dishify",
    summary: s("A recipe app for finding and cooking dishes.", "تطبيق وصفات للبحث عن الأطباق وطهوها."),
    tags: ["web"],
    stack: ["Next.js", "React"],
    href: "https://github.com/ahmedmsabha/Dishify",
  },
  {
    name: "Store It",
    summary: s(
      "File upload and management, built with Next.js and TypeScript.",
      "رفع الملفات وإدارتها، بـ Next.js وTypeScript.",
    ),
    tags: ["web"],
    stack: ["Next.js", "TypeScript"],
    href: "https://github.com/ahmedmsabha/upload-it",
  },
  {
    name: "Mini Drive",
    summary: s(
      "A small cloud-storage clone: folders, files, and a familiar drive layout.",
      "نسخة صغيرة من التخزين السحابي: مجلدات وملفات وتخطيط مألوف.",
    ),
    tags: ["web"],
    stack: ["React", "Drizzle"],
    href: "https://github.com/ahmedmsabha/drive-clone",
  },
  {
    name: "Movie Hub",
    summary: s(
      "A mobile app for browsing films, built with React Native and Expo.",
      "تطبيق جوال لتصفّح الأفلام، بـ React Native وExpo.",
    ),
    tags: ["mobile"],
    stack: ["React Native", "Expo", "TypeScript"],
    href: "https://github.com/ahmedmsabha/movie-hub",
  },
];

export const roles = [
  {
    role: s("AI & Data Science Trainee", "متدرّب ذكاء اصطناعي وعلم بيانات"),
    org: s("Code Center for Training and Development, Gaza", "مركز الكود للتدريب والتطوير، غزة"),
    dates: s("Jul to Sep 2026", "تموز إلى أيلول 2026"),
    summary: s(
      "Cleaned and analysed data, trained and evaluated models, and built LLM applications that can call tools.",
      "نظّفت البيانات وحلّلتها، ودرّبت نماذج وقيّمتها، وبنيت تطبيقات نماذج لغوية تستدعي أدوات.",
    ),
  },
  {
    role: s("Full Stack Engineer", "مهندس فل ستاك"),
    org: "zakey.tech",
    dates: s("Aug to Dec 2025", "آب إلى كانون الأول 2025"),
    summary: s(
      "An intensive programme on production-grade web applications, including work with Google Gemini.",
      "برنامج مكثف في تطبيقات الويب بمستوى الإنتاج، ومنه عمل على Google Gemini.",
    ),
  },
  {
    role: s("Frontend Developer", "مطوّر واجهات"),
    org: "Areisto",
    dates: s("Jan to May 2025", "كانون الثاني إلى أيار 2025"),
    summary: s(
      "Built the responsive Staff System interface in Next.js, React and Redux.",
      "بنيت الواجهة المتجاوبة لنظام الموظفين بـNext.js وReact وRedux.",
    ),
  },
  {
    role: s("Full Stack Developer", "مطوّر فل ستاك"),
    org: s("Gaza Sky Geeks", "غزة سكاي غيكس"),
    dates: s("Dec 2024 to Apr 2025", "كانون الأول 2024 إلى نيسان 2025"),
    summary: s(
      "Built a capstone web application with a Next.js front end and a Node.js API.",
      "بنيت تطبيق ويب ختاميًا بواجهة Next.js وخادم Node.js.",
    ),
  },
  {
    role: s("Frontend Developer", "مطوّر واجهات"),
    org: "Work Net",
    dates: s("Jun to Nov 2024", "حزيران إلى تشرين الثاني 2024"),
    summary: s("Built a capstone web app in React and CSS.", "بنيت تطبيق ويب ختاميًا بـReact وCSS."),
  },
];

export const ufuq = {
  name: s("UFUQ Engineers", "أُفُق المهندسين"),
  summary: s(
    "A free initiative I founded in June 2026 to help engineering graduates in Gaza apply for scholarships.",
    "مبادرة مجانية أسستها في حزيران 2026 لمساعدة خريجي الهندسة في غزة على التقديم للمنح.",
  ),
  figures: [
    { value: "15", label: s("guides written in Arabic", "دليلًا كتبتها بالعربية") },
    { value: "18", label: s("students in the pilot cohort", "طالبًا في الدفعة التجريبية") },
    { value: "5", label: s("people on the team I lead", "أشخاص في الفريق الذي أقوده") },
  ],
  href: "https://github.com/ahmedmsabha/ufuq-scholarship-guides",
};

export type Entry = { title: Text; dates: Text; detail: Text; href?: string };

export const community: { label: Text; items: Entry[] }[] = [
  {
    label: s("In the media", "في الإعلام"),
    items: [
      {
        title: s("PBS NewsHour", "PBS NewsHour"),
        dates: s("9 Nov 2026", "9 تشرين الثاني 2026"),
        detail: s(
          "Featured student in “Gaza students work toward college degrees after years of war and displacement”.",
          "طالب ظهر في تقرير عن طلبة غزة الذين يكملون دراستهم الجامعية بعد سنوات من الحرب والنزوح.",
        ),
        href: "https://www.pbs.org/video/education-in-gaza-1794254828/",
      },
      {
        title: s("Harold W. McGraw Jr. Prize in Education", "جائزة هارولد ماكجرو في التعليم"),
        dates: s("Nov 2026", "تشرين الثاني 2026"),
        detail: s(
          "Spoke about continuing my education in Gaza, in the video for 2026 winner Shai Reshef.",
          "تحدثت عن إكمال تعليمي في غزة، في فيديو الفائز لعام 2026 شاي ريشيف.",
        ),
      },
    ],
  },
  {
    label: s("Competitions", "المسابقات"),
    items: [
      {
        title: s("IEEEXtreme, team leader", "IEEEXtreme، قائد الفريق"),
        dates: s("Oct to Nov 2026", "تشرين الأول إلى تشرين الثاني 2026"),
        detail: s("Our university team ranked 8th in Palestine.", "حلّ فريق جامعتنا ثامنًا على فلسطين."),
      },
      {
        title: s("PCPC (ICPC Palestine)", "PCPC (مسابقة ICPC في فلسطين)"),
        dates: s("Oct 2026", "تشرين الأول 2026"),
        detail: s("43rd of 63 teams in Palestine and 11th in Gaza.", "المركز 43 من 63 فريقًا في فلسطين، و11 في غزة."),
      },
      {
        title: s("Tawjihi contest, team leader", "مسابقة التوجيهي، قائد الفريق"),
        dates: s("2022", "2022"),
        detail: s("Led a team of three to win among East Khan Yunis schools.", "قدت فريقًا من ثلاثة للفوز بين مدارس شرق خان يونس."),
      },
    ],
  },
  {
    label: s("Leadership and mentoring", "القيادة والإرشاد"),
    items: [
      {
        title: s("Aspire Leaders Program", "برنامج Aspire Leaders"),
        dates: s("Dec 2026", "كانون الأول 2026"),
        detail: s(
          "Six weeks, 40 hours, designed by Harvard Business School professors. 22,975 of the 108,016 accepted to Cohort 4 completed it.",
          "ستة أسابيع و40 ساعة، صمّمه أساتذة من كلية هارفارد للأعمال. أكمله 22,975 من أصل 108,016 قُبلوا في الدفعة الرابعة.",
        ),
      },
      {
        title: s("Scholarships for Ghazza and Wasla Connect", "Scholarships for Ghazza وWasla Connect"),
        dates: s("Current", "حاليًا"),
        detail: s("Mentee in both: scholarship and tech mentorship for students from Gaza.", "متدرّب مع مرشدين في البرنامجين: إرشاد للمنح والتقنية لطلبة غزة."),
      },
      {
        title: s("IEEE", "IEEE"),
        dates: s("Current", "حاليًا"),
        detail: s("Member.", "عضو."),
      },
    ],
  },
  {
    label: s("Volunteering", "التطوّع"),
    items: [
      {
        title: s("New-student welcome", "استقبال الطلبة الجدد"),
        dates: s("2025", "2025"),
        detail: s("Faculty of Engineering, Islamic University of Gaza.", "كلية الهندسة، الجامعة الإسلامية بغزة."),
      },
      {
        title: s("Relief work, Rafah", "العمل الإغاثي، رفح"),
        dates: s("Dec 2023 to Mar 2024", "كانون الأول 2023 إلى آذار 2024"),
        detail: s("Tents, shelter and food for displaced families.", "خيام ومأوى وطعام للعائلات النازحة."),
      },
      {
        title: s("Scientific retreat", "معتكف علمي"),
        dates: s("Aug 2023", "آب 2023"),
        detail: s("Helped run it, Ibn Al-Qayyim Center.", "ساعدت في إدارته، مركز ابن القيّم."),
      },
      {
        title: s("Quran teacher", "معلّم قرآن"),
        dates: s("Jun to Aug 2023", "حزيران إلى آب 2023"),
        detail: s("Taught a memorisation group, Al Rahma Mosque.", "درّست حلقة تحفيظ، مسجد الرحمة."),
      },
    ],
  },
];

export const skills = [
  {
    label: s("AI and machine learning", "الذكاء الاصطناعي وتعلّم الآلة"),
    items: "Python, OpenCV, YOLO, DeepSORT, NumPy, pandas, scikit-learn, XGBoost, Gemini API, pgvector, LLM tool-calling, FastAPI, Streamlit, Plotly",
    note: s("PyTorch and TensorFlow in coursework.", "PyTorch وTensorFlow ضمن المساقات."),
  },
  {
    label: s("Web and mobile", "الويب والموبايل"),
    items: "TypeScript, React, Next.js, Node.js, NestJS, Prisma, PostgreSQL, Tailwind CSS, React Native, Expo",
  },
  {
    label: s("Systems and languages", "الأنظمة ولغات البرمجة"),
    items: "Java, SystemVerilog, MATLAB",
  },
];

export const certificateGroups = [
  {
    label: s("AI", "الذكاء الاصطناعي"),
    items: [
      { title: "Building with the Claude API", issuer: "Anthropic", issued: s("Aug 2026", "آب 2026"), id: "k4i2s2p3vda3" },
      { title: "Claude 101", issuer: "Anthropic", issued: s("Aug 2026", "آب 2026"), id: "zttatimcozh6" },
      { title: "Claude Code 101", issuer: "Anthropic", issued: s("Jul 2026", "تموز 2026"), id: "8bhn8xhuf2w9" },
      { title: "AI Fluency Framework & Foundations", issuer: "Anthropic", issued: s("Jul 2026", "تموز 2026"), id: "fhf5emboi3uj" },
      { title: "Machine Learning Introduction for Everyone", issuer: "IBM", issued: s("Nov 2025", "تشرين الثاني 2025"), id: "Z9H1355M3F1C" },
      { title: "Developing with GitHub Copilot and VS Code", issuer: "Microsoft", issued: s("Aug 2024", "آب 2024"), id: "VEPFTLYC03FH" },
    ],
  },
  {
    label: s("Web and mobile", "الويب والموبايل"),
    items: [
      { title: "Advanced React", issuer: "Meta", issued: s("Nov 2024", "تشرين الثاني 2024"), id: "PO8GJJBF3BHP" },
      { title: "React Basics", issuer: "Meta", issued: s("Nov 2024", "تشرين الثاني 2024"), id: "KUS2TBF1OB5Q" },
      { title: "Introduction to Front-End Development", issuer: "Meta", issued: s("Aug 2024", "آب 2024"), id: "GIWR2T9PA61Q" },
      { title: "Introduction to Back-End Development", issuer: "Meta", issued: s("Nov 2024", "تشرين الثاني 2024"), id: "KLHEGZ5PZRER" },
      { title: "Introduction to HTML, CSS, & JavaScript", issuer: "IBM", issued: s("Nov 2024", "تشرين الثاني 2024"), id: "UXQ2CLOLY624" },
      { title: "Get Started with Android App Development", issuer: "SkillUp", issued: s("Nov 2024", "تشرين الثاني 2024"), id: "BKOU8LVHH5QW" },
    ],
  },
  {
    label: s("Data", "البيانات"),
    items: [
      { title: "Python for Data Science, AI & Development", issuer: "IBM", issued: s("Aug 2026", "آب 2026"), id: "HDDQ6Z090XD8" },
      { title: "Foundations: Data, Data, Everywhere", issuer: "Google", issued: s("Oct 2025", "تشرين الأول 2025"), id: "Y098SUWVHBR0" },
      { title: "Understanding Research Methods", issuer: "University of London (SOAS)", issued: s("Feb 2026", "شباط 2026"), id: "HI94FC8VH800" },
      { title: "Welcome to Game Theory", issuer: "The University of Tokyo", issued: s("Jun 2026", "حزيران 2026"), id: "9R9HHXX6EJDH" },
    ],
  },
];
