import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowsInSimple,
  ArrowsOutSimple,
  GitBranch,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  PlayCircle,
} from '@phosphor-icons/react';
import {
  CHAPTERS,
  CROSS_LINKS,
  GRAPH_CENTER,
  TOPICS,
  getChapterPairRelations,
  type ChapterHub,
  type TopicNode,
} from '../data/catalog';

interface KnowledgeGraphProps {
  expandedChapters: Record<string, boolean>;
  selectedTopicId: string;
  hoveredTopicId: string | null;
  syncNotice: string | null;
  onToggleChapter: (chapterId: string) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onSelectTopic: (id: string) => void;
  onHoverTopic: (id: string | null) => void;
  onOpenTopic: (topic: TopicNode) => void;
}

function makeCurvedPath(x1: number, y1: number, x2: number, y2: number, bend = 0.2): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const cx1 = x1 + dx * 0.48;
  const cy1 = y1 + dy * 0.14 + dx * bend * 0.08;
  const cx2 = x2 - dx * 0.42;
  const cy2 = y2 - dy * 0.12 - dx * bend * 0.06;
  return `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
}

function makeCrossArc(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  curveBias = 1
): { path: string; mx: number; my: number } {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const offset = Math.min(72, dist * 0.14) * curveBias;
  const cx = mx - (dy / dist) * offset;
  const cy = my + (dx / dist) * offset;
  return {
    path: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`,
    mx: (x1 + 2 * cx + x2) / 4,
    my: (y1 + 2 * cy + y2) / 4,
  };
}

function estimateChipWidth(topic: TopicNode): number {
  const charUnits = topic.shortTitle.length * 13.5;
  return Math.max(152, Math.round(charUnits + 76));
}

/**
 * Dynamic non-overlapping layout for expanded chapter children.
 * Scales cleanly even when a chapter grows to 8-12 nodes (40+ nodes total across course):
 * - <= 6 items: clean single fanned column outward from hub
 * - > 6 items: tidy two-column staggered fan outward from hub
 */
function computeTopicPositions(
  chapters: ChapterHub[],
  topics: TopicNode[],
  expandedChapters: Record<string, boolean>
): Map<string, { x: number; y: number }> {
  const pos = new Map<string, { x: number; y: number }>();

  for (const chap of chapters) {
    if (!expandedChapters[chap.id]) continue;
    const list = topics.filter((t) => t.chapterId === chap.id);
    const n = list.length;
    if (n === 0) continue;

    const dir = chap.fanSide === 'left' ? -1 : 1;
    const useTwoCols = n > 6;

    if (!useTwoCols) {
      const gapY = n >= 5 ? 54 : 58;
      const startY = chap.y - ((n - 1) * gapY) / 2;
      list.forEach((topic, idx) => {
        const y = startY + idx * gapY;
        // Subtle outward curve so the fan feels organic and never cramped
        const norm = n > 1 ? (idx / (n - 1)) * 2 - 1 : 0; // -1..1
        const curveOut = (1 - norm * norm) * 26;
        const x = chap.x + dir * (225 + curveOut);
        pos.set(topic.id, { x, y });
      });
    } else {
      const col1Count = Math.ceil(n / 2);
      const col2Count = n - col1Count;
      const gapY = 54;
      list.forEach((topic, idx) => {
        const isSecondCol = idx >= col1Count;
        const colIdx = isSecondCol ? idx - col1Count : idx;
        const colTotal = isSecondCol ? col2Count : col1Count;
        const startY = chap.y - ((colTotal - 1) * gapY) / 2;
        const y = startY + colIdx * gapY;
        const x = chap.x + dir * (isSecondCol ? 415 : 225);
        pos.set(topic.id, { x, y });
      });
    }
  }

  return pos;
}

export const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({
  expandedChapters,
  selectedTopicId,
  hoveredTopicId,
  syncNotice,
  onToggleChapter,
  onExpandAll,
  onCollapseAll,
  onSelectTopic,
  onHoverTopic,
  onOpenTopic,
}) => {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showCrossLinks, setShowCrossLinks] = useState(true);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const chapterMap = useMemo(() => {
    const map = new Map<string, ChapterHub>();
    for (const c of CHAPTERS) map.set(c.id, c);
    return map;
  }, []);

  const topicMap = useMemo(() => {
    const map = new Map<string, TopicNode>();
    for (const t of TOPICS) map.set(t.id, t);
    return map;
  }, []);

  const pairRelations = useMemo(() => getChapterPairRelations(), []);

  const topicPositions = useMemo(
    () => computeTopicPositions(CHAPTERS, TOPICS, expandedChapters),
    [expandedChapters]
  );

  const visibleTopics = useMemo(
    () => TOPICS.filter((t) => Boolean(expandedChapters[t.chapterId])),
    [expandedChapters]
  );

  // Determine which cross-links are visible right now:
  // A node-to-node cross-link renders ONLY when BOTH endpoint chapters are expanded!
  const visibleNodeLinks = useMemo(() => {
    if (!showCrossLinks) return [];
    return CROSS_LINKS.filter((link) => {
      const a = topicMap.get(link.from);
      const b = topicMap.get(link.to);
      if (!a || !b) return false;
      return Boolean(expandedChapters[a.chapterId] && expandedChapters[b.chapterId]);
    });
  }, [showCrossLinks, expandedChapters, topicMap]);

  // Chapter-level relationship hints when at least one side of a pair is collapsed
  const collapsedPairHints = useMemo(() => {
    if (!showCrossLinks) return [];
    return pairRelations.filter(
      (rel) => !(expandedChapters[rel.a] && expandedChapters[rel.b])
    );
  }, [showCrossLinks, pairRelations, expandedChapters]);

  const relatedTopicIds = useMemo(() => {
    const set = new Set<string>();
    if (hoveredTopicId) {
      set.add(hoveredTopicId);
      for (const link of visibleNodeLinks) {
        if (link.from === hoveredTopicId) set.add(link.to);
        if (link.to === hoveredTopicId) set.add(link.from);
      }
    }
    return set;
  }, [hoveredTopicId, visibleNodeLinks]);

  const isDimmingActive = Boolean(hoveredTopicId);

  const activeChapterIds = useMemo(
    () => CHAPTERS.filter((c) => c.status === 'active').map((c) => c.id),
    []
  );
  const allExpanded = activeChapterIds.every((id) => Boolean(expandedChapters[id]));
  const expandedCount = activeChapterIds.filter((id) => Boolean(expandedChapters[id])).length;

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    setScale((prev) => Math.min(1.65, Math.max(0.62, Number((prev + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-graph-node="true"]')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const resetView = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  const countByChapter = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of TOPICS) {
      counts.set(t.chapterId, (counts.get(t.chapterId) ?? 0) + 1);
    }
    return counts;
  }, []);

  return (
    <div className="relative flex-1 h-full overflow-hidden canvas-dot-grid select-none">
      {/* Top-Left Floating Controls Strip */}
      <div className="pointer-events-none absolute top-4 left-5 z-10 flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-slate-200/90 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-xs backdrop-blur-xs">
          <span className="inline-block h-2 w-2 rounded-full bg-[#1D4ED8]" />
          <span>点击章节节点可折叠 / 展开</span>
          <span className="text-slate-300">|</span>
          <span className="font-mono text-slate-500">
            已展开 {expandedCount}/{activeChapterIds.length} 章 · 显示 {visibleTopics.length}/{TOPICS.length} 节点
          </span>
        </div>

        <button
          type="button"
          onClick={allExpanded ? onCollapseAll : onExpandAll}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
        >
          {allExpanded ? <ArrowsInSimple size={14} /> : <ArrowsOutSimple size={14} />}
          <span>{allExpanded ? '全部折叠' : '全部展开'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowCrossLinks((v) => !v)}
          className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all active:scale-[0.98] ${
            showCrossLinks
              ? 'border-[#1D4ED8]/30 bg-[#EFF6FF] text-[#1D4ED8]'
              : 'border-slate-200 bg-white/95 text-slate-600 hover:border-slate-300'
          }`}
        >
          <GitBranch size={14} weight="bold" />
          <span>跨章联系</span>
        </button>
      </div>

      {/* Sync-Expand Smart Notification Toast */}
      {syncNotice && (
        <div className="pointer-events-none absolute top-16 left-5 z-10">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#1D4ED8]/25 bg-[#EFF6FF]/95 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] shadow-xs backdrop-blur-xs">
            <GitBranch size={14} weight="bold" />
            <span>{syncNotice}</span>
          </div>
        </div>
      )}

      {/* Main Interactive SVG Graph */}
      <svg
        viewBox="0 0 1280 780"
        className={`h-full w-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <defs>
          <filter id="node-shadow" x="-15%" y="-20%" width="130%" height="150%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.06" />
          </filter>
          <filter id="cobalt-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="4" stdDeviation="7" floodColor="#1D4ED8" floodOpacity="0.18" />
          </filter>
        </defs>

        <g transform={`translate(${pan.x}, ${pan.y}) translate(640, 390) scale(${scale}) translate(-640, -390)`}>
          {/* Layer 1: Center -> Chapter Hub Edges */}
          {CHAPTERS.map((chap) => {
            const isPlanned = chap.status === 'planned';
            const isExpanded = Boolean(expandedChapters[chap.id]);
            const hoveredChap = hoveredTopicId ? topicMap.get(hoveredTopicId)?.chapterId : null;
            const isHighlighted = hoveredChap === chap.id || isExpanded;
            const dimmed = isDimmingActive && hoveredChap !== chap.id;
            return (
              <path
                key={`root-${chap.id}`}
                d={makeCurvedPath(GRAPH_CENTER.x, GRAPH_CENTER.y, chap.x, chap.y, 0.1)}
                fill="none"
                stroke={isHighlighted && !isPlanned ? '#1D4ED8' : isPlanned ? '#CBD5E1' : '#94A3B8'}
                strokeWidth={isExpanded ? 2.1 : isPlanned ? 1.2 : 1.45}
                strokeDasharray={isPlanned ? '5 5' : undefined}
                opacity={dimmed ? 0.18 : isPlanned ? 0.6 : isExpanded ? 0.88 : 0.65}
                className="transition-all duration-200"
              />
            );
          })}

          {/* Layer 2: Chapter-to-Chapter Summarized Relation Arcs (when >= 1 side is collapsed) */}
          {collapsedPairHints.map((rel) => {
            const ca = chapterMap.get(rel.a);
            const cb = chapterMap.get(rel.b);
            if (!ca || !cb) return null;
            const bias = rel.a === 'ch03' && rel.b === 'ch06' ? 0.9 : -0.9;
            const { path, mx, my } = makeCrossArc(ca.x, ca.y, cb.x, cb.y, bias);
            return (
              <g
                key={`chap-rel-${rel.a}-${rel.b}`}
                data-graph-node="true"
                onClick={() => {
                  if (!expandedChapters[rel.a]) onToggleChapter(rel.a);
                  if (!expandedChapters[rel.b]) onToggleChapter(rel.b);
                }}
                className="cursor-pointer"
                opacity={isDimmingActive ? 0.2 : 0.85}
              >
                <path
                  d={path}
                  fill="none"
                  stroke={rel.isStrong ? '#1D4ED8' : '#94A3B8'}
                  strokeWidth={rel.isStrong ? 1.6 : 1.2}
                  strokeDasharray={rel.isStrong ? '6 4' : '3 4'}
                />
                <g transform={`translate(${mx}, ${my})`}>
                  <rect
                    x={rel.isStrong ? -64 : -48}
                    y={-11}
                    width={rel.isStrong ? 128 : 96}
                    height={22}
                    rx={11}
                    fill={rel.isStrong ? '#EFF6FF' : '#FFFFFF'}
                    stroke={rel.isStrong ? '#BFDBFE' : '#CBD5E1'}
                    strokeWidth={1}
                  />
                  <text
                    textAnchor="middle"
                    dy="3.5"
                    fill={rel.isStrong ? '#1D4ED8' : '#64748B'}
                    fontSize="10"
                    fontWeight="600"
                  >
                    {rel.isStrong
                      ? `强关联 · ${rel.links.length}条 (同步展开)`
                      : `${rel.links.length} 条跨章联系`}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Layer 3: Expanded Chapter Hub -> Visible Topic Edges */}
          {visibleTopics.map((topic) => {
            const chap = chapterMap.get(topic.chapterId);
            const pos = topicPositions.get(topic.id);
            if (!chap || !pos) return null;
            const isSelected = topic.id === selectedTopicId;
            const isHovered = topic.id === hoveredTopicId;
            const dimmed = isDimmingActive && !relatedTopicIds.has(topic.id);

            return (
              <path
                key={`edge-${topic.id}`}
                d={makeCurvedPath(chap.x, chap.y, pos.x, pos.y, 0.14)}
                fill="none"
                stroke={isHovered || isSelected ? '#1D4ED8' : '#CBD5E1'}
                strokeWidth={isHovered || isSelected ? 2 : 1.35}
                opacity={dimmed ? 0.16 : 0.9}
                className="transition-all duration-200"
              />
            );
          })}

          {/* Layer 4: Node-to-Node Cross-Chapter Conceptual Curves (ONLY when both chapters expanded) */}
          {visibleNodeLinks.map((link, idx) => {
            const pa = topicPositions.get(link.from);
            const pb = topicPositions.get(link.to);
            if (!pa || !pb) return null;
            const bias = idx % 2 === 0 ? 1 : -0.85;
            const { path, mx, my } = makeCrossArc(pa.x, pa.y, pb.x, pb.y, bias);
            const isFocus =
              hoveredTopicId === link.from ||
              hoveredTopicId === link.to ||
              selectedTopicId === link.from ||
              selectedTopicId === link.to;
            const showLabel = hoveredTopicId === link.from || hoveredTopicId === link.to;
            return (
              <g key={`cross-${link.from}-${link.to}`}>
                <path
                  d={path}
                  fill="none"
                  stroke={isFocus ? '#1D4ED8' : '#64748B'}
                  strokeWidth={isFocus ? 1.7 : 1.15}
                  strokeDasharray="4 4"
                  opacity={isFocus ? 0.9 : isDimmingActive ? 0.12 : 0.45}
                  className="transition-all duration-200"
                />
                {showLabel && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x={-58}
                      y={-11}
                      width={116}
                      height={22}
                      rx={11}
                      fill="#EFF6FF"
                      stroke="#BFDBFE"
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      dy="4"
                      fill="#1D4ED8"
                      fontSize="10.5"
                      fontWeight="600"
                    >
                      {link.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Layer 5: Root Course Medallion */}
          <g transform={`translate(${GRAPH_CENTER.x}, ${GRAPH_CENTER.y})`}>
            <circle r={54} fill="#FFFFFF" stroke="#E2E8F0" strokeWidth={1.25} strokeDasharray="3 3" />
            <circle r={44} fill="#0F172A" filter="url(#node-shadow)" />
            <text textAnchor="middle" y={-2} fill="#FFFFFF" fontSize="15" fontWeight="600" letterSpacing="0.06em">
              {GRAPH_CENTER.title}
            </text>
            <text
              textAnchor="middle"
              y={15}
              fill="#94A3B8"
              fontSize="8.5"
              fontFamily="var(--font-mono)"
              letterSpacing="0.08em"
            >
              {GRAPH_CENTER.subtitle}
            </text>
          </g>

          {/* Layer 6: Chapter Hub Nodes (Clickable to Expand / Collapse) */}
          {CHAPTERS.map((chap) => {
            const isPlanned = chap.status === 'planned';
            const count = countByChapter.get(chap.id) ?? 0;
            const isExpanded = Boolean(expandedChapters[chap.id]);
            const hoveredChap = hoveredTopicId ? topicMap.get(hoveredTopicId)?.chapterId : null;
            const dimmed = isDimmingActive && hoveredChap !== chap.id && !isPlanned;

            if (isPlanned) {
              return (
                <g key={chap.id} transform={`translate(${chap.x}, ${chap.y})`}>
                  <rect
                    x={-76}
                    y={-21}
                    width={152}
                    height={42}
                    rx={10}
                    fill="#F8FAFC"
                    stroke="#CBD5E1"
                    strokeWidth={1.25}
                    strokeDasharray="4 3"
                  />
                  <g opacity={isDimmingActive ? 0.4 : 0.85}>
                    <text x={-60} y={-2} fill="#94A3B8" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="600">
                      CH.{chap.number}
                    </text>
                    <text x={-60} y={13} fill="#64748B" fontSize="12" fontWeight="500">
                      {chap.title}
                    </text>
                    <text x={62} y={5} textAnchor="end" fill="#94A3B8" fontSize="9.5">
                      待点亮
                    </text>
                  </g>
                </g>
              );
            }

            return (
              <g
                key={chap.id}
                transform={`translate(${chap.x}, ${chap.y})`}
                data-graph-node="true"
                onClick={() => onToggleChapter(chap.id)}
                className="cursor-pointer"
              >
                <rect
                  x={-94}
                  y={-26}
                  width={188}
                  height={52}
                  rx={12}
                  fill="#FFFFFF"
                  stroke={isExpanded ? '#1D4ED8' : dimmed ? '#E2E8F0' : '#CBD5E1'}
                  strokeWidth={isExpanded ? 1.85 : 1.25}
                  filter={isExpanded ? 'url(#cobalt-glow)' : 'url(#node-shadow)'}
                />
                <g opacity={dimmed ? 0.4 : 1} className="transition-opacity duration-200">
                  <text
                    x={-78}
                    y={-5}
                    fill={isExpanded ? '#1D4ED8' : '#64748B'}
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                    fontWeight="600"
                  >
                    CH.{chap.number}
                  </text>
                  <text x={-78} y={14} fill="#0F172A" fontSize="13.5" fontWeight="600">
                    {chap.title}
                  </text>

                  {/* Expand/Collapse + Count Pill */}
                  <rect
                    x={36}
                    y={-12}
                    width={46}
                    height={24}
                    rx={12}
                    fill={isExpanded ? '#EFF6FF' : '#F1F5F9'}
                  />
                  <text
                    x={59}
                    y={4}
                    textAnchor="middle"
                    fill={isExpanded ? '#1D4ED8' : '#475569'}
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                    fontWeight="600"
                  >
                    {isExpanded ? `− ${count}` : `+ ${count}`}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Layer 7: Visible Expanded Topic Nodes (all live & clickable into 3-in-1 Workbench) */}
          {visibleTopics.map((topic) => {
            const pos = topicPositions.get(topic.id);
            if (!pos) return null;
            const w = estimateChipWidth(topic);
            const h = 38;
            const isSelected = topic.id === selectedTopicId;
            const isHovered = topic.id === hoveredTopicId;
            const dimmed = isDimmingActive && !relatedTopicIds.has(topic.id);

            return (
              <g
                key={topic.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                data-graph-node="true"
                onMouseEnter={() => onHoverTopic(topic.id)}
                onMouseLeave={() => onHoverTopic(null)}
                onClick={() => {
                  onSelectTopic(topic.id);
                  if (topic.ready) onOpenTopic(topic);
                }}
                className="cursor-pointer"
              >
                {(isHovered || isSelected) && !dimmed && (
                  <rect
                    x={-w / 2 - 4}
                    y={-h / 2 - 4}
                    width={w + 8}
                    height={h + 8}
                    rx={13}
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth={1.25}
                    opacity={0.35}
                  />
                )}

                <rect
                  x={-w / 2}
                  y={-h / 2}
                  width={w}
                  height={h}
                  rx={10}
                  fill="#FFFFFF"
                  stroke={
                    isHovered || isSelected
                      ? '#1D4ED8'
                      : dimmed
                        ? '#E2E8F0'
                        : '#CBD5E1'
                  }
                  strokeWidth={isHovered || isSelected ? 1.8 : 1.2}
                  filter={isHovered || isSelected ? 'url(#cobalt-glow)' : 'url(#node-shadow)'}
                />

                <g opacity={dimmed ? 0.36 : 1} className="transition-opacity duration-200">
                  <circle
                    cx={-w / 2 + 16}
                    cy={0}
                    r={4.5}
                    fill={isHovered || isSelected ? '#1D4ED8' : '#2563EB'}
                  />

                  <text
                    x={-w / 2 + 28}
                    y={4}
                    fill={isHovered || isSelected ? '#1D4ED8' : '#64748B'}
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                    fontWeight="600"
                  >
                    {topic.code}
                  </text>

                  <text
                    x={-w / 2 + 60}
                    y={4.5}
                    fill="#0F172A"
                    fontSize="12.5"
                    fontWeight={isHovered || isSelected ? '600' : '500'}
                  >
                    {topic.shortTitle}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Bottom-Left Floating Controls & Legend */}
      <div className="absolute bottom-4 left-5 z-10 flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white/95 p-1 shadow-xs backdrop-blur-xs">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.62, Number((s - 0.12).toFixed(2))))}
            className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            title="缩小"
          >
            <MagnifyingGlassMinus size={15} />
          </button>
          <span className="min-w-[44px] text-center font-mono text-xs font-medium text-slate-600">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(1.65, Number((s + 0.12).toFixed(2))))}
            className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            title="放大"
          >
            <MagnifyingGlassPlus size={15} />
          </button>
          <div className="mx-0.5 h-4 w-px bg-slate-200" />
          <button
            type="button"
            onClick={resetView}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            title="重置视角"
          >
            <ArrowsOutSimple size={14} />
            <span>复位</span>
          </button>
        </div>

        <div className="inline-flex items-center gap-4 rounded-lg border border-slate-200 bg-white/95 px-3.5 py-2 text-xs text-slate-600 shadow-xs backdrop-blur-xs">
          <span className="inline-flex items-center gap-1.5">
            <PlayCircle size={14} weight="fill" className="text-[#1D4ED8]" />
            <strong className="font-medium text-slate-800">点击任意课题节点进入展示 ({TOPICS.length})</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-dashed border-slate-400 bg-slate-50" />
            <span>后续章节槽位</span>
          </span>
        </div>
      </div>
    </div>
  );
};
