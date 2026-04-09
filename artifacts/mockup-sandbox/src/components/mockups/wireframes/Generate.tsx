import { useState } from 'react';
import { 
  LayoutDashboard, 
  PenTool, 
  Users, 
  Calendar, 
  Settings, 
  Sparkles,
  Zap,
  Globe,
  Star,
  ThumbsUp,
  MessageSquare,
  Repeat2,
  Send,
  Clock,
  Edit3,
  X,
  BarChart2,
  MoreHorizontal
} from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: PenTool, label: "Generate", active: true },
  { icon: Users, label: "Personas" },
  { icon: Calendar, label: "Posts" },
  { icon: Settings, label: "Settings" },
];

const variations = [
  {
    badge: "Variation 1",
    reach: "High",
    reachColor: "text-emerald-600",
    barColor: "bg-emerald-500",
    barWidth: "w-[85%]",
    badgeBg: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
    reactions: 312,
    comments: 47,
    reposts: 89,
    text: `Remote work isn't the future anymore. It's the present.\n\nBut most companies are still managing their teams like it's 2019.\n\nHere are 3 fundamental shifts every leader needs to make to build a high-performing distributed team: 👇`,
  },
  {
    badge: "Variation 2",
    reach: "Medium",
    reachColor: "text-amber-600",
    barColor: "bg-amber-500",
    barWidth: "w-[58%]",
    badgeBg: "bg-slate-100 text-slate-600 ring-slate-500/10",
    reactions: 158,
    comments: 29,
    reposts: 44,
    text: `Unpopular opinion: "Return to Office" mandates aren't about collaboration. They're about control.\n\nI've been working fully remote for 5 years, and my productivity has never been higher.\n\nLet's talk about the real reason executives are pushing RTO...`,
  },
  {
    badge: "Variation 3",
    reach: "High",
    reachColor: "text-emerald-600",
    barColor: "bg-emerald-500",
    barWidth: "w-[74%]",
    badgeBg: "bg-slate-100 text-slate-600 ring-slate-500/10",
    reactions: 274,
    comments: 38,
    reposts: 71,
    text: `Just finished reading a fascinating report on the state of remote work in 2024. 📈\n\nKey takeaway: Async communication is the new superpower. If you're still relying on back-to-back Zoom calls, you're falling behind.\n\nHow is your team handling async workflows?`,
  },
];

function LinkedInPostCard({ variation, index }: { variation: typeof variations[0]; index: number }) {
  const avatarColors = ["bg-yellow-400", "bg-sky-400", "bg-rose-400"];
  const initials = ["MM", "MM", "MM"];

  return (
    <div className="flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden hover:shadow-md transition-shadow">

      {/* Variation badge + reach bar */}
      <div className="px-4 pt-3 pb-2 border-b border-slate-100 flex items-center justify-between">
        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ring-1 ring-inset ${variation.badgeBg}`}>
          {variation.badge}
        </span>
        <div className="flex items-center gap-2">
          <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
          <div className="flex items-center gap-1.5 w-24">
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full ${variation.barColor} ${variation.barWidth} rounded-full`} />
            </div>
            <span className={`text-xs font-semibold ${variation.reachColor}`}>{variation.reach}</span>
          </div>
        </div>
      </div>

      {/* LinkedIn Post Preview */}
      <div className="p-4 flex-1 flex flex-col">

        {/* Post Header — matches the screenshot exactly */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className={`w-12 h-12 rounded-full ${avatarColors[index]} flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm`}>
              {initials[index]}
            </div>
            {/* Name + headline + time */}
            <div className="min-w-0">
              <p className="font-semibold text-slate-900 text-sm leading-tight">Marketing Mike</p>
              <p className="text-xs text-slate-500 leading-snug mt-0.5 truncate max-w-[160px]">
                Senior Marketing Manager | Entrepreneur |...
              </p>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-xs text-slate-400">now</span>
                <Globe className="w-3 h-3 text-slate-400" />
              </div>
            </div>
          </div>
          {/* Bookmark star — top right like LinkedIn */}
          <Star className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
        </div>

        {/* Post Content — truncated like LinkedIn */}
        <div className="flex-1">
          <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">
            {variation.text}
          </p>
          <p className="text-xs text-slate-500 mt-1">...</p>
          <button className="text-xs text-slate-500 font-semibold hover:text-slate-700 mt-0.5">...see more</button>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100 mt-3 pt-2.5">
          {/* Engagement row — exactly like LinkedIn */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1">
              {/* Reaction emojis row */}
              <span className="flex -space-x-0.5">
                <span className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center text-[9px]">👍</span>
                <span className="w-4 h-4 rounded-full bg-yellow-400 flex items-center justify-center text-[9px]">💛</span>
                <span className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-[9px]">❤️</span>
              </span>
              <span className="ml-1">{variation.reactions} reactions</span>
            </div>
            <div className="flex items-center gap-3">
              <span>{variation.comments} comments</span>
              <span>{variation.reposts} reposts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-4 pb-4 pt-1 flex flex-col gap-2">
        <button className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors">
          <Send className="w-3.5 h-3.5" /> Publish Now
        </button>
        <div className="grid grid-cols-3 gap-1.5">
          <button className="flex items-center justify-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm border border-slate-200 hover:bg-slate-50">
            <Clock className="w-3 h-3" /> Schedule
          </button>
          <button className="flex items-center justify-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm border border-slate-200 hover:bg-slate-50">
            <Edit3 className="w-3 h-3" /> Edit
          </button>
          <button className="flex items-center justify-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm border border-slate-200 hover:bg-slate-50">
            <MoreHorizontal className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function Generate() {
  const [topic, setTopic] = useState("The future of remote work...");

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] font-sans antialiased overflow-hidden">

      {/* Sidebar */}
      <aside className="w-[220px] flex-shrink-0 bg-[#0f172a] flex flex-col justify-between text-slate-300 h-full">
        <div>
          <div className="flex items-center gap-2 px-5 py-5 border-b border-slate-800">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-white tracking-tight">LinkedIn Growth AI</span>
          </div>
          <nav className="px-3 py-5 space-y-1">
            {navItems.map((item) => (
              <a key={item.label} href="#"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  item.active
                    ? "bg-indigo-600 text-white"
                    : "hover:bg-slate-800 hover:text-white"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-800 cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-xs font-bold text-slate-900">AJ</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">Alex Johnson</p>
              <p className="text-xs text-slate-400">Pro Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto">
        <div className="px-10 py-8 w-full max-w-[1100px] mx-auto space-y-8">

          {/* Hero */}
          <div className="text-center space-y-2 pt-2">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
              What will you <span className="text-indigo-600">write</span> today?
            </h1>
            <p className="text-slate-500 text-base">Your AI content studio — powered by your unique voice</p>
          </div>

          {/* Input area */}
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="flex justify-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-100 pl-3 pr-2 py-1">
                <span className="text-xs font-medium text-indigo-700">Writing as: <span className="font-bold">Marketing Mike</span></span>
                <button className="p-0.5 rounded-full hover:bg-indigo-100 text-indigo-400"><X className="w-3 h-3" /></button>
                <span className="text-indigo-200">|</span>
                <button className="text-xs font-semibold text-indigo-600 px-1.5 py-0.5 rounded-full hover:bg-indigo-100">Change</button>
              </div>
            </div>

            <div className="flex items-center w-full bg-white rounded-full shadow-md border border-slate-200 p-1.5 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-300">
              <div className="pl-4 text-indigo-500"><Sparkles className="w-4 h-4" /></div>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Try 'The future of remote work...'"
                className="flex-1 bg-transparent border-none text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm py-2.5 px-3"
              />
              <button className="flex items-center gap-1.5 bg-indigo-600 text-white rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-indigo-700 transition-colors">
                Generate <Zap className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {["💡 Thought Leadership", "📖 How-To Guide", "✨ Personal Story"].map(chip => (
                <button key={chip} className="rounded-full bg-white border border-slate-200 px-3.5 py-1 text-xs font-medium text-slate-600 shadow-sm hover:border-slate-300">
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Results */}
          <div className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">3</span>
                Variations — pick your favorite
              </h2>
              <button className="text-xs font-semibold text-indigo-600 flex items-center gap-1">
                Regenerate All <Sparkles className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-5">
              {variations.map((v, i) => (
                <LinkedInPostCard key={i} variation={v} index={i} />
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
