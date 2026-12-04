# DS·Atlas — 《数据结构》课程知识图谱与课堂展示平台

面向《数据结构》课程课堂成果汇总的**“左图右树（章节可折叠 + 两级跨章联动）+ 三合一教学工作台”**本地教学展示平台。

## 快速启动（克隆后终端一键返回本地端口）

```bash
git clone https://github.com/zhy420/ds_class_presentation.git
cd ds_class_presentation
node start.mjs
```

启动后终端将自动检测空闲端口并返回本地网址（默认 `http://localhost:3800`）与局域网网址，**无需执行 `npm install`**，Windows 也可直接双击 `启动教学网站.bat`。

## 已收录内容（4 个章节 · 15 个课题全量上线）

- **CH.02 线性表**：双向循环链表、归并顺序表·断点调试、约瑟夫环、多项式加减乘
- **CH.03 栈、队列与递归**：顺序栈、表达式转换、汉诺塔递归、迷宫寻路（DFS & Q-learning）
- **CH.04-05 串与稀疏矩阵**：KMP 模式匹配、串（HString）与稀疏矩阵转置
- **CH.06 树与二叉树**：二叉/三叉链表、前中后序递归遍历、非递归遍历、层次遍历、先序中序还原二叉树
- **后续章节预留槽位**：CH.07 图论算法、CH.08 查找与哈希、CH.09 排序算法

## 后续新增课题维护方式

1. 将新收到的 `.zip` 放入原始压缩包目录并在 `scripts/ingest_all.py` 中补充映射；
2. 运行 `python scripts/ingest_all.py`（自动清洗编译垃圾并把源码转 UTF-8）；
3. 运行 `powershell -ExecutionPolicy Bypass -File scripts/export-all-ppts.ps1`（增量导出新 PPTX 为高清幻灯片）；
4. 在 `src/data/catalog.ts` 追加节点条目并执行 `npm run build` 后 `git push`。
