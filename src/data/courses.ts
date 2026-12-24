import type { Text } from "@/data/content";
import type { MotifName } from "@/scene/models/motifs";

/*
 * Every course on the two current transcripts:
 * Islamic University of Gaza, issued 21 Oct 2026, and University of the People, 21 Nov 2026.
 * Electric Circuits I was taken twice; the mark here is the final one.
 */

export type Field = "computing" | "science" | "hardware" | "general" | "online";
export type Mark = number | "A+" | "A" | "A-" | "B" | "pass" | "transfer" | "now";

export type Course = {
  id: string;
  name: Text;
  about: Text;
  mark: Mark;
  field: Field;
  motif: MotifName;
  term: number;
};

export const terms: { name: Text; online?: boolean }[] = [
  { name: { en: "Transferred credit", ar: "مساقات معادلة" } },
  { name: { en: "Fall 2022", ar: "خريف 2022" } },
  { name: { en: "Spring 2023", ar: "ربيع 2023" } },
  { name: { en: "Fall 2023", ar: "خريف 2023" } },
  { name: { en: "Spring and summer 2024", ar: "ربيع وصيف 2024" } },
  { name: { en: "Fall 2024", ar: "خريف 2024" } },
  { name: { en: "Spring 2025", ar: "ربيع 2025" } },
  { name: { en: "Fall 2025", ar: "خريف 2025" } },
  { name: { en: "Spring and summer 2026", ar: "ربيع وصيف 2026" } },
  { name: { en: "Fall 2026, in progress", ar: "خريف 2026، جارية" } },
  { name: { en: "2025", ar: "2025" }, online: true },
  { name: { en: "2026", ar: "2026" }, online: true },
  { name: { en: "In progress", ar: "جارية" }, online: true },
];

const c = (
  term: number,
  id: string,
  mark: Mark,
  field: Field,
  motif: MotifName,
  en: string,
  ar: string,
  aboutEn: string,
  aboutAr: string,
): Course => ({ term, id, mark, field, motif, name: { en, ar }, about: { en: aboutEn, ar: aboutAr } });

export const courses: Course[] = [
  c(0, "ECOM 2411", "transfer", "hardware", "gate", "Combinational Digital Design", "تصميم المنطق التوافقي", "Logic gates whose output depends only on the inputs right now.", "بوابات منطقية يعتمد خرجها على المدخلات الحالية فقط."),
  c(0, "MATH 2302", "transfer", "science", "spring", "Ordinary Differential Equations", "المعادلات التفاضلية العادية", "Equations that describe change, like a spring losing its swing.", "معادلات تصف التغيّر، مثل نابض تخمد حركته."),

  c(1, "MATHA 1301", 99, "science", "tangent", "Calculus I", "تفاضل وتكامل 1", "Limits and derivatives: the slope of a curve at a single point.", "النهايات والمشتقات: ميل المنحنى عند نقطة واحدة."),
  c(1, "PHYSA 1301", 93, "science", "cradle", "General Physics A", "فيزياء عامة أ", "Mechanics: motion, force, energy and momentum.", "الميكانيكا: الحركة والقوة والطاقة والزخم."),
  c(1, "PHYSA 1102", 99, "science", "cradle", "General Physics Lab A", "مختبر الفيزياء العامة أ", "Measuring motion by hand, and saying how sure the measurement is.", "قياس الحركة عمليًا، وتحديد مقدار الثقة في القياس."),
  c(1, "ENGG 1204", 85, "hardware", "blueprint", "Engineering Drawing", "الرسم الهندسي", "Turning a solid object into exact views, and back again.", "تحويل المجسّم إلى مساقط دقيقة، والعكس."),
  c(1, "ENGG 1101", 90, "general", "gears", "Introduction to Engineering", "مقدمة في الهندسة", "What engineers do, and how they work through a problem.", "ما الذي يفعله المهندسون، وكيف يحلّون المسائل."),
  c(1, "ENGG 1104", 91, "general", "magnifier", "Methodology of Scientific Research", "منهجية البحث العلمي", "Asking a question that can be answered, and reporting it honestly.", "طرح سؤال يمكن الإجابة عنه، وعرض النتيجة بأمانة."),
  c(1, "ARAB 1202", 97, "general", "letters", "Arabic Grammar and Morphology", "اللغة العربية (نحو وصرف)", "How Arabic words are formed and how sentences hold together.", "كيف تُبنى الكلمة العربية وكيف تتماسك الجملة."),
  c(1, "QURN 1101", 97, "general", "arch", "Holy Quran 1", "القرآن الكريم 1", "Recitation and memorisation, first part.", "التلاوة والحفظ، الجزء الأول."),
  c(1, "SHAR 1202", 99, "general", "arch", "Studies in Fiqh", "دراسات فقهية", "An introduction to Islamic jurisprudence.", "مدخل إلى الفقه الإسلامي."),

  c(2, "MATHB 1401", 100, "science", "integral", "Calculus II", "تفاضل وتكامل 2", "Integration and series: adding up endless thin slices to get an exact area.", "التكامل والمتسلسلات: جمع شرائح رفيعة لا تنتهي للوصول إلى مساحة دقيقة."),
  c(2, "PHYSB 1301", 99, "science", "charges", "General Physics B", "فيزياء عامة ب", "Electricity and magnetism: charges and the fields around them.", "الكهرباء والمغناطيسية: الشحنات والمجالات حولها."),
  c(2, "CHEM 1302", 97, "science", "molecule", "General Chemistry", "كيمياء عامة", "Atoms, bonds and the shapes molecules take.", "الذرات والروابط وأشكال الجزيئات."),
  c(2, "ENGG 1203", 100, "computing", "code", "Introduction to Computer", "مقدمة في الحاسوب", "How a computer works and how to give it instructions.", "كيف يعمل الحاسوب وكيف نعطيه التعليمات."),
  c(2, "ENGG 1305", 98, "general", "speech", "Technical English", "اللغة الإنجليزية التقنية", "Reading and writing engineering English.", "قراءة الإنجليزية الهندسية وكتابتها."),
  c(2, "ENGG 1103", 97, "hardware", "gears", "Workshop Technology", "تكنولوجيا الورش", "Working with tools and materials in the workshop.", "العمل بالأدوات والمواد في الورشة."),
  c(2, "HADT 1202", 100, "general", "arch", "Biography of Prophet Mohammed", "السيرة النبوية", "The life of the Prophet and its setting.", "حياة النبي وسياقها."),

  c(3, "ECOM 3412", 91, "computing", "tree", "Data Structures and Algorithms", "هياكل البيانات والخوارزميات", "Arranging data so a search takes a few steps instead of thousands.", "ترتيب البيانات بحيث يستغرق البحث خطوات قليلة بدل الآلاف."),
  c(3, "EELE 2110", 99, "hardware", "circuit", "Electric Circuits Lab 1", "مختبر الدوائر الكهربائية 1", "Building circuits and checking them against the theory.", "بناء الدوائر ومقارنتها بالنظرية."),
  c(3, "QURN 2201", 92, "general", "arch", "Quranic Studies", "دراسات قرآنية", "The sciences of the Quran.", "علوم القرآن."),
  c(3, "HADT 4204", 96, "general", "arch", "Studies in Hadith", "دراسات حديثية", "How hadith were transmitted and checked.", "كيف نُقل الحديث وكيف جرى التحقق منه."),

  c(4, "ECOM 3422", 95, "computing", "database", "Database Management Systems", "أنظمة إدارة قواعد البيانات", "Relational design, SQL, and keeping data consistent.", "التصميم العلائقي وSQL والحفاظ على اتساق البيانات."),
  c(4, "ECOM 2401", 99, "computing", "code", "Computer Programming I", "برمجة الحاسوب 1", "Variables, conditions, loops and functions.", "المتغيرات والشروط والحلقات والدوال."),
  c(4, "ECOM 2402", 96, "computing", "code", "Computer Programming II", "برمجة الحاسوب 2", "Object-oriented programming.", "البرمجة كائنية التوجه."),
  c(4, "MATH 2341", 92, "science", "lattice", "Linear Algebra", "الجبر الخطي", "Vectors and matrices: one grid of numbers that moves all of space.", "المتجهات والمصفوفات: شبكة أرقام واحدة تحرّك الفضاء كله."),
  c(4, "NURS 4201", 94, "general", "cross", "First Aid", "الإسعافات الأولية", "What to do in the first minutes.", "ما الذي نفعله في الدقائق الأولى."),
  c(4, "QURN 2101", 99, "general", "arch", "Holy Quran 2", "القرآن الكريم 2", "Recitation and memorisation, second part.", "التلاوة والحفظ، الجزء الثاني."),

  c(5, "EELE 3340", 98, "science", "bell", "Probability Theory and Statistics", "نظرية الاحتمالات والإحصاء", "One ball is luck. Hundreds of them make a bell curve.", "كرة واحدة حظ، ومئات الكرات ترسم منحنى الجرس."),
  c(5, "ECOM 3411", 96, "science", "graph", "Discrete Mathematics", "الرياضيات المتقطعة", "Logic, proof, counting and graphs.", "المنطق والبرهان والعدّ والرسوم البيانية."),
  c(5, "EELE 3310", 96, "hardware", "waves", "Signals and Linear Systems", "الإشارات والأنظمة الخطية", "Any signal can be built by adding simple waves together.", "يمكن بناء أي إشارة بجمع موجات بسيطة."),
  c(5, "EELE 3110", 99, "hardware", "waves", "Signals and Linear Systems Lab", "مختبر الإشارات والأنظمة الخطية", "Seeing signals and filters at work.", "مشاهدة الإشارات والمرشّحات وهي تعمل."),
  c(5, "ECOM 4412", 94, "computing", "chip", "Assembly Language", "لغة التجميع", "Writing the instructions the processor itself runs.", "كتابة التعليمات التي ينفذها المعالج نفسه."),
  c(5, "QURN 3101", 98, "general", "arch", "Holy Quran 3", "القرآن الكريم 3", "Recitation and memorisation, third part.", "التلاوة والحفظ، الجزء الثالث."),

  c(6, "EELE 3360", 97, "hardware", "control", "Feedback Control Systems", "أنظمة التحكم بالتغذية الراجعة", "Measure the error, correct it, and repeat, until the thing stays upright.", "قِس الخطأ وصحّحه وكرّر، حتى يبقى الشيء قائمًا."),
  c(6, "EELE 3160", 97, "hardware", "control", "Linear Control Systems Lab", "مختبر أنظمة التحكم الخطية", "Tuning controllers and watching how they respond.", "ضبط المتحكمات ومراقبة استجابتها."),
  c(6, "ECOM 3421", 91, "computing", "chip", "Computer Architecture", "معمارية الحاسوب", "What happens inside the processor between two clock ticks.", "ما يحدث داخل المعالج بين نبضتي ساعة."),
  c(6, "ECOM 4424", 93, "computing", "gears", "Software Engineering", "هندسة البرمجيات", "Requirements, design, testing, and working as a team.", "المتطلبات والتصميم والاختبار والعمل كفريق."),
  c(6, "EELE 2320", 78, "hardware", "circuit", "Electronics I", "إلكترونيات 1", "Diodes and transistors.", "الثنائيات والترانزستورات."),
  c(6, "EELE 2120", 98, "hardware", "circuit", "Electronics Lab 1", "مختبر الإلكترونيات 1", "Diode and transistor circuits on the bench.", "دوائر الثنائيات والترانزستورات عمليًا."),
  c(6, "AQID 3201", 100, "general", "globe", "Islamic World Today", "حاضر العالم الإسلامي", "The Muslim world in the present day.", "العالم الإسلامي في وقتنا الحاضر."),
  c(6, "QURN 4102", 99, "general", "arch", "Holy Quran 4", "القرآن الكريم 4", "Recitation and memorisation, fourth part.", "التلاوة والحفظ، الجزء الرابع."),
  c(6, "SHAR 2207", 98, "general", "arch", "Islamic Institutional Systems", "النظم الإسلامية", "How institutions are organised in Islam.", "كيف تُنظَّم المؤسسات في الإسلام."),

  c(7, "ECOM 5448", 86, "computing", "neurons", "Deep Learning for Vision Systems", "التعلم العميق لأنظمة الرؤية", "Neural networks that see. My course project tracked people with YOLO and DeepSORT.", "شبكات عصبية ترى. مشروعي في المساق تتبّع الأشخاص بـYOLO وDeepSORT."),
  c(7, "EELE 5426", 96, "computing", "pixels", "Digital Image Processing", "معالجة الصور الرقمية", "A small window slides over the pixels and brings out edges, noise or shape.", "نافذة صغيرة تمر على البكسلات فتُظهر الحواف أو الضجيج أو الشكل."),
  c(7, "ECOM 4401", 93, "computing", "chip", "Operating Systems", "أنظمة التشغيل", "Sharing one machine between many programs.", "تقاسم جهاز واحد بين برامج كثيرة."),
  c(7, "ECOM 4411", 96, "computing", "network", "Data Communication", "اتصالات البيانات", "Getting bits across a wire, and noticing when they arrive wrong.", "نقل البتات عبر السلك، واكتشاف ما يصل منها خاطئًا."),
  c(7, "EELE 2310", 97, "hardware", "circuit", "Electric Circuits I", "الدوائر الكهربائية 1", "Voltage, current, and the laws that link them.", "الجهد والتيار والقوانين التي تربطهما."),
  c(7, "POLS 3220", 97, "general", "olive", "Palestinian Studies", "دراسات فلسطينية", "The history and present of Palestine.", "تاريخ فلسطين وحاضرها."),
  c(7, "VOLN 1000", "pass", "general", "heart", "Volunteer Work, 60 hours", "العمل التطوعي، 60 ساعة", "Sixty hours of volunteering.", "ستون ساعة من التطوع."),

  c(8, "ECOM 4423", 100, "hardware", "timing", "Hardware Description Languages", "لغات وصف العتاد", "Describing a circuit in code, then simulating its timing.", "وصف الدائرة بالشفرة ثم محاكاة توقيتها."),
  c(8, "ECOM 4421", 99, "computing", "network", "Computer Networks", "شبكات الحاسوب", "How packets find their way across the internet.", "كيف تجد الحزم طريقها عبر الإنترنت."),
  c(8, "ECOM 4422", 91, "hardware", "chip", "Embedded Systems", "الأنظمة المدمجة", "Small computers inside things that aren’t computers.", "حواسيب صغيرة داخل أشياء ليست حواسيب."),
  c(8, "ECOM 2421", 95, "hardware", "timing", "Sequential Digital Design", "تصميم المنطق التتابعي", "Circuits with memory: flip-flops, counters and state machines.", "دوائر لها ذاكرة: القلّابات والعدّادات وآلات الحالات."),
  c(8, "EELE 3321", 97, "hardware", "gate", "Digital Electronics", "الإلكترونيات الرقمية", "How transistors become logic gates.", "كيف تصير الترانزستورات بوابات منطقية."),
  c(8, "EELE 3121", 96, "hardware", "gate", "Digital Electronics Lab", "مختبر الإلكترونيات الرقمية", "Measuring real gates on the bench.", "قياس بوابات حقيقية عمليًا."),
  c(8, "ECOM 5000", "pass", "hardware", "timing", "Practical Training, 250 hours", "التدريب الميداني، 250 ساعة", "Field training. The traffic-light controller on this page comes from it.", "تدريب ميداني، ومنه متحكّم إشارة المرور في هذه الصفحة."),
  c(8, "ECOM 5301", "pass", "computing", "house", "Graduation Project I", "مشروع التخرج 1", "The first half of HomeX.", "النصف الأول من HomeX."),

  c(9, "ECOM 5401", "now", "computing", "lock", "Computer and Network Security", "أمن الحاسوب والشبكات", "Cryptography, access control, and how systems get attacked.", "التشفير والتحكم بالوصول وكيف تُهاجَم الأنظمة."),
  c(9, "ECOM 5422", "now", "computing", "chip", "Advanced Computer Architecture", "معمارية الحاسوب المتقدمة", "How modern processors do many things at once.", "كيف تنجز المعالجات الحديثة أشياء كثيرة معًا."),
  c(9, "ECOM 5302", "now", "computing", "house", "Graduation Project II", "مشروع التخرج 2", "The second half of HomeX.", "النصف الثاني من HomeX."),
  c(9, "AQID 3306", "now", "general", "arch", "Studies in Creed", "دراسات في العقيدة", "Foundations of Islamic belief.", "أسس العقيدة الإسلامية."),

  c(10, "CS 1111", "A+", "online", "code", "Introduction to Computer Science", "مقدمة في علوم الحاسوب", "The main ideas of the field.", "الأفكار الأساسية في هذا العلم."),
  c(10, "UNIV 1001", "A+", "online", "globe", "Online Education Strategies", "استراتيجيات التعليم عبر الإنترنت", "Learning well at a distance.", "كيف نتعلم جيدًا عن بُعد."),
  c(10, "CS 1101", "A", "online", "code", "Programming Fundamentals", "أساسيات البرمجة", "Writing small programs and reasoning about them.", "كتابة برامج صغيرة وفهم سلوكها."),
  c(10, "CS 1102", "A+", "online", "code", "Programming 1", "برمجة 1", "Objects, classes and data.", "الكائنات والأصناف والبيانات."),
  c(10, "CS 1103", "A", "online", "tree", "Programming 2", "برمجة 2", "Larger programs and richer data structures.", "برامج أكبر وهياكل بيانات أغنى."),
  c(10, "MATH 1201", "A", "online", "tangent", "College Algebra", "الجبر الجامعي", "Functions and their graphs.", "الدوال ورسومها البيانية."),
  c(10, "PSYC 1205", "A+", "online", "heart", "Emotional Intelligence", "الذكاء العاطفي", "Noticing feelings, your own and other people’s.", "ملاحظة المشاعر، مشاعرك ومشاعر غيرك."),
  c(10, "ENGL 1102", "B", "online", "letters", "English Composition 2", "الكتابة الإنجليزية 2", "Research writing with sources.", "الكتابة البحثية مع المصادر."),
  c(10, "ENGL 0008", "A-", "online", "speech", "Intermediate English 2", "الإنجليزية المتوسطة 2", "English for academic purposes.", "الإنجليزية للأغراض الأكاديمية."),

  c(11, "CS 1105", "A+", "online", "chip", "Digital Electronics and Computer Architecture", "الإلكترونيات الرقمية ومعمارية الحاسوب", "From logic gates up to a working processor.", "من البوابات المنطقية إلى معالج يعمل."),
  c(11, "CS 2203", "A", "online", "database", "Databases 1", "قواعد البيانات 1", "Relational databases and SQL.", "قواعد البيانات العلائقية وSQL."),
  c(11, "MATH 1280", "A+", "online", "bell", "Introduction to Statistics", "مقدمة في الإحصاء", "Drawing careful conclusions from samples.", "استخلاص نتائج حذرة من العيّنات."),
  c(11, "PHIL 1404", "A+", "online", "scales", "Introduction to Global Ethics", "مقدمة في الأخلاقيات العالمية", "Weighing hard questions fairly.", "وزن الأسئلة الصعبة بإنصاف."),
  c(11, "COM 2001", "A", "online", "speech", "Professional Communication", "التواصل المهني", "Being understood at work.", "أن تُفهم في بيئة العمل."),

  c(12, "CS 2204", "now", "online", "network", "Communications and Networking", "الاتصالات والشبكات", "Networks, layer by layer.", "الشبكات، طبقة بعد طبقة."),
  c(12, "ENVS 1301", "now", "online", "olive", "Introduction to Environmental Sciences", "مقدمة في العلوم البيئية", "How natural systems work, and what we do to them.", "كيف تعمل النظم الطبيعية، وما الذي نفعله بها."),
];

/** The ten that stand in the stack, highest mark first. */
const FEATURED = ["MATHB 1401", "MATHA 1301", "EELE 3340", "EELE 5426", "EELE 3310", "ECOM 3422", "MATH 2341", "ECOM 3412", "ECOM 4422", "ECOM 5448"];
export const featured = FEATURED.map((id) => courses.findIndex((course) => course.id === id));

export const FIELDS: Field[] = ["computing", "science", "hardware", "general", "online"];
/** Shelf order: one field after another, each from the first year to the last. */
export const shelved = courses.map((_, index) => index).sort((a, b) => FIELDS.indexOf(courses[a].field) - FIELDS.indexOf(courses[b].field) || a - b);
