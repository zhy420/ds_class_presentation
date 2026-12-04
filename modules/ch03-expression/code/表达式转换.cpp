/*==========================================================
  表达式转换：前缀式、中缀式、后缀式之间的相互转换
  顺序栈实现，栈顶指针 top 指向栈顶元素
==========================================================*/
#include <stdio.h>
#include <string.h>
#include <ctype.h>

#define MAXSIZE 100          /* 栈的最大容量 */
#define MAXTOK  30           /* 表达式最多 30 项 */
#define MAXSTR  400          /* 单个串的最大长度 */

/* 顺序栈，元素是字符串，top == -1 表示空栈 */
typedef struct {
    char data[MAXSIZE][MAXSTR];
    int  top;
} SqStack;

/* 一个子表达式，同时保存三种写法 */
typedef struct {
    char pre[MAXSTR];
    char mid[MAXSTR];
    char post[MAXSTR];
} Expr;

/*------------------- 栈的基本操作 -------------------*/

void InitStack(SqStack *S)
{
    S->top = -1;
}//栈的初始化 

int StackEmpty(SqStack *S)
{
    return S->top == -1;
}  //判断栈是否为空 

/* 入栈，栈满返回 0 */
int Push(SqStack *S, char e[])
{
    if (S->top == MAXSIZE - 1)
        return 0;
    strcpy(S->data[++S->top], e);
    return 1;
}

/* 出栈，栈空返回 0 */
int Pop(SqStack *S, char e[])
{
    if (S->top == -1)
        return 0;
    strcpy(e, S->data[S->top--]);//出栈与入栈相反 
    return 1;
}

/* 读栈顶元素，不出栈，栈空返回 0 */
int GetTop(SqStack *S, char e[])
{
    if (S->top == -1)
        return 0;
    strcpy(e, S->data[S->top]);
    return 1;
}

/*------------------- 转换用的小函数 -------------------*/

/* 运算符优先级，数字越大越先算 */
int Precedence(char op)
{
    switch (op) {
    case '+': case '-': return 1;
    case '*': case '/': return 2;
    case '^':           return 3;
    default:            return 0;
    }
}
//判断是不是运算符 
int IsOperator(char c)
{
    return c == '+' || c == '-' || c == '*' || c == '/' || c == '^';
}

/* 去掉串首尾的空格和行末换行 */
void Trim(char s[])
{
    int i = 0, j;

    while (s[i] == ' ' || s[i] == '\t')
        i++;
    if (i > 0) {
        for (j = 0; s[i + j] != '\0'; j++)
            s[j] = s[i + j];
        s[j] = '\0';
    }

    j = strlen(s);
    while (j > 0 && (s[j - 1] == ' ' || s[j - 1] == '\t' ||
                     s[j - 1] == '\n' || s[j - 1] == '\r'))
        s[--j] = '\0';
}

/* 把 a、b 两个子表达式用运算符 op 组合成一个新的子表达式 */
void Combine(Expr *c, char op[], Expr a, Expr b)
{
    strcpy(c->pre, op);
    strcat(c->pre, " ");
    strcat(c->pre, a.pre);
    strcat(c->pre, " ");
    strcat(c->pre, b.pre);

    strcpy(c->mid, "(");
    strcat(c->mid, a.mid);
    strcat(c->mid, " ");
    strcat(c->mid, op);
    strcat(c->mid, " ");
    strcat(c->mid, b.mid);
    strcat(c->mid, ")");

    strcpy(c->post, a.post);
    strcat(c->post, " ");
    strcat(c->post, b.post);
    strcat(c->post, " ");
    strcat(c->post, op);
}

/*------------------- 三种输入形式的处理 -------------------*/

/* 中缀式转后缀式：操作数直接输出，左括号入栈，右括号让运算符出栈到左括号，
   运算符按优先级弹栈后再入栈，乘方按右结合处理。n 返回项数 */
int InfixToPostfix(char s[], char token[][MAXSTR], int *n)
{
    SqStack S;
    char op[2], top[MAXSTR];
    int i = 0, k = 0, j;
    int need = 1;                 /* need 为 1 表示下一个应该是操作数 */

    InitStack(&S);
    while (s[i] != '\0') {     
        if (s[i] == ' ') {
            i++;
            continue;
        }// 循环遍历整个表达式字符串，直到字符串结束
        if (k >= MAXTOK) {
            printf("项数太多，最多 %d 项。\n", MAXTOK);
            return 0;
        }//  后缀项数量超过上限，数组存不下
        
//=====读到操作数（数字 / 小数 / 字母变量 / 下划线变量）============
        if (isdigit(s[i]) || s[i] == '.' || isalpha(s[i])) {
            /* 操作数直接放进后缀式 */  
            //如果当前字符 是数字 或者 是小数点 或者 是英文字母，判定这是操作数（或者变量）的开头
            if (!need) {
                printf("操作数之间缺少运算符。\n");
                return 0;
            }
            j = 0;
            while (isdigit(s[i]) || s[i] == '.' ||
                   isalpha(s[i]) || s[i] == '_')
                token[k][j++] = s[i++];
            token[k][j] = '\0';
            k++;
            need = 0;
			}
//=======读到左括号=========== 			
			else if (s[i] == '(') {
            if (!need) {
                printf("左括号前缺少运算符。\n");
                return 0;
            }
            op[0] = s[i++];
            op[1] = '\0';
            Push(&S, op);
        }
//========读到右括号=======		
		 else if (s[i] == ')') {
            if (need) {
                printf("右括号前缺少操作数。\n");
                return 0;
            }
//循环弹出栈顶运算符，存入token，直到遇见左括号
            while (GetTop(&S, top) && top[0] != '(') {
                Pop(&S, top);
                strcpy(token[k++], top);
            }
         
            if (StackEmpty(&S)) {
                printf("右括号没有匹配的左括号。\n");
                return 0;
            }
            Pop(&S, top);                 /* 丢掉左括号 */
            i++;
        } 
//=========   读到运算符 + - * / ^===========
		else if (IsOperator(s[i])) {
            if (need) {
                printf("运算符前缺少操作数。\n");
                return 0;
            }
            while (GetTop(&S, top) && top[0] != '(' &&
                   (Precedence(top[0]) > Precedence(s[i]) ||
                    (Precedence(top[0]) == Precedence(s[i]) && s[i] != '^'))) {
                Pop(&S, top);
                strcpy(token[k++], top);
            }
            op[0] = s[i++];
            op[1] = '\0';
            Push(&S, op);
            need = 1;
        } else {
            printf("无法识别的字符：%c\n", s[i]);
            return 0;
        }
    }

    if (need) {
        printf("末尾缺少操作数。\n");
        return 0;
    }
    while (!StackEmpty(&S)) {
        Pop(&S, top);
        if (top[0] == '(') {
            printf("左括号没有匹配的右括号。\n");
            return 0;
        }
        strcpy(token[k++], top);
    }

    *n = k;
    return 1;
}

/* 按空格把前缀式或后缀式拆成一项一项，n 返回项数 */
int Split(char s[], char token[][MAXSTR], int *n)
{
    int i = 0, k = 0, j;

    while (s[i] != '\0') {
        while (s[i] == ' ')
            i++;
        if (s[i] == '\0')
            break;
        if (k >= MAXTOK) {
            printf("项数太多，最多 %d 项。\n", MAXTOK);
            return 0;
        }
        j = 0;
        while (s[i] != ' ' && s[i] != '\0')
            token[k][j++] = s[i++];
        token[k][j] = '\0';
        k++;
    }

    *n = k;
    return 1;
}

/* 由后缀式（正序扫描）或前缀式（逆序扫描）逐层组合出三式，
   prefix 为 1 表示输入是前缀式 */
int BuildExpr(char token[][MAXSTR], int n, int prefix, Expr *result)
{
    Expr stack[MAXTOK];
    Expr a, b, c;
    int top = -1, k, i;

    for (k = 0; k < n; k++) {
        i = prefix ? n - 1 - k : k;          /* 前缀式从右往左扫描 */

        if (IsOperator(token[i][0]) && token[i][1] == '\0') {
            if (top < 1) {
                printf("运算符 %s 缺少操作数。\n", token[i]);
                return 0;
            }
            a = stack[top--];                /* 第一次出栈 */
            b = stack[top--];                /* 第二次出栈 */

            /* 前缀式先弹出的是左操作数，后缀式先弹出的是右操作数 */
            if (prefix)
                Combine(&c, token[i], a, b);
            else
                Combine(&c, token[i], b, a);

            stack[++top] = c;
        } else {
            strcpy(c.pre, token[i]);
            strcpy(c.post, token[i]);//操作数直接存入token数组 
            if (token[i][0] == '+' || token[i][0] == '-')
                sprintf(c.mid, "(%s)", token[i]);   /* 负数加括号，避免歧义 */
            else
                strcpy(c.mid, token[i]);
            stack[++top] = c;
        }
    }

    if (top != 0) {
        printf("操作数过多，无法组成一个完整的表达式。\n");
        return 0;
    }

    *result = stack[0];
    return 1;
}

/*------------------- 主函数 -------------------*/

int main()
{
    char s[MAXSTR], token[MAXTOK][MAXSTR];
    Expr r;
    int kind, n;

    printf("=========== 表达式转换（前缀式 / 中缀式 / 后缀式）===========\n");
    printf("  1 -- 输入中缀式，例如 (3+4)*2\n");
    printf("  2 -- 输入后缀式，例如 3 4 + 2 *\n");
    printf("  3 -- 输入前缀式，例如 * + 3 4 2\n");
    printf("  0 -- 退出\n");
    printf("==========================================================\n");

    while (1) {
        printf("\n请选择 0-3：");
        if (scanf("%d", &kind) != 1)
            break;
        if (kind == 0)
            break;
        if (kind < 1 || kind > 3) {
            printf("只能输入 0 到 3。\n");
            while (getchar() != '\n')
                ;
            continue;
        }
        while (getchar() != '\n')
            ;                                  /* 清掉这一行剩下的字符 */

        printf("请输入表达式：");
        if (fgets(s, MAXSTR, stdin) == NULL)
            break;
        Trim(s);
        if (s[0] == '\0') {
            printf("表达式不能为空。\n");
            continue;
        }

        if (kind == 1) {
            if (!InfixToPostfix(s, token, &n))
                continue;
        } else {
            if (!Split(s, token, &n))
                continue;
        }

        if (!BuildExpr(token, n, kind == 3, &r))
            continue;

        printf("\n前缀式：%s\n", r.pre);
        printf("中缀式：%s\n", r.mid);
        printf("后缀式：%s\n", r.post);
    }

    printf("程序结束。\n");
    return 0;
}

