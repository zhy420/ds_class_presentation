/* ============================================================================
 *  03_binary_list_gl_partial.c  —— 广义表建树 + 二叉链表（不完整二叉树）
 *
 *  广义表：A(B(D,E),C(,G))#
 *
 *            A
 *          /   \
 *         B     C
 *        / \     \
 *       D   E     G
 *
 *  6 个结点。C(,G) 逗号前为空，表示 C 没有左孩子，只有右孩子 G。
 *  建树用「指针栈 + flag」：
 *    '('  当前结点入栈，flag = 1，下一个接左孩子
 *    ','  flag = 2，下一个接右孩子
 *    ')'  栈顶出栈，它的孩子接完了
 *    字母 malloc 新结点；栈顶就是父结点
 *
 *  和 02_triple_list_gl_partial.c 用的是同一棵树、同一个输入串，
 *  区别只是结点少了 parent 指针。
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

/* 二叉链表结点：数据 + 左右孩子两个指针。
 * lchild / rchild 存的是「孩子结点的地址」，没有孩子时为 NULL。 */
typedef struct BiTNode {
    TElemType       data;
    struct BiTNode *lchild;
    struct BiTNode *rchild;
} BiTNode, *BiTree;

#define STACK_SIZE 50

/* 把指针打印成字符串，NULL 单独显示 */
static const char *PtrToStr(const void *p, char *buf)
{
    if (p) sprintf(buf, "%p", (void *)p);
    else   sprintf(buf, "NULL");
    return buf;
}

/* 广义表建树（栈）。
 * BT 是根指针的地址；栈顶就是当前父结点。
 * 注意：遇到 ',' 只改 flag，不建结点——C(,G) 的左孩子就是这样被跳过的。 */
static void CreateBinTree(BiTNode **BT, const char *G)
{
    BiTNode *p = NULL, *t = NULL;      /* p: 新结点   t: 父结点 */
    BiTNode *S[STACK_SIZE];            /* 指针栈 */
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
            flag = 2;                  /* 下一个接右孩子 */
            break;
        case ')':
            top--;                     /* 孩子接完了，出栈 */
            break;
        default:
            p = (BiTNode *)malloc(sizeof(BiTNode));
            if (!p) { perror("malloc"); exit(1); }
            p->data = ch;
            p->lchild = p->rchild = NULL;

            if (*BT == NULL) {
                *BT = p;               /* 第一个结点就是根 */
            } else {
                t = S[top];            /* 栈顶就是父结点 */
                if (flag == 1) t->lchild = p;
                else           t->rchild = p;
            }
        }
        ch = G[k++];
    }
}

/* 括号表示法输出：C 缺左孩子时会输出 C(,G) */
static void PrintTree(const BiTree t)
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

/* 打印每个结点的地址和两个指针 */
static void DumpTree(const BiTree t)
{
    char a[32], l[32], r[32];
    if (!t) return;

    printf("    %-18s | %-4c | %-18s | %-18s\n",
           PtrToStr(t, a), t->data,
           PtrToStr(t->lchild, l), PtrToStr(t->rchild, r));

    DumpTree(t->lchild);
    DumpTree(t->rchild);
}

static void PreOrder(const BiTree t)
{
    if (!t) return;
    printf("%c ", t->data);
    PreOrder(t->lchild);
    PreOrder(t->rchild);
}

static BiTNode *Locate(const BiTree t, TElemType x)
{
    if (!t) return NULL;
    if (t->data == x) return t;

    BiTNode *p = Locate(t->lchild, x);
    return p ? p : Locate(t->rchild, x);
}

/* 二叉链表没有 parent：谁的 lchild / rchild 指向 target，谁就是父结点 */
static BiTNode *FindParent(const BiTree t, const BiTNode *target)
{
    if (!t || !target || t == target) return NULL;
    if (t->lchild == target || t->rchild == target) return t;

    BiTNode *p = FindParent(t->lchild, target);
    return p ? p : FindParent(t->rchild, target);
}

static void FreeTree(BiTree t)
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
    BiTree root = NULL;

    printf("========== 二叉链表：广义表建树（不完整二叉树） ==========\n\n");
    printf("广义表：%s\n\n", G);
    printf("            A\n");
    printf("          /   \\\n");
    printf("         B     C\n");
    printf("        / \\     \\\n");
    printf("       D   E     G\n\n");
    printf("提示：C(,G) 逗号前为空 → C 没有左孩子。\n\n");

    CreateBinTree(&root, G);

    printf("括号表示法：");
    PrintTree(root);
    printf("\n\n");

    printf("    self               | data | lchild             | rchild\n");
    printf("    -------------------+------+--------------------+-------------------\n");
    DumpTree(root);

    printf("\n先序遍历：");
    PreOrder(root);
    printf("\n\n");

    {
        BiTNode *c = Locate(root, 'C');
        BiTNode *g = Locate(root, 'G');

        if (c) {
            printf("C 的左孩子：%s\n", c->lchild ? "有" : "NULL（因为 C(,G) 逗号前为空）");
            printf("C 的右孩子：%c\n", c->rchild ? c->rchild->data : '?');
        }
        if (g) {
            BiTNode *p = FindParent(root, g);
            printf("G 的父结点是：%c\n", p ? p->data : '?');
            printf("二叉链表没有 parent 指针，只能从根逐个比较 lchild / rchild。\n");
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
