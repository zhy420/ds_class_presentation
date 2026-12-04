/* ============================================================================
 *  02_triple_list_gl_partial.c  —— 广义表建树 + 三叉链表（不完整二叉树）
 *
 *  广义表：A(B(D,E),C(,G))#
 *
 *            A
 *          /   \
 *         B     C
 *        / \     \
 *       D   E     G
 *
 *  6 个结点。注意 C(,G)：逗号前为空，表示 C 没有左孩子，只有右孩子 G。
 *  建树仍然是同一套「指针栈 + flag」，只是输入串不同：
 *    '('  当前结点入栈，flag = 1，下一个接左孩子
 *    ','  flag = 2，下一个接右孩子
 *    ')'  栈顶出栈，它的孩子接完了
 *    字母 malloc 新结点；栈顶就是父结点，存进 parent
 *
 *  Dev-C++：新建源文件 -> 粘贴 -> 保存为 .c -> F11 运行。
 *  本文件为 ANSI/GBK 编码，与 Windows 控制台(936)一致，中文不乱码。
 * ==========================================================================*/

#include <stdio.h>
#include <stdlib.h>

#ifdef _WIN32
#include <windows.h>
#endif

typedef char TElemType;

/* 三叉链表结点：数据 + 3 个指针。
 * parent 存的是「父结点的地址」，根结点的 parent 是 NULL。 */
typedef struct TriTNode {
    TElemType        data;
    struct TriTNode *lchild;
    struct TriTNode *rchild;
    struct TriTNode *parent;
} TriTNode, *TriTree;

#define STACK_SIZE 50

/* 把指针打印成字符串，NULL 单独显示 */
static const char *PtrToStr(const void *p, char *buf)
{
    if (p) sprintf(buf, "%p", (void *)p);
    else   sprintf(buf, "NULL");
    return buf;
}

/* 广义表建树（栈 + parent）。
 * 接孩子时栈顶 t 就是父结点，于是 p->parent = t。 */
static void CreateTriTree(TriTNode **BT, const char *G)
{
    TriTNode *p = NULL, *t = NULL;     /* p: 新结点   t: 父结点 */
    TriTNode *S[STACK_SIZE];           /* 栈里存的是结点地址 */
    int top = -1;
    int flag = 0;                      /* 1 接左孩子，2 接右孩子 */
    int k = 0;
    char ch;

    *BT = NULL;
    ch = G[k++];

    while (ch != '#' && ch != '\0') {
        switch (ch) {
        case '(':
            S[++top] = p;              /* 当前结点入栈 */
            flag = 1;
            break;
        case ',':
            flag = 2;                  /* C(,G) 就是靠这里跳过左孩子 */
            break;
        case ')':
            top--;                     /* 孩子接完了，出栈 */
            break;
        default:
            p = (TriTNode *)malloc(sizeof(TriTNode));
            if (!p) { perror("malloc"); exit(1); }
            p->data = ch;
            p->lchild = p->rchild = NULL;
            p->parent = NULL;

            if (*BT == NULL) {
                *BT = p;               /* 根结点没有父亲 */
            } else {
                t = S[top];            /* 栈顶就是父结点 */
                p->parent = t;         /* 多出的双亲指针 */
                if (flag == 1) t->lchild = p;
                else           t->rchild = p;
            }
        }
        ch = G[k++];
    }
}

/* 括号表示法输出 */
static void PrintTree(const TriTree t)
{
    if (!t) return;
    putchar(t->data);
    if (t->lchild || t->rchild) {
        putchar('(');
        PrintTree(t->lchild);
        if (t->rchild) { putchar(','); PrintTree(t->rchild); }
        putchar(')');
    }
}

/* 打印每个结点的地址和三个指针 */
static void DumpTree(const TriTree t)
{
    char a[32], l[32], r[32], p[32];
    if (!t) return;

    printf("    %-18s | %-4c | %-18s | %-18s | %-18s\n",
           PtrToStr(t, a), t->data,
           PtrToStr(t->lchild, l), PtrToStr(t->rchild, r),
           PtrToStr(t->parent, p));

    DumpTree(t->lchild);
    DumpTree(t->rchild);
}

static TriTNode *Locate(const TriTree t, TElemType x)
{
    if (!t) return NULL;
    if (t->data == x) return t;

    TriTNode *p = Locate(t->lchild, x);
    return p ? p : Locate(t->rchild, x);
}

/* 沿 parent 指针向上打印祖先 */
static void PrintAncestors(TriTree t)
{
    TriTree p;
    for (p = t->parent; p != NULL; p = p->parent)
        printf("%c ", p->data);
}

static void FreeTree(TriTree t)
{
    if (!t) return;
    FreeTree(t->lchild);
    FreeTree(t->rchild);
    free(t);
}

int main(void)
{
#ifdef _WIN32
    SetConsoleOutputCP(936);
#endif

    const char *G = "A(B(D,E),C(,G))#";
    TriTree root = NULL;

    printf("========== 三叉链表：广义表建树（不完整二叉树） ==========\n\n");
    printf("广义表：%s\n\n", G);
    printf("            A\n");
    printf("          /   \\\n");
    printf("         B     C\n");
    printf("        / \\     \\\n");
    printf("       D   E     G\n\n");
    printf("提示：C(,G) 逗号前为空 → C 没有左孩子。\n\n");

    CreateTriTree(&root, G);

    printf("括号表示法：");
    PrintTree(root);
    printf("\n\n");

    printf("    self               | data | lchild             | rchild             | parent\n");
    printf("    -------------------+------+--------------------+--------------------+-------------------\n");
    DumpTree(root);

    printf("\n先序遍历：");
    {
        /* 用递归打印先序（本来三叉链表也可以顺着 lchild/rchild 走） */
        TriTree stack[STACK_SIZE];
        int top = 0;
        if (root) stack[top++] = root;
        while (top > 0) {
            TriTree cur = stack[--top];
            printf("%c ", cur->data);
            if (cur->rchild) stack[top++] = cur->rchild;
            if (cur->lchild) stack[top++] = cur->lchild;
        }
    }
    printf("\n\n");

    {
        TriTNode *c = Locate(root, 'C');
        TriTNode *g = Locate(root, 'G');

        if (c) {
            printf("C 的左孩子：%s\n", c->lchild ? "有" : "NULL（因为 C(,G) 逗号前为空）");
            printf("C 的右孩子：%c\n", c->rchild ? c->rchild->data : '?');
        }
        if (g) {
            printf("G 的父结点是：%c\n", g->parent ? g->parent->data : '?');
            printf("G 的祖先（沿 parent 向上）：");
            PrintAncestors(g);
            printf("\n三叉链表的优势：parent 一步就能拿到父结点地址。\n");
        }
    }

    FreeTree(root);
    printf("\n释放完毕。\n");

#ifdef _WIN32
    fflush(stdout);
    system("pause");
#endif
    return 0;
}
