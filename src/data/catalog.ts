export interface DemoAsset {
  id: string;
  title: string;
  kind: 'demo' | 'graph';
  url: string;
}

export interface SlideDeckAsset {
  pptxName: string;
  pptxUrl: string;
  pages: string[];
}

export interface CodeAsset {
  filename: string;
  language: 'cpp' | 'c' | 'python';
  url: string;
}

export interface TopicNode {
  id: string;
  chapterId: string;
  code: string;
  title: string;
  shortTitle: string;
  presenters: string[];
  summary: string;
  tags: string[];
  ready: boolean;
  assetHints: {
    demos: number;
    hasGraph: boolean;
    hasPpt: boolean;
    languages: string[];
  };
  assets: {
    demos: DemoAsset[];
    slides?: SlideDeckAsset;
    codes: CodeAsset[];
  };
}

export interface ChapterHub {
  id: string;
  number: string;
  title: string;
  english: string;
  status: 'active' | 'planned';
  x: number;
  y: number;
  fanSide: 'left' | 'right';
}

export interface CrossLink {
  from: string;
  to: string;
  label: string;
}

/**
 * 跨章联动阈值：
 * - 两章之间的跨章联系数 >= SYNC_EXPAND_THRESHOLD（强关联）：展开其中一章时自动同步展开另一章；
 * - 两章之间的跨章联系数 < SYNC_EXPAND_THRESHOLD（轻量联系）：两章同时展开时才绘制节点级虚线连线。
 */
export const SYNC_EXPAND_THRESHOLD = 4;

export const GRAPH_CENTER = { x: 640, y: 390, title: '数据结构', subtitle: 'COURSE ATLAS' };

function makeSlides(slug: string, pptxName: string, count: number): SlideDeckAsset {
  return {
    pptxName,
    pptxUrl: `/modules/${slug}/slides/${pptxName}`,
    pages: Array.from({ length: count }, (_, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      return `/modules/${slug}/slides/pages/slide-${num}.jpg`;
    }),
  };
}

export const CHAPTERS: ChapterHub[] = [
  {
    id: 'ch02',
    number: '02',
    title: '线性表',
    english: 'Linear Lists',
    status: 'active',
    x: 410,
    y: 235,
    fanSide: 'left',
  },
  {
    id: 'ch03',
    number: '03',
    title: '栈、队列与递归',
    english: 'Stacks & Recursion',
    status: 'active',
    x: 410,
    y: 545,
    fanSide: 'left',
  },
  {
    id: 'ch04',
    number: '04-05',
    title: '串与稀疏矩阵',
    english: 'Strings & Matrices',
    status: 'active',
    x: 870,
    y: 235,
    fanSide: 'right',
  },
  {
    id: 'ch06',
    number: '06',
    title: '树与二叉树',
    english: 'Trees & Binary Trees',
    status: 'active',
    x: 870,
    y: 545,
    fanSide: 'right',
  },
  {
    id: 'ch07',
    number: '07',
    title: '图论算法',
    english: 'Graphs · 待点亮',
    status: 'planned',
    x: 640,
    y: 125,
    fanSide: 'right',
  },
  {
    id: 'ch08',
    number: '08',
    title: '查找与哈希',
    english: 'Search · 待点亮',
    status: 'planned',
    x: 545,
    y: 675,
    fanSide: 'left',
  },
  {
    id: 'ch09',
    number: '09',
    title: '排序算法',
    english: 'Sorting · 待点亮',
    status: 'planned',
    x: 735,
    y: 675,
    fanSide: 'right',
  },
];

export const TOPICS: TopicNode[] = [
  // === 第 2 章 线性表 (4) ===
  {
    id: 'ch02-doubly-circular-list',
    chapterId: 'ch02',
    code: '02.1',
    title: '双向循环链表的插入与删除',
    shortTitle: '双向循环链表',
    presenters: ['冯天姿'],
    summary:
      '系统剖析双向循环链表的前驱/后继双指针结构，结合动态交互画布与微观知识图谱演示插入与删除的指针重定向顺序。',
    tags: ['双向链表', '循环指针', 'O(1) 修改'],
    ready: true,
    assetHints: { demos: 2, hasGraph: true, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '双向循环链表交互演示',
          kind: 'demo',
          url: '/modules/ch02-doubly-circular-list/demos/双向循环链表的插入与删除.html',
        },
        {
          id: 'micro-graph',
          title: '单课题微观知识图谱',
          kind: 'graph',
          url: '/modules/ch02-doubly-circular-list/demos/知识图谱.html',
        },
      ],
      slides: makeSlides('ch02-doubly-circular-list', '双向循环链表的插入与删除.pptx', 11),
      codes: [
        {
          filename: '双向循环链表的插入与删除.cpp',
          language: 'cpp',
          url: '/modules/ch02-doubly-circular-list/code/双向循环链表的插入与删除.cpp',
        },
      ],
    },
  },
  {
    id: 'ch02-merge-seqlist',
    chapterId: 'ch02',
    code: '02.2',
    title: '归并顺序表（VS 断点调试教学）',
    shortTitle: '归并顺序表·断点',
    presenters: ['付雅嫚', '侯雅译', '胡文宇'],
    summary: '以有序顺序表归并为例，拆解 IDE 断点设置、单步跟踪与内存状态观察方法。',
    tags: ['顺序表', '双指针归并', '断点调试'],
    ready: true,
    assetHints: { demos: 2, hasGraph: true, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '打断点运行过程演示',
          kind: 'demo',
          url: '/modules/ch02-merge-seqlist/demos/打断点运行过程.html',
        },
        {
          id: 'micro-graph',
          title: '断点知识图谱',
          kind: 'graph',
          url: '/modules/ch02-merge-seqlist/demos/断点知识图谱.html',
        },
      ],
      slides: makeSlides('ch02-merge-seqlist', '打断点原理.pptx', 8),
      codes: [
        {
          filename: '归并顺序打断点.cpp',
          language: 'cpp',
          url: '/modules/ch02-merge-seqlist/code/归并顺序打断点.cpp',
        },
      ],
    },
  },
  {
    id: 'ch02-josephus',
    chapterId: 'ch02',
    code: '02.3',
    title: '约瑟夫环（循环单链表逆序建表）',
    shortTitle: '约瑟夫环',
    presenters: ['史越文'],
    summary: '基于循环单链表与头插逆序建表实现约瑟夫环出列模拟，对比正序与逆序两套源码。',
    tags: ['循环单链表', '逆序建表', '出列模拟'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '约瑟夫环可视化演示',
          kind: 'demo',
          url: '/modules/ch02-josephus/demos/约瑟夫环可视化.html',
        },
      ],
      slides: makeSlides(
        'ch02-josephus',
        '约瑟夫环的设计与实现——基于循环单链表的逆序建表.pptx',
        11
      ),
      codes: [
        {
          filename: '约瑟夫环.cpp',
          language: 'cpp',
          url: '/modules/ch02-josephus/code/约瑟夫环.cpp',
        },
        {
          filename: '约瑟夫环逆序.cpp',
          language: 'cpp',
          url: '/modules/ch02-josephus/code/约瑟夫环逆序.cpp',
        },
      ],
    },
  },
  {
    id: 'ch02-polynomial',
    chapterId: 'ch02',
    code: '02.4',
    title: '一元多项式加减乘运算',
    shortTitle: '多项式加减乘',
    presenters: ['崔杨焱'],
    summary: '利用链式结构存储系数与指数项，完整演示多项式相加、相减与相乘的归并化简过程。',
    tags: ['链式存储', '多项式运算', '合并同类项'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '多项式加减乘交互讲解',
          kind: 'demo',
          url: '/modules/ch02-polynomial/demos/多项式加减乘_讲解.html',
        },
      ],
      slides: makeSlides('ch02-polynomial', '多项式加减乘_讲解.pptx', 8),
      codes: [
        {
          filename: '多项式加减乘(2).cpp',
          language: 'cpp',
          url: '/modules/ch02-polynomial/code/多项式加减乘(2).cpp',
        },
      ],
    },
  },

  // === 第 3 章 栈、队列与递归 (4) ===
  {
    id: 'ch03-seq-stack',
    chapterId: 'ch03',
    code: '03.1',
    title: '顺序栈的插入与删除',
    shortTitle: '顺序栈',
    presenters: ['张世雄', '周健', '陈一搏'],
    summary: '讲解顺序栈的栈顶指针演变、入栈出栈边界判定与溢出错处理，附带微观知识图谱。',
    tags: ['LIFO', '顺序存储', '栈顶指针'],
    ready: true,
    assetHints: { demos: 2, hasGraph: true, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '顺序栈插入与删除演示',
          kind: 'demo',
          url: '/modules/ch03-seq-stack/demos/顺序栈的插入与删除.html',
        },
        {
          id: 'micro-graph',
          title: '顺序栈知识图谱',
          kind: 'graph',
          url: '/modules/ch03-seq-stack/demos/顺序栈知识图谱.html',
        },
      ],
      slides: makeSlides('ch03-seq-stack', '顺序栈的插入与删除.pptx', 19),
      codes: [
        {
          filename: '顺序栈的插入与删除.cpp',
          language: 'cpp',
          url: '/modules/ch03-seq-stack/code/顺序栈的插入与删除.cpp',
        },
      ],
    },
  },
  {
    id: 'ch03-expression',
    chapterId: 'ch03',
    code: '03.2',
    title: '表达式转换（中缀转后缀）',
    shortTitle: '表达式转换',
    presenters: ['杨尊昊'],
    summary: '基于运算符优先级与辅助栈，动态展示中缀表达式转后缀（逆波兰）表达式与求值。',
    tags: ['栈应用', '逆波兰式', '优先级比较'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '表达式转换交互演示',
          kind: 'demo',
          url: '/modules/ch03-expression/demos/表达式转换演示(2).html',
        },
      ],
      slides: makeSlides('ch03-expression', '表达式转换原理讲解.pptx', 9),
      codes: [
        {
          filename: '表达式转换.cpp',
          language: 'cpp',
          url: '/modules/ch03-expression/code/表达式转换.cpp',
        },
      ],
    },
  },
  {
    id: 'ch03-hanoi',
    chapterId: 'ch03',
    code: '03.3',
    title: '汉诺塔问题与递归规则',
    shortTitle: '汉诺塔递归',
    presenters: ['樊冰', '杨若彤', '周治军'],
    summary: '以经典汉诺塔盘片移动过程直观拆解递归调用栈与分治归约思想。',
    tags: ['递归调用栈', '分治思想', 'O(2^n)'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '汉诺塔递归动画演示',
          kind: 'demo',
          url: '/modules/ch03-hanoi/demos/汉诺塔递归演示.html',
        },
      ],
      slides: makeSlides('ch03-hanoi', '汉诺塔规则.pptx', 8),
      codes: [
        {
          filename: '汉诺塔代码.cpp',
          language: 'cpp',
          url: '/modules/ch03-hanoi/code/汉诺塔代码.cpp',
        },
      ],
    },
  },
  {
    id: 'ch03-maze',
    chapterId: 'ch03',
    code: '03.4',
    title: '迷宫寻路（DFS 回溯 & Q-learning）',
    shortTitle: '迷宫寻路',
    presenters: ['梁晨'],
    summary: '从经典栈式 DFS 回溯出发，对比拓展至 Python Q-learning 强化学习寻路双动画演示。',
    tags: ['DFS 回溯', 'Q-learning', 'C++ / Python'],
    ready: true,
    assetHints: { demos: 2, hasGraph: false, hasPpt: true, languages: ['C++', 'Python'] },
    assets: {
      demos: [
        {
          id: 'dfs-demo',
          title: 'DFS 迷宫搜索动画',
          kind: 'demo',
          url: '/modules/ch03-maze/demos/迷宫搜索动画.html',
        },
        {
          id: 'rl-demo',
          title: 'Q-learning 强化学习动画',
          kind: 'demo',
          url: '/modules/ch03-maze/demos/Q-learning 走迷宫：强化学习动画.html',
        },
      ],
      slides: makeSlides(
        'ch03-maze',
        '栈的应用：迷宫寻路——DFS 回溯与 Q-learning 强化学习.pptx',
        12
      ),
      codes: [
        {
          filename: '迷宫问题.cpp',
          language: 'cpp',
          url: '/modules/ch03-maze/code/迷宫问题.cpp',
        },
        {
          filename: 'maze_qlearning.py',
          language: 'python',
          url: '/modules/ch03-maze/code/maze_qlearning.py',
        },
      ],
    },
  },

  // === 第 4-5 章 串与稀疏矩阵 (2) ===
  {
    id: 'ch04-kmp',
    chapterId: 'ch04',
    code: '04.1',
    title: 'KMP 模式匹配算法',
    shortTitle: 'KMP 模式匹配',
    presenters: ['石雨煊（第十六组）'],
    summary: '图解最长公共前后缀与 next 数组推导过程，消除主串回溯实现 O(n+m) 高效匹配。',
    tags: ['模式匹配', 'next 数组', 'O(n+m)'],
    ready: true,
    assetHints: { demos: 2, hasGraph: true, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: 'KMP 算法交互演示',
          kind: 'demo',
          url: '/modules/ch04-kmp/demos/1_KMP算法演示.html',
        },
        {
          id: 'micro-graph',
          title: 'KMP 知识图谱',
          kind: 'graph',
          url: '/modules/ch04-kmp/demos/KMP知识图谱.html',
        },
      ],
      slides: makeSlides('ch04-kmp', '课堂展示.pptx', 65),
      codes: [
        {
          filename: '1_KMP2.cpp',
          language: 'cpp',
          url: '/modules/ch04-kmp/code/1_KMP2.cpp',
        },
      ],
    },
  },
  {
    id: 'ch04-string-sparse',
    chapterId: 'ch04',
    code: '05.1',
    title: '串（HString）与稀疏矩阵转置',
    shortTitle: '串与稀疏矩阵',
    presenters: ['田连全（第15组）'],
    summary: '涵盖堆分配串（HString）操作演示及稀疏矩阵三元组顺序表的快速转置可视化。',
    tags: ['堆分配串', '三元组表', '矩阵转置'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '稀疏矩阵转置交互演示',
          kind: 'demo',
          url: '/modules/ch04-string-sparse/demos/sparse.html',
        },
      ],
      slides: makeSlides('ch04-string-sparse', '字符串 - 数据结构课堂讲解_动画版.pptx', 31),
      codes: [
        {
          filename: 'HString.c',
          language: 'c',
          url: '/modules/ch04-string-sparse/code/HString.c',
        },
        {
          filename: '稀疏矩阵的转置(1).c',
          language: 'c',
          url: '/modules/ch04-string-sparse/code/稀疏矩阵的转置(1).c',
        },
      ],
    },
  },

  // === 第 6 章 树与二叉树 (5) ===
  {
    id: 'ch06-binary-trinary-link',
    chapterId: 'ch06',
    code: '06.1',
    title: '二叉树的链式存储（二叉与三叉链表）',
    shortTitle: '二叉/三叉链表',
    presenters: ['窦淋鑫'],
    summary: '对比二叉链表与增加 parent 指针的三叉链表存储结构，展示指针域开销与父节点定位优势。',
    tags: ['二叉链表', '三叉链表', 'parent 指针'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '二叉链表与三叉链表演示',
          kind: 'demo',
          url: '/modules/ch06-binary-trinary-link/demos/二叉链表与三叉链表展示.html',
        },
      ],
      slides: makeSlides(
        'ch06-binary-trinary-link',
        '二叉树的链式存储：二叉链表与三叉链表.pptx',
        12
      ),
      codes: [
        {
          filename: '二叉链表.c',
          language: 'c',
          url: '/modules/ch06-binary-trinary-link/code/二叉链表.c',
        },
        {
          filename: '三叉链表.c',
          language: 'c',
          url: '/modules/ch06-binary-trinary-link/code/三叉链表.c',
        },
      ],
    },
  },
  {
    id: 'ch06-recursive-traversal',
    chapterId: 'ch06',
    code: '06.2',
    title: '二叉树前中后序遍历（递归版）',
    shortTitle: '前中后序遍历',
    presenters: ['聂宇昂'],
    summary: '独立交互站点拆解二叉树前序、中序与后序三种递归遍历的访问次序。',
    tags: ['前中后序', '递归遍历', '独立站点'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '二叉树遍历交互专题站',
          kind: 'demo',
          url: '/modules/ch06-recursive-traversal/demos/website/index.html',
        },
      ],
      slides: makeSlides('ch06-recursive-traversal', '二叉树前中后序遍历讲解.pptx', 12),
      codes: [
        {
          filename: 'binary_tree_traversal.c',
          language: 'c',
          url: '/modules/ch06-recursive-traversal/code/binary_tree_traversal.c',
        },
      ],
    },
  },
  {
    id: 'ch06-iterative-traversal',
    chapterId: 'ch06',
    code: '06.3',
    title: '非递归二叉树遍历算法',
    shortTitle: '非递归遍历',
    presenters: ['郭倩茹'],
    summary: '显式借助辅助栈模拟系统调用栈，演示前、中、后序遍历的迭代入栈出栈轨迹。',
    tags: ['显式栈模拟', '非递归', '迭代遍历'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '非递归遍历可视化演示',
          kind: 'demo',
          url: '/modules/ch06-iterative-traversal/demos/二叉树遍历可视化.html',
        },
      ],
      slides: makeSlides('ch06-iterative-traversal', '非递归二叉树遍历算法.pptx', 9),
      codes: [
        {
          filename: '非递归二叉树遍历算法代码.cpp',
          language: 'cpp',
          url: '/modules/ch06-iterative-traversal/code/非递归二叉树遍历算法代码.cpp',
        },
      ],
    },
  },
  {
    id: 'ch06-level-order',
    chapterId: 'ch06',
    code: '06.4',
    title: '二叉树层次遍历',
    shortTitle: '层次遍历',
    presenters: ['曹彦婷', '刘开扬', '郭文一'],
    summary: '基于队列先进先出（FIFO）特性实现二叉树逐层广度优先扫描与可视化演示。',
    tags: ['队列 BFS', '按层扫描', 'FIFO'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '二叉树层次遍历演示',
          kind: 'demo',
          url: '/modules/ch06-level-order/demos/层次遍历.html',
        },
      ],
      slides: makeSlides('ch06-level-order', '二叉树层次遍历.pptx', 10),
      codes: [
        {
          filename: '二叉树层次遍历.cpp',
          language: 'cpp',
          url: '/modules/ch06-level-order/code/二叉树层次遍历.cpp',
        },
      ],
    },
  },
  {
    id: 'ch06-reconstruct-tree',
    chapterId: 'ch06',
    code: '06.5',
    title: '由先序与中序遍历还原二叉树',
    shortTitle: '先序中序还原',
    presenters: ['曹彦婷', '刘开扬', '郭文一'],
    summary: '利用先序定根、中序划分子树的分治递归机制，逐步重构完整二叉树结构。',
    tags: ['分治重构', '先序+中序', '唯一确定'],
    ready: true,
    assetHints: { demos: 1, hasGraph: false, hasPpt: true, languages: ['C++'] },
    assets: {
      demos: [
        {
          id: 'main-demo',
          title: '先序中序还原二叉树演示',
          kind: 'demo',
          url: '/modules/ch06-reconstruct-tree/demos/先序中序 (2).html',
        },
      ],
      slides: makeSlides('ch06-reconstruct-tree', '由先序中序还原二叉树PPT.pptx', 10),
      codes: [
        {
          filename: '先序中序还原二叉树.cpp',
          language: 'cpp',
          url: '/modules/ch06-reconstruct-tree/code/先序中序还原二叉树.cpp',
        },
      ],
    },
  },
];

/**
 * 跨章节与章节内知识联系：
 * - CH.03 与 CH.06 之间存在 4 条强关联（>= SYNC_EXPAND_THRESHOLD）→ 展开其一时自动同步展开另一章
 * - CH.02 与 CH.06 之间仅 1 条轻量关联（< SYNC_EXPAND_THRESHOLD）→ 仅在两章同时展开时展示连线
 * - CH.02 与 CH.04 之间仅 1 条轻量关联 → 仅在两章同时展开时展示连线
 */
export const CROSS_LINKS: CrossLink[] = [
  // CH.03 <-> CH.06（强关联，4条：触发两章同步展开）
  { from: 'ch03-seq-stack', to: 'ch06-iterative-traversal', label: '显式栈支撑非递归' },
  { from: 'ch03-hanoi', to: 'ch06-recursive-traversal', label: '递归调用栈同源' },
  { from: 'ch03-hanoi', to: 'ch06-reconstruct-tree', label: '分治递归重构' },
  { from: 'ch03-maze', to: 'ch06-recursive-traversal', label: 'DFS 深度优先遍历' },
  // CH.02 <-> CH.06（轻量关联，1条：仅两章同时展开时展示）
  { from: 'ch02-doubly-circular-list', to: 'ch06-binary-trinary-link', label: '多指针链式演进' },
  // CH.02 <-> CH.04（轻量关联，1条：仅两章同时展开时展示）
  { from: 'ch02-merge-seqlist', to: 'ch04-string-sparse', label: '顺序表三元组存储' },
  // CH.03 章节内部联系（章节展开时展示）
  { from: 'ch03-seq-stack', to: 'ch03-expression', label: '运算符辅助栈' },
  { from: 'ch03-seq-stack', to: 'ch03-maze', label: 'DFS 回溯栈' },
];

export interface ChapterPairRelation {
  a: string;
  b: string;
  links: CrossLink[];
  isStrong: boolean;
}

export function getChapterPairRelations(): ChapterPairRelation[] {
  const topicChapter = new Map<string, string>();
  for (const t of TOPICS) topicChapter.set(t.id, t.chapterId);

  const pairMap = new Map<string, { a: string; b: string; links: CrossLink[] }>();
  for (const link of CROSS_LINKS) {
    const ca = topicChapter.get(link.from);
    const cb = topicChapter.get(link.to);
    if (!ca || !cb || ca === cb) continue;
    const [first, second] = ca < cb ? [ca, cb] : [cb, ca];
    const key = `${first}__${second}`;
    const existing = pairMap.get(key);
    if (existing) {
      existing.links.push(link);
    } else {
      pairMap.set(key, { a: first, b: second, links: [link] });
    }
  }

  return Array.from(pairMap.values()).map((entry) => ({
    ...entry,
    isStrong: entry.links.length >= SYNC_EXPAND_THRESHOLD,
  }));
}
