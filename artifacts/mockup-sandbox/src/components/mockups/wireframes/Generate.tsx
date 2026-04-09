import { useState } from 'react';
import { 
  Sparkles, 
  LayoutDashboard, 
  PenSquare, 
  Users, 
  CalendarDays, 
  Settings, 
  ChevronRight, 
  X, 
  Check, 
  ThumbsUp, 
  MessageSquare, 
  Repeat2, 
  Send, 
  Globe2,
  Bookmark,
  Heart,
  Lightbulb
} from 'lucide-react';

export function Generate() {
  const [topic, setTopic] = useState("The future of remote work and distributed teams");
  const [postType, setPostType] = useState("Thought Leadership");
  const [tone, setTone] = useState(50); // 0-100 slider
  const [isGenerating, setIsGenerating] = useState(false);

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] font-sans overflow-hidden">
      {/* SIDEBAR */}
      <aside className="w-[220px] bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="h-14 flex items-center px-4 border-b border-slate-200 gap-2">
          <div className="w-8 h-8 rounded bg-[#0077b5] flex items-center justify-center text-white shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-900 text-sm truncate">LinkedIn Growth AI</span>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <SidebarItem icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" />
          <SidebarItem icon={<PenSquare className="w-4 h-4" />} label="Generate" active />
          <SidebarItem icon={<Users className="w-4 h-4" />} label="Personas" />
          <SidebarItem icon={<CalendarDays className="w-4 h-4" />} label="Schedule" />
          <SidebarItem icon={<Settings className="w-4 h-4" />} label="Settings" />
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-medium text-xs shrink-0">
              JS
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-slate-900 truncate">Jane Smith</span>
              <span className="text-xs text-slate-500 truncate">Pro Plan</span>
            </div>
          </div>
          <div className="bg-slate-50 rounded-md p-2 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Usage</span>
            <span className="text-xs font-semibold text-slate-700">42 / 100 posts</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* TOP HEADER BAR */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center text-sm">
            <span className="text-slate-500">Content</span>
            <ChevronRight className="w-4 h-4 text-slate-400 mx-1" />
            <span className="font-semibold text-slate-900">Generate Content</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-full pl-3 pr-1 py-1">
              <span className="text-xs text-slate-600 mr-2">Writing as: <span className="font-medium text-slate-900">Marketing Mike</span></span>
              <button className="p-1 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
                <X className="w-3 h-3" />
              </button>
            </div>
            <a href="#" className="text-xs font-medium text-[#0077b5] hover:underline">Change</a>
          </div>
        </header>

        {/* PAGE CONTENT: TWO-COLUMN SPLIT */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full grid grid-cols-[420px_1fr] gap-6 p-6 max-w-[1400px] mx-auto">
            
            {/* LEFT PANEL — "Content Setup" */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col gap-6 shadow-sm overflow-y-auto">
              
              {/* PERSONA */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Persona</label>
                <div className="border border-slate-200 rounded-lg p-3 flex items-center justify-between hover:border-slate-300 transition-colors cursor-pointer bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#0077b5] text-white flex items-center justify-center font-semibold text-sm">
                      MM
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">Marketing Mike</div>
                      <div className="text-xs text-slate-500">Professional • Insightful</div>
                    </div>
                  </div>
                  <Check className="w-5 h-5 text-[#0077b5]" />
                </div>
                <button className="text-xs text-slate-500 hover:text-slate-700 font-medium text-left flex items-center w-fit">
                  Change persona <ChevronRight className="w-3 h-3 ml-1" />
                </button>
              </div>

              {/* TOPIC */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Topic</label>
                <textarea 
                  rows={4}
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077b5]/20 focus:border-[#0077b5] resize-none"
                  placeholder="What do you want to write about? Be specific — e.g. 'Why async communication beats Zoom for remote teams'"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>

              {/* POST TYPE */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Post Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <PostTypeButton 
                    label="Thought Leadership" 
                    selected={postType === "Thought Leadership"} 
                    onClick={() => setPostType("Thought Leadership")} 
                  />
                  <PostTypeButton 
                    label="How-To Guide" 
                    selected={postType === "How-To Guide"} 
                    onClick={() => setPostType("How-To Guide")} 
                  />
                  <PostTypeButton 
                    label="Personal Story" 
                    selected={postType === "Personal Story"} 
                    onClick={() => setPostType("Personal Story")} 
                  />
                  <PostTypeButton 
                    label="Industry News" 
                    selected={postType === "Industry News"} 
                    onClick={() => setPostType("Industry News")} 
                  />
                </div>
              </div>

              {/* TONE */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tone</label>
                  <span className="text-xs font-medium text-[#0077b5]">
                    {tone < 33 ? 'Professional' : tone > 66 ? 'Conversational' : 'Balanced'}
                  </span>
                </div>
                <div className="px-1 py-4">
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={tone}
                    onChange={(e) => setTone(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0077b5]"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-2 font-medium">
                    <span>Professional</span>
                    <span>Conversational</span>
                  </div>
                </div>
              </div>

              {/* GENERATE BUTTON */}
              <div className="mt-auto pt-4 flex flex-col gap-2">
                <button 
                  className="w-full bg-[#0077b5] hover:bg-[#006097] text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                  onClick={() => setIsGenerating(true)}
                >
                  <Sparkles className="w-4 h-4" />
                  Generate 3 Variations
                </button>
                <div className="text-center text-xs text-slate-500">
                  ~15 seconds · 3 AI variations
                </div>
              </div>

            </div>

            {/* RIGHT PANEL — "LinkedIn Preview" */}
            <div className="flex flex-col gap-4 overflow-hidden">
              <div className="flex items-center justify-between shrink-0">
                <h2 className="font-bold text-slate-900">3 Variations</h2>
                <button className="text-sm font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors">
                  <Repeat2 className="w-4 h-4" /> Regenerate All
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 space-y-6 pb-20 custom-scrollbar">
                
                <VariationCard 
                  number={1} 
                  reach="High" 
                  excerpt={<>
                    The office isn't dead, but the 9-to-5 synchronous work model is on life support.<br/><br/>
                    After analyzing 50+ successful distributed teams, I've noticed one glaring commonality: They don't try to replicate the physical office online.<br/><br/>
                    Instead, they embrace asynchronous communication. Here's why async beats Zoom fatigue every time:
                  </>}
                />

                <VariationCard 
                  number={2} 
                  reach="Medium" 
                  excerpt={<>
                    Stop trying to recreate the office on Zoom.<br/><br/>
                    The most successful remote teams I've seen over the last 3 years all have one thing in common: they've mastered async communication.<br/><br/>
                    If you're still relying on back-to-back video calls to get alignment, you're missing the true leverage of distributed work.
                  </>}
                />

                <VariationCard 
                  number={3} 
                  reach="High" 
                  excerpt={<>
                    Controversial take: If your remote team spends more than 2 hours a day on Zoom, you're doing distributed work wrong.<br/><br/>
                    The beauty of remote work isn't just location independence. It's time independence. When we force everyone to be online at the exact same time, we lose the biggest advantage of hiring globally.
                  </>}
                />

              </div>
            </div>

          </div>
        </div>
      </main>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}

function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-r-md rounded-l-sm transition-colors text-sm ${
      active 
        ? 'bg-blue-50 text-blue-700 font-semibold border-l-4 border-l-[#0077b5] pl-2' 
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-4 border-transparent pl-2'
    }`}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

function PostTypeButton({ label, selected, onClick }: { label: string, selected: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`py-2 px-3 text-sm rounded-lg border text-center transition-all ${
        selected 
          ? 'border-[#0077b5] bg-blue-50/50 text-[#0077b5] font-medium' 
          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300'
      }`}
    >
      {label}
    </button>
  );
}

function VariationCard({ number, reach, excerpt }: { number: number, reach: string, excerpt: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      {/* CARD TOP INFO */}
      <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Variation {number}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Est. Reach</span>
          <div className="flex items-center gap-1.5 bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-medium border border-green-100">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
            {reach}
          </div>
        </div>
      </div>

      {/* LINKEDIN MOCK */}
      <div className="p-5 flex-1">
        {/* Post Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-3">
            <div className="w-12 h-12 rounded-full bg-[#0077b5] text-white flex items-center justify-center font-bold text-lg shrink-0">
              MM
            </div>
            <div>
              <div className="font-semibold text-slate-900 leading-tight">Marketing Mike</div>
              <div className="text-xs text-slate-500 mt-0.5 w-48 truncate">Senior Marketing Manager | Entrepreneur | B2B Growth</div>
              <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                now • <Globe2 className="w-3 h-3" />
              </div>
            </div>
          </div>
          <button className="text-slate-400 hover:text-slate-600 p-1">
            <Bookmark className="w-5 h-5" />
          </button>
        </div>

        {/* Post Body */}
        <div className="text-sm text-slate-800 leading-relaxed mb-4">
          {excerpt}
          <span className="text-slate-500 hover:text-[#0077b5] hover:underline cursor-pointer ml-1">...see more</span>
        </div>

        {/* Engagement Row */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
          <div className="flex items-center">
            <div className="flex -space-x-1">
              <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center border border-white z-20">
                <ThumbsUp className="w-2.5 h-2.5 text-white fill-current" />
              </div>
              <div className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center border border-white z-10">
                <Heart className="w-2.5 h-2.5 text-white fill-current" />
              </div>
              <div className="w-4 h-4 rounded-full bg-yellow-500 flex items-center justify-center border border-white z-0">
                <Lightbulb className="w-2 h-2 text-white fill-current" />
              </div>
            </div>
            <span className="text-xs text-slate-500 ml-1.5">312</span>
          </div>
          <div className="text-xs text-slate-500">
            47 comments • 89 reposts
          </div>
        </div>

        {/* LinkedIn Actions */}
        <div className="flex items-center justify-between text-slate-500 font-semibold text-sm pt-1">
          <button className="flex items-center gap-2 hover:bg-slate-100 py-2 px-4 rounded transition-colors flex-1 justify-center">
            <ThumbsUp className="w-5 h-5" /> Like
          </button>
          <button className="flex items-center gap-2 hover:bg-slate-100 py-2 px-4 rounded transition-colors flex-1 justify-center">
            <MessageSquare className="w-5 h-5" /> Comment
          </button>
          <button className="flex items-center gap-2 hover:bg-slate-100 py-2 px-4 rounded transition-colors flex-1 justify-center">
            <Repeat2 className="w-5 h-5" /> Repost
          </button>
          <button className="flex items-center gap-2 hover:bg-slate-100 py-2 px-4 rounded transition-colors flex-1 justify-center">
            <Send className="w-5 h-5" /> Send
          </button>
        </div>
      </div>

      {/* APP ACTIONS */}
      <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center gap-3">
        <button className="flex-1 bg-[#0077b5] hover:bg-[#006097] text-white font-semibold py-2.5 rounded-lg transition-colors text-sm">
          Publish Now
        </button>
        <button className="flex-1 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-semibold py-2.5 rounded-lg transition-colors text-sm">
          Schedule
        </button>
        <button className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm">
          Edit
        </button>
      </div>
    </div>
  );
}
