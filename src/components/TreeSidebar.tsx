import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CaretDown,
  CaretRight,
  MagnifyingGlass,
  TreeStructure,
} from '@phosphor-icons/react';
import { CHAPTERS, TOPICS, type TopicNode } from '../data/catalog';

interface TreeSidebarProps {
  expandedChapters: Record<string, boolean>;
  selectedTopicId: string;
  hoveredTopicId: string | null;
  onToggleChapter: (chapterId: string) => void;
  onSelectTopic: (id: string) => void;
  onHoverTopic: (id: string | null) => void;
  onOpenTopic: (topic: TopicNode) => void;
}

export const TreeSidebar: React.FC<TreeSidebarProps> = ({
  expandedChapters,
  selectedTopicId,
  hoveredTopicId,
  onToggleChapter,
  onSelectTopic,
  onHoverTopic,
  onOpenTopic,
}) => {
  const [query, setQuery] = useState('');

  const activeChapters = useMemo(() => CHAPTERS.filter((c) => c.status === 'active'), []);
  const plannedChapters = useMemo(() => CHAPTERS.filter((c) => c.status === 'planned'), []);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOPICS;
    return TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.shortTitle.toLowerCase().includes(q) ||
        t.presenters.some((p) => p.toLowerCase().includes(q)) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <aside className="flex h-full w-[348px] shrink-0 flex-col border-l border-slate-200 bg-white">
      {/* Compact Tree Header */}
      <div className="border-b border-slate-200 px-5 py-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TreeStructure size={18} weight="duotone" className="text-[#1D4ED8]" />
            <h2 className="text-sm font-semibold tracking-tight text-slate-900">树状知识目录</h2>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600">
            {TOPICS.length} 课题
          </span>
        </div>

        {/* Search Filter */}
        <div className="relative mt-3">
          <MagnifyingGlass
            size={14}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索章节、课题或算法标签..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pr-3 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Pure Full-Height Scrollable Chapter Tree (Synced with Left Graph) */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <div className="space-y-2">
          {activeChapters.map((chap) => {
            const items = filteredTopics.filter((t) => t.chapterId === chap.id);
            if (query.trim() && items.length === 0) return null;
            const isOpen = query.trim() ? true : Boolean(expandedChapters[chap.id]);

            return (
              <div key={chap.id}>
                {/* Chapter Branch Header (Click syncs fold/expand with Left Graph) */}
                <button
                  type="button"
                  onClick={() => onToggleChapter(chap.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition-colors ${
                    isOpen ? 'bg-slate-50/90' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {isOpen ? (
                      <CaretDown size={13} weight="bold" className="text-[#1D4ED8]" />
                    ) : (
                      <CaretRight size={13} weight="bold" className="text-slate-400" />
                    )}
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        isOpen ? 'text-[#1D4ED8]' : 'text-slate-500'
                      }`}
                    >
                      CH.{chap.number}
                    </span>
                    <span className="text-[13px] font-semibold text-slate-800">{chap.title}</span>
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
                      isOpen
                        ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8]'
                        : 'text-slate-400'
                    }`}
                  >
                    {items.length}
                  </span>
                </button>

                {/* Chapter Leaf Nodes */}
                {isOpen && (
                  <div className="mt-0.5 ml-3.5 space-y-0.5 border-l border-slate-200 pl-2.5">
                    {items.map((topic) => {
                      const isSelected = topic.id === selectedTopicId;
                      const isHovered = topic.id === hoveredTopicId;

                      return (
                        <div
                          key={topic.id}
                          onMouseEnter={() => onHoverTopic(topic.id)}
                          onMouseLeave={() => onHoverTopic(null)}
                          onClick={() => {
                            onSelectTopic(topic.id);
                            if (topic.ready) onOpenTopic(topic);
                          }}
                          className={`group relative flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 transition-all ${
                            topic.ready && (isSelected || isHovered)
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : isSelected || isHovered
                                ? 'bg-slate-100/90 text-slate-900'
                                : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="pointer-events-none absolute top-1/2 -left-2.5 h-px w-2 bg-slate-200" />

                          <div className="min-w-0 flex-1 pr-2">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                  topic.ready ? 'bg-[#1D4ED8]' : 'bg-slate-400'
                                }`}
                              />
                              <span
                                className={`font-mono text-[10.5px] ${
                                  topic.ready ? 'font-semibold text-[#1D4ED8]' : 'text-slate-400'
                                }`}
                              >
                                {topic.code}
                              </span>
                              <span className="truncate text-[12.5px] font-medium">
                                {topic.shortTitle}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium transition-all ${
                              isSelected || isHovered
                                ? 'bg-[#1D4ED8] text-white opacity-100'
                                : 'text-slate-400 opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <ArrowRight size={12} weight="bold" />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Upcoming Planned Chapters */}
          {!query.trim() && (
            <div className="mt-3 border-t border-dashed border-slate-200 px-2 pt-3 pb-2">
              <div className="mb-1.5 text-[11px] font-medium text-slate-400">
                后续章节预留槽位
              </div>
              <div className="space-y-1">
                {plannedChapters.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-md border border-dashed border-slate-200/90 bg-slate-50/70 px-2.5 py-1 text-xs text-slate-400"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10.5px]">CH.{c.number}</span>
                      <span>{c.title}</span>
                    </div>
                    <span className="text-[10px]">待点亮</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
