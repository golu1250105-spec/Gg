import { useState } from 'react';
import {
  BookOpenCheck,
  Calendar,
  FileText,
  Flame,
  FolderHeart,
  Image as ImageIcon,
  LayoutGrid,
  Radar,
  Sparkles,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { CrossToolDraft, ToolId } from './types';
import { TrendingRadar } from './components/tools/TrendingRadar';
import { ViralTopicFinder } from './components/tools/ViralTopicFinder';
import { CompetitorAnalyzer } from './components/tools/CompetitorAnalyzer';
import { TitleGenerator } from './components/tools/TitleGenerator';
import { ScriptGenerator } from './components/tools/ScriptGenerator';
import { SeoGenerator } from './components/tools/SeoGenerator';
import { ThumbnailStudio } from './components/tools/ThumbnailStudio';
import { ContentPlanner } from './components/tools/ContentPlanner';
import { VideoResearch } from './components/tools/VideoResearch';
import { PersonalLibrary } from './components/tools/PersonalLibrary';

interface NavToolItem {
  id: ToolId;
  label: string;
  shortLabel: string;
  group: 'Discover' | 'Create' | 'Optimize & Plan' | 'Archive';
  icon: typeof Radar;
}

const TOOLS: NavToolItem[] = [
  { id: 'radar', label: 'Trending Radar', shortLabel: 'Radar', group: 'Discover', icon: Radar },
  { id: 'viral', label: 'Viral Topic Finder', shortLabel: 'Topics', group: 'Discover', icon: Flame },
  {
    id: 'competitor',
    label: 'Competitor Analyzer',
    shortLabel: 'Analyze',
    group: 'Discover',
    icon: Users,
  },
  { id: 'research', label: 'Video Research', shortLabel: 'Research', group: 'Discover', icon: BookOpenCheck },
  { id: 'titles', label: 'Title Generator', shortLabel: 'Titles', group: 'Create', icon: Sparkles },
  { id: 'script', label: 'Script Generator', shortLabel: 'Script', group: 'Create', icon: FileText },
  {
    id: 'thumbnail',
    label: 'Thumbnail Studio',
    shortLabel: 'Thumbs',
    group: 'Create',
    icon: ImageIcon,
  },
  { id: 'seo', label: 'SEO Generator', shortLabel: 'SEO', group: 'Optimize & Plan', icon: Tags },
  {
    id: 'planner',
    label: 'Content Planner',
    shortLabel: 'Planner',
    group: 'Optimize & Plan',
    icon: Calendar,
  },
  {
    id: 'library',
    label: 'Personal Library',
    shortLabel: 'Library',
    group: 'Archive',
    icon: FolderHeart,
  },
];

const GROUPS: Array<NavToolItem['group']> = ['Discover', 'Create', 'Optimize & Plan', 'Archive'];
const MOBILE_PRIMARY_IDS: ToolId[] = ['radar', 'viral', 'script', 'library'];

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('radar');
  const [visitedTools, setVisitedTools] = useState<Set<ToolId>>(() => new Set(['radar']));
  const [draft, setDraft] = useState<CrossToolDraft | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const navigateTo = (tool: ToolId, nextDraft?: CrossToolDraft) => {
    if (nextDraft) {
      setDraft({ ...nextDraft });
    }
    setVisitedTools((prev) => {
      const next = new Set(prev);
      next.add(tool);
      return next;
    });
    setActiveTool(tool);
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentToolMeta = TOOLS.find((t) => t.id === activeTool) ?? TOOLS[0];

  return (
    <div className="min-h-screen bg-[#050508] text-slate-100 flex flex-col lg:flex-row relative">
      {/* Subtle top purple-blue ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_75%_55%_at_55%_0%,rgba(124,58,237,0.14),rgba(37,99,235,0.08)_50%,transparent_100%)] z-0"
      />

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-[#080910]/95 backdrop-blur-md border-r border-white/[0.08]">
        <div className="h-14 px-5 flex items-center border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => navigateTo('radar')}
            className="font-display text-base font-extrabold tracking-tight bg-gradient-to-r from-white via-violet-200 to-blue-300 bg-clip-text text-transparent whitespace-nowrap shrink-0 cursor-pointer"
          >
            SONU CREATOR AI
          </button>
        </div>

        <nav aria-label="Creator tools" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {GROUPS.map((group) => (
            <div key={group} className="space-y-1">
              <p className="px-3 pb-1 text-[11px] font-medium text-slate-500 tracking-wide">
                {group}
              </p>
              {TOOLS.filter((t) => t.group === group).map((tool) => {
                const Icon = tool.icon;
                const isActive = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => navigateTo(tool.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-violet-600/25 to-blue-600/20 text-white border border-violet-500/35'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-violet-300' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/[0.08]">
          <p className="text-xs text-slate-500">Personal YouTube Growth Studio</p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen relative z-10">
        {/* Sticky Top Bar (compact on mobile to satisfy <=15% sticky height cap) */}
        <header className="sticky top-0 z-20 h-12 lg:h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8 bg-[#050508]/85 backdrop-blur-md border-b border-white/[0.08]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="lg:hidden font-display text-sm font-extrabold tracking-tight bg-gradient-to-r from-white via-violet-200 to-blue-300 bg-clip-text text-transparent whitespace-nowrap shrink-0">
              SONU CREATOR AI
            </span>
            <span className="hidden lg:inline text-sm font-medium text-slate-400 whitespace-nowrap shrink-0">
              Workspace
            </span>
            <span aria-hidden="true" className="text-slate-600">
              /
            </span>
            <h1 className="text-sm font-semibold text-white truncate">
              {currentToolMeta.label}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('library')}
              className="min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Library
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
          <motion.div
            key={activeTool}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-6xl mx-auto"
          >
            {visitedTools.has('radar') && (
              <div className={activeTool === 'radar' ? 'block' : 'hidden'}>
                <TrendingRadar onNavigate={navigateTo} />
              </div>
            )}
            {visitedTools.has('viral') && (
              <div className={activeTool === 'viral' ? 'block' : 'hidden'}>
                <ViralTopicFinder onNavigate={navigateTo} />
              </div>
            )}
            {visitedTools.has('competitor') && (
              <div className={activeTool === 'competitor' ? 'block' : 'hidden'}>
                <CompetitorAnalyzer onNavigate={navigateTo} />
              </div>
            )}
            {visitedTools.has('titles') && (
              <div className={activeTool === 'titles' ? 'block' : 'hidden'}>
                <TitleGenerator draft={draft} onNavigate={navigateTo} />
              </div>
            )}
            {visitedTools.has('script') && (
              <div className={activeTool === 'script' ? 'block' : 'hidden'}>
                <ScriptGenerator draft={draft} onNavigate={navigateTo} />
              </div>
            )}
            {visitedTools.has('seo') && (
              <div className={activeTool === 'seo' ? 'block' : 'hidden'}>
                <SeoGenerator draft={draft} />
              </div>
            )}
            {visitedTools.has('thumbnail') && (
              <div className={activeTool === 'thumbnail' ? 'block' : 'hidden'}>
                <ThumbnailStudio draft={draft} />
              </div>
            )}
            {visitedTools.has('planner') && (
              <div className={activeTool === 'planner' ? 'block' : 'hidden'}>
                <ContentPlanner onNavigate={navigateTo} />
              </div>
            )}
            {visitedTools.has('research') && (
              <div className={activeTool === 'research' ? 'block' : 'hidden'}>
                <VideoResearch draft={draft} onNavigate={navigateTo} />
              </div>
            )}
            {visitedTools.has('library') && (
              <div className={activeTool === 'library' ? 'block' : 'hidden'}>
                <PersonalLibrary />
              </div>
            )}
          </motion.div>
        </main>
      </div>

      {/* Android / Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#080910]/95 backdrop-blur-md border-t border-white/[0.08] pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {MOBILE_PRIMARY_IDS.map((id) => {
            const tool = TOOLS.find((t) => t.id === id)!;
            const Icon = tool.icon;
            const isActive = activeTool === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTo(id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  isActive ? 'text-violet-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {tool.shortLabel}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              !MOBILE_PRIMARY_IDS.includes(activeTool)
                ? 'text-violet-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
              Tools
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Bottom Sheet Drawer for All 10 Tools */}
      {mobileDrawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#0B0C14] border-t border-white/15 p-5 pb-8 max-h-[82vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-white/20 mx-auto" />
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">All Creator Tools</h2>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 cursor-pointer"
                aria-label="Close tools drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {TOOLS.map((tool) => {
                const Icon = tool.icon;
                const isActive = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => navigateTo(tool.id)}
                    className={`min-h-[52px] px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-left border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-violet-600/30 to-blue-600/20 border-violet-400/50 text-white'
                        : 'bg-[#050508] border-white/[0.08] text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-violet-300" />
                    <span className="text-xs font-medium truncate">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
