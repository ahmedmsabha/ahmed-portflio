import { community, roles, type Text } from "@/data/content";
import type { FigureName } from "@/scene/models/moments";

const s = (en: string, ar: string): Text => ({ en, ar });

/** What each figure looks like, for people who can’t see it. */
const shows: Partial<Record<FigureName, Text>> = {
  robot: s("A small robot holding a wrench and a magnifying glass.", "روبوت صغير يحمل مفتاح ربط وعدسة مكبّرة."),
  rocket: s("A rocket lifting off its pad.", "صاروخ يرتفع عن منصته."),
  staff: s("A board of staff cards that turn over one by one.", "لوحة بطاقات موظفين تنقلب واحدة تلو الأخرى."),
  fullstack: s("A web page and a server passing packets to each other.", "صفحة ويب وخادم يتبادلان الحزم."),
  atom: s("An atom with three rings, the shape React uses.", "ذرة بثلاث حلقات، وهي الشكل المرتبط بـReact."),
  tv: s("A television with a play button on its screen.", "تلفاز على شاشته زر تشغيل."),
  mic: s("A microphone sending out rings of sound.", "ميكروفون تخرج منه حلقات صوت."),
  laptop: s("A laptop with code being typed, and a clock running above it.", "حاسوب محمول تُكتب عليه شفرة، وفوقه ساعة تدور."),
  balloons: s("Five balloons, like the ones handed out for solved problems.", "خمسة بالونات، كالتي تُعطى عند حل المسائل."),
  cup: s("Three figures around a winner’s cup.", "ثلاثة أشخاص حول كأس الفوز."),
  climb: s("A figure climbing six steps to a flag.", "شخص يصعد ست درجات نحو علم."),
  bridge: s("Two figures crossing a bridge to someone waiting on the other side.", "شخصان يعبران جسرًا نحو من ينتظرهما في الجهة الأخرى."),
  badge: s("A member’s badge with a lightning bolt.", "بطاقة عضوية عليها شكل برق."),
  welcome: s("New students walking under a row of flags.", "طلبة جدد يمرّون تحت صف من الأعلام."),
  tents: s("Two tents, and someone carrying a box of supplies to a family.", "خيمتان، وشخص يحمل صندوق مؤن إلى عائلة."),
  study: s("A lantern on a pile of books, with three people around it.", "فانوس على كومة كتب، وحوله ثلاثة أشخاص."),
  circle: s("A teacher and five pupils in a circle around an open book on a stand.", "معلّم وخمسة طلاب في حلقة حول كتاب مفتوح على حامل."),
};

export type Story = { figure: FigureName; title: Text; meta: (Text | string)[]; detail: Text; href?: string; shows: Text };

const role: Story[] = roles.map((item) => ({ figure: item.figure, title: item.role, meta: [item.org, item.dates], detail: item.summary, shows: shows[item.figure]! }));
const told: Story[] = community.flatMap((group) => group.items.map((item) => ({ figure: item.figure, title: item.title, meta: [item.dates], detail: item.detail, href: item.href, shows: shows[item.figure]! })));

/** Internships first, then the community entries, in page order. */
export const stories = [...role, ...told];
export const roleStories = role.map((_, index) => index);
export const communityStories = told.map((_, index) => role.length + index);
/** Where each community group starts within `communityStories`. */
export const groupStarts = community.map((_, index) => community.slice(0, index).reduce((sum, group) => sum + group.items.length, 0));
