const traversals = {
  preorder: {
    label: "前序：根 → 左 → 右",
    order: ["A", "B", "D", "E", "C", "F", "G"],
    explanations: [
      "先访问根节点 A。",
      "进入 A 的左子树，访问根 B。",
      "进入 B 的左子树，访问 D。",
      "D 没有孩子，返回 B，再访问右孩子 E。",
      "A 的左子树完成，进入右子树并访问 C。",
      "进入 C 的左子树，访问 F。",
      "最后访问 C 的右孩子 G，遍历完成。"
    ]
  },
  inorder: {
    label: "中序：左 → 根 → 右",
    order: ["D", "B", "E", "A", "F", "C", "G"],
    explanations: [
      "一路向左，到达最左端节点 D。",
      "D 的子树完成，返回并访问 B。",
      "再处理 B 的右孩子 E。",
      "整个左子树完成，现在访问根 A。",
      "进入右子树，先访问最左端节点 F。",
      "返回并访问右子树的根 C。",
      "最后访问 C 的右孩子 G，遍历完成。"
    ]
  },
  postorder: {
    label: "后序：左 → 右 → 根",
    order: ["D", "E", "B", "F", "G", "C", "A"],
    explanations: [
      "先深入左子树，访问叶子节点 D。",
      "再访问 B 的右孩子 E。",
      "左右孩子都完成后，访问它们的根 B。",
      "进入 A 的右子树，先访问 F。",
      "再访问 C 的右孩子 G。",
      "左右孩子都完成后，访问 C。",
      "最后访问整棵树的根 A，遍历完成。"
    ]
  }
};

const codeSamples = {
  pre: `void preorder(const TreeNode *root) {
    if (root == NULL) return;

    printf("%c ", root->data);  // 先访问根
    preorder(root->left);       // 再遍历左子树
    preorder(root->right);      // 最后遍历右子树
}`,
  in: `void inorder(const TreeNode *root) {
    if (root == NULL) return;

    inorder(root->left);        // 先遍历左子树
    printf("%c ", root->data);  // 中间访问根
    inorder(root->right);       // 最后遍历右子树
}`,
  post: `void postorder(const TreeNode *root) {
    if (root == NULL) return;

    postorder(root->left);      // 先遍历左子树
    postorder(root->right);     // 再遍历右子树
    printf("%c ", root->data);  // 最后访问根
}`
};

let mode = "preorder";
let step = -1;
let timer = null;

const nodes = [...document.querySelectorAll(".node")];
const sequence = document.querySelector("#sequence");
const ruleTitle = document.querySelector("#rule-title");
const explanation = document.querySelector("#step-explanation");
const autoButton = document.querySelector("#auto-button");

function stopAuto() {
  if (timer) window.clearInterval(timer);
  timer = null;
  autoButton.textContent = "自动播放";
}

function render() {
  const data = traversals[mode];
  ruleTitle.textContent = data.label;
  nodes.forEach((node) => {
    const index = data.order.indexOf(node.dataset.node);
    node.classList.toggle("visited", index <= step);
    node.classList.toggle("current", index === step);
  });

  if (step < 0) {
    sequence.innerHTML = "<i>等待开始</i>";
    explanation.textContent = `点击“下一步”，开始${data.label.slice(0, 2)}遍历。`;
  } else {
    sequence.innerHTML = data.order
      .slice(0, step + 1)
      .map((item) => `<b>${item}</b>`)
      .join("");
    explanation.textContent = data.explanations[step];
  }
}

function changeMode(nextMode) {
  stopAuto();
  mode = nextMode;
  step = -1;
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  render();
}

document.querySelectorAll(".mode-button").forEach((button) => {
  button.addEventListener("click", () => changeMode(button.dataset.mode));
});

document.querySelector("#next-button").addEventListener("click", () => {
  stopAuto();
  step = Math.min(step + 1, traversals[mode].order.length - 1);
  render();
});

document.querySelector("#prev-button").addEventListener("click", () => {
  stopAuto();
  step = Math.max(step - 1, -1);
  render();
});

document.querySelector("#reset-button").addEventListener("click", () => {
  stopAuto();
  step = -1;
  render();
});

autoButton.addEventListener("click", () => {
  if (timer) {
    stopAuto();
    return;
  }

  if (step >= traversals[mode].order.length - 1) step = -1;
  autoButton.textContent = "暂停";
  timer = window.setInterval(() => {
    step += 1;
    render();
    if (step >= traversals[mode].order.length - 1) stopAuto();
  }, 850);
});

const codeContent = document.querySelector("#code-content");
function setCode(name) {
  codeContent.textContent = codeSamples[name];
  document.querySelectorAll(".code-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.code === name);
  });
}
document.querySelectorAll(".code-tab").forEach((tab) => {
  tab.addEventListener("click", () => setCode(tab.dataset.code));
});

document.querySelectorAll(".quiz-options button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".quiz-options button").forEach((item) => item.classList.remove("correct", "wrong"));
    const isRight = button.dataset.answer === "right";
    button.classList.add(isRight ? "correct" : "wrong");
    document.querySelector("#quiz-feedback").textContent = isRight
      ? "正确。后序遍历会在左右子树完成后，最后访问根。"
      : "再想一想：“根在后”对应哪一种遍历？";
  });
});

setCode("pre");
render();
