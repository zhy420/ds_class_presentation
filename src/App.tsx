import React, { useMemo, useRef, useState } from 'react';
import { Compass } from '@phosphor-icons/react';
import { KnowledgeGraph } from './components/KnowledgeGraph';
import { TreeSidebar } from './components/TreeSidebar';
import { WorkbenchView } from './components/WorkbenchView';
import { CHAPTERS, TOPICS, getChapterPairRelations, type TopicNode } from './data/catalog';

export const App: React.FC = () => {
  // Default: only CH.02 (containing the sample node) starts expanded so the canvas stays ultra-clean
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    ch02: true,
    ch03: false,
    ch04: false,
    ch06: false,
  });
  const [selectedTopicId, setSelectedTopicId] = useState<string>('ch02-doubly-circular-list');
  const [hoveredTopicId, setHoveredTopicId] = useState<string | null>(null);
  const [openTopic, setOpenTopic] = useState<TopicNode | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const pairRelations = useMemo(() => getChapterPairRelations(), []);
  const chapterNameMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of CHAPTERS) m.set(c.id, `CH.${c.number} ${c.title}`);
    return m;
  }, []);

  const flashNotice = (msg: string) => {
    setSyncNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setSyncNotice(null), 3200);
  };

  /**
   * Smart chapter toggle:
   * - Collapsing a chapter folds only that chapter.
   * - Expanding a chapter checks if it has strong-coupled partner chapters (>= SYNC_EXPAND_THRESHOLD links):
   *   if so, automatically sync-expands those strongly coupled chapters together!
   * - Weakly coupled chapters (< threshold) stay independent and only reveal node-to-node links when both are open.
   */
  const handleToggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => {
      const willExpand = !prev[chapterId];
      const next: Record<string, boolean> = { ...prev, [chapterId]: willExpand };

      if (willExpand) {
        const syncedPartners: string[] = [];
        for (const rel of pairRelations) {
          if (!rel.isStrong) continue;
          const partner = rel.a === chapterId ? rel.b : rel.b === chapterId ? rel.a : null;
          if (partner && !next[partner]) {
            next[partner] = true;
            syncedPartners.push(`${chapterNameMap.get(partner) ?? partner} (${rel.links.length}条关联)`);
          }
        }
        if (syncedPartners.length > 0) {
          flashNotice(
            `检测到强关联，已同步展开 ${syncedPartners.join('、')}`
          );
        }
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    const next: Record<string, boolean> = {};
    for (const c of CHAPTERS) {
      if (c.status === 'active') next[c.id] = true;
    }
    setExpandedChapters(next);
  };

  const handleCollapseAll = () => {
    const next: Record<string, boolean> = {};
    for (const c of CHAPTERS) {
      if (c.status === 'active') next[c.id] = false;
    }
    setExpandedChapters(next);
  };

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#F8F9FB] text-[#0F172A]">
      {/* Global Single-Line Navigation Header */}
      {!openTopic && (
        <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] text-white">
              <Compass size={18} weight="duotone" />
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-base font-semibold tracking-tight text-slate-900">
                DS·Atlas
              </span>
              <span className="text-xs font-medium text-slate-500">
                《数据结构》课堂展示知识图谱平台
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-4 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-1.5 text-xs text-slate-600 md:flex">
              <span>
                已收录章节 <strong className="font-mono text-slate-900">04</strong>
              </span>
              <span className="h-3 w-px bg-slate-200" />
              <span>
                课堂展示节点 <strong className="font-mono text-[#1D4ED8]">{TOPICS.length}</strong>
              </span>
              <span className="h-3 w-px bg-slate-200" />
              <span>代码 · PPT · 交互网页全量接入</span>
            </div>
          </div>
        </header>
      )}

      {/* Main View Area */}
      <main className="min-h-0 flex-1 overflow-hidden">
        {openTopic ? (
          <WorkbenchView topic={openTopic} onBack={() => setOpenTopic(null)} />
        ) : (
          <div className="flex h-full w-full overflow-hidden">
            <KnowledgeGraph
              expandedChapters={expandedChapters}
              selectedTopicId={selectedTopicId}
              hoveredTopicId={hoveredTopicId}
              syncNotice={syncNotice}
              onToggleChapter={handleToggleChapter}
              onExpandAll={handleExpandAll}
              onCollapseAll={handleCollapseAll}
              onSelectTopic={setSelectedTopicId}
              onHoverTopic={setHoveredTopicId}
              onOpenTopic={setOpenTopic}
            />
            <TreeSidebar
              expandedChapters={expandedChapters}
              selectedTopicId={selectedTopicId}
              hoveredTopicId={hoveredTopicId}
              onToggleChapter={handleToggleChapter}
              onSelectTopic={setSelectedTopicId}
              onHoverTopic={setHoveredTopicId}
              onOpenTopic={setOpenTopic}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
