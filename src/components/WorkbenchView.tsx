import React, { useEffect, useMemo, useRef, useState } from 'react';
import hljs from 'highlight.js/lib/core';
import cpp from 'highlight.js/lib/languages/cpp';
import c from 'highlight.js/lib/languages/c';
import python from 'highlight.js/lib/languages/python';
import {
  ArrowLeft,
  ArrowSquareOut,
  CaretLeft,
  CaretRight,
  Check,
  Code,
  Columns,
  Copy,
  DownloadSimple,
  FrameCorners,
  Graph,
  MonitorPlay,
  PresentationChart,
} from '@phosphor-icons/react';
import { CHAPTERS, type TopicNode } from '../data/catalog';

hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('c', c);
hljs.registerLanguage('python', python);

type ViewMode = 'demo' | 'slides' | 'code' | 'split';

interface WorkbenchViewProps {
  topic: TopicNode;
  onBack: () => void;
}

export const WorkbenchView: React.FC<WorkbenchViewProps> = ({ topic, onBack }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('demo');
  const [activeDemoIdx, setActiveDemoIdx] = useState(0);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [activeCodeIdx, setActiveCodeIdx] = useState(0);
  const [splitLeft, setSplitLeft] = useState<'demo' | 'slides'>('demo');
  const [codeContents, setCodeContents] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [fontSize, setFontSize] = useState(13.5);
  const stageRef = useRef<HTMLDivElement>(null);

  const chapter = useMemo(
    () => CHAPTERS.find((c) => c.id === topic.chapterId),
    [topic.chapterId]
  );

  const demos = topic.assets?.demos ?? [];
  const slides = topic.assets?.slides;
  const codes = topic.assets?.codes ?? [];

  const activeDemo = demos[activeDemoIdx] ?? demos[0];
  const activeCode = codes[activeCodeIdx] ?? codes[0];

  // Fetch source code files cleanly
  useEffect(() => {
    let cancelled = false;
    async function loadCode() {
      if (!activeCode || codeContents[activeCode.url]) return;
      try {
        const res = await fetch(activeCode.url);
        const text = await res.text();
        if (!cancelled) {
          setCodeContents((prev) => ({ ...prev, [activeCode.url]: text }));
        }
      } catch {
        if (!cancelled) {
          setCodeContents((prev) => ({
            ...prev,
            [activeCode.url]: '// 无法加载源码文件，请确认本地服务已启动。',
          }));
        }
      }
    }
    loadCode();
    return () => {
      cancelled = true;
    };
  }, [activeCode, codeContents]);

  // Keyboard navigation for slides (Left/Right arrow) and Esc to go back
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((viewMode === 'slides' || (viewMode === 'split' && splitLeft === 'slides')) && slides) {
        if (e.key === 'ArrowRight' || e.key === 'PageDown') {
          setActiveSlideIdx((i) => Math.min(slides.pages.length - 1, i + 1));
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          setActiveSlideIdx((i) => Math.max(0, i - 1));
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [viewMode, splitLeft, slides]);

  const rawCode = activeCode ? codeContents[activeCode.url] ?? '' : '';

  const highlightedLines = useMemo(() => {
    if (!rawCode || !activeCode) return [];
    const html = hljs.highlight(rawCode, { language: activeCode.language }).value;
    return html.split('\n');
  }, [rawCode, activeCode]);

  const handleCopyCode = async () => {
    if (!rawCode) return;
    await navigator.clipboard.writeText(rawCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      stageRef.current.requestFullscreen?.();
    }
  };

  const renderDemoPanel = () => {
    if (!activeDemo) return null;
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-3.5 py-2">
          {/* Sub-tabs for multiple HTML demos (Main Demo vs Micro Knowledge Graph) */}
          <div className="flex items-center gap-1.5">
            {demos.map((demo, idx) => {
              const isAct = idx === activeDemoIdx;
              return (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => setActiveDemoIdx(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                    isAct
                      ? 'bg-white text-[#1D4ED8] shadow-xs ring-1 ring-slate-200'
                      : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                  }`}
                >
                  {demo.kind === 'graph' ? <Graph size={14} /> : <MonitorPlay size={14} />}
                  <span>{demo.title}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={activeDemo.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
            >
              <ArrowSquareOut size={13} />
              <span>新窗口</span>
            </a>
            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
            >
              <FrameCorners size={13} />
              <span>全屏投屏</span>
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-white">
          <iframe
            key={activeDemo.url}
            src={activeDemo.url}
            title={activeDemo.title}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    );
  };

  const renderSlidePanel = () => {
    if (!slides || slides.pages.length === 0) return null;
    const total = slides.pages.length;
    const currentUrl = slides.pages[activeSlideIdx];

    return (
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {/* Slide Deck Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-2">
          <div className="flex items-center gap-2.5">
            <PresentationChart size={16} weight="duotone" className="text-[#1D4ED8]" />
            <span className="text-xs font-semibold text-slate-800">{slides.pptxName}</span>
            <span className="rounded-md bg-slate-200/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
              {String(activeSlideIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[11px] text-slate-400 md:inline">
              键盘 ← / → 翻页
            </span>
            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900"
            >
              <FrameCorners size={13} />
              <span>全屏</span>
            </button>
            <a
              href={slides.pptxUrl}
              download={slides.pptxName}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-[#1E40AF]"
            >
              <DownloadSimple size={13} weight="bold" />
              <span>下载原版 PPTX</span>
            </a>
          </div>
        </div>

        {/* Main 16:9 Slide Stage */}
        <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-slate-100/90 p-5">
          <button
            type="button"
            disabled={activeSlideIdx === 0}
            onClick={() => setActiveSlideIdx((i) => Math.max(0, i - 1))}
            className="absolute left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-sm transition-all hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-35"
            title="上一页"
          >
            <CaretLeft size={18} weight="bold" />
          </button>

          <img
            src={currentUrl}
            alt={`第 ${activeSlideIdx + 1} 页幻灯片`}
            className="max-h-full max-w-full rounded-lg border border-slate-200/90 bg-white object-contain shadow-md"
          />

          <button
            type="button"
            disabled={activeSlideIdx === total - 1}
            onClick={() => setActiveSlideIdx((i) => Math.min(total - 1, i + 1))}
            className="absolute right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-sm transition-all hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-35"
            title="下一页"
          >
            <CaretRight size={18} weight="bold" />
          </button>
        </div>

        {/* Bottom Filmstrip Thumbnail Bar */}
        <div className="border-t border-slate-200 bg-white px-4 py-2.5">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {slides.pages.map((url, idx) => {
              const isAct = idx === activeSlideIdx;
              return (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveSlideIdx(idx)}
                  className={`group relative shrink-0 overflow-hidden rounded-md border-2 transition-all ${
                    isAct
                      ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/20'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={url}
                    alt={`缩略图 ${idx + 1}`}
                    className="h-14 w-24 object-cover"
                    loading="lazy"
                  />
                  <span
                    className={`absolute right-1 bottom-1 rounded px-1 font-mono text-[9.5px] font-semibold ${
                      isAct ? 'bg-[#1D4ED8] text-white' : 'bg-slate-900/70 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderCodePanel = () => {
    if (!activeCode) return null;
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A] shadow-xs">
        {/* Code Editor Toolbar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#111C33] px-4 py-2">
          <div className="flex items-center gap-1.5">
            {codes.map((file, idx) => {
              const isAct = idx === activeCodeIdx;
              return (
                <button
                  key={file.filename}
                  type="button"
                  onClick={() => setActiveCodeIdx(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                    isAct
                      ? 'bg-[#1D4ED8]/25 text-blue-200 ring-1 ring-[#1D4ED8]/40'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Code size={13} />
                  <span>{file.filename}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-md border border-slate-700 bg-slate-800/80 text-[11px] text-slate-300">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(11.5, s - 1))}
                className="px-2 py-1 hover:text-white"
                title="缩小字号"
              >
                A-
              </button>
              <span className="border-x border-slate-700 px-1.5 font-mono text-[10.5px] text-slate-400">
                {fontSize}
              </span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(18, s + 1))}
                className="px-2 py-1 hover:text-white"
                title="放大字号"
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-700"
            >
              {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              <span>{copied ? '已复制' : '复制源码'}</span>
            </button>

            <a
              href={activeCode.url}
              download={activeCode.filename}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#1E40AF]"
            >
              <DownloadSimple size={13} weight="bold" />
              <span>下载</span>
            </a>
          </div>
        </div>

        {/* Syntax-Highlighted Code Body */}
        <div className="flex-1 overflow-auto p-4 font-mono" style={{ fontSize: `${fontSize}px`, lineHeight: 1.65 }}>
          <table className="w-full border-collapse">
            <tbody>
              {highlightedLines.map((lineHtml, idx) => (
                <tr key={idx} className="hover:bg-slate-800/45">
                  <td className="w-11 select-none pr-4 text-right align-top text-slate-500">
                    {idx + 1}
                  </td>
                  <td
                    className="whitespace-pre text-slate-100"
                    dangerouslySetInnerHTML={{ __html: lineHtml || ' ' }}
                  />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col bg-[#F8F9FB]">
      {/* Compact Workbench Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-all hover:border-[#1D4ED8]/40 hover:bg-[#EFF6FF] hover:text-[#1D4ED8] active:scale-[0.98]"
          >
            <ArrowLeft size={14} weight="bold" />
            <span>返回知识图谱</span>
          </button>

          <div className="h-4 w-px bg-slate-200" />

          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-600">
              CH.{chapter?.number} {chapter?.title}
            </span>
            <span className="text-slate-300">/</span>
            <h1 className="truncate text-sm font-semibold text-slate-900">{topic.title}</h1>
          </div>
        </div>

        {/* 3-in-1 + Split Mode Segmented Control */}
        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1">
          {[
            { id: 'demo' as const, label: '交互演示', icon: MonitorPlay },
            { id: 'slides' as const, label: 'PPT 讲义', icon: PresentationChart },
            { id: 'code' as const, label: '源码剖析', icon: Code },
            { id: 'split' as const, label: '对照分屏', icon: Columns },
          ].map((tab) => {
            const Icon = tab.icon;
            const isAct = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  isAct
                    ? 'bg-white text-[#1D4ED8] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon size={14} weight={isAct ? 'duotone' : 'regular'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Stage */}
      <div ref={stageRef} className="flex-1 overflow-hidden p-4">
        {viewMode === 'demo' && renderDemoPanel()}
        {viewMode === 'slides' && renderSlidePanel()}
        {viewMode === 'code' && renderCodePanel()}
        {viewMode === 'split' && (
          <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="flex h-full flex-col gap-2 overflow-hidden lg:col-span-7">
              <div className="flex items-center justify-between px-1">
                <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setSplitLeft('demo')}
                    className={`rounded-md px-2.5 py-1 font-medium ${
                      splitLeft === 'demo' ? 'bg-[#EFF6FF] text-[#1D4ED8]' : 'text-slate-600'
                    }`}
                  >
                    左侧：交互演示
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitLeft('slides')}
                    className={`rounded-md px-2.5 py-1 font-medium ${
                      splitLeft === 'slides' ? 'bg-[#EFF6FF] text-[#1D4ED8]' : 'text-slate-600'
                    }`}
                  >
                    左侧：PPT 讲义
                  </button>
                </div>
                <span className="text-[11px] text-slate-400">左讲演 · 右源码对照模式</span>
              </div>
              <div className="min-h-0 flex-1">
                {splitLeft === 'demo' ? renderDemoPanel() : renderSlidePanel()}
              </div>
            </div>
            <div className="h-full overflow-hidden lg:col-span-5">{renderCodePanel()}</div>
          </div>
        )}
      </div>
    </div>
  );
};
