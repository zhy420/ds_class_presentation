#include <stdio.h>
#include <stdlib.h>
#include <string.h>


typedef struct {
    char *ch;       
    int   length;   
} HString;



void print_line(void)
{
    printf("\n");
}


//1.字符串动态初始化
int StrAssign(HString *T, const char *chars)
{
    int   i, len;
    char *new_ch;


    if (T == NULL || chars == NULL) return 0;


    len = (int)strlen(chars);

    // 如果 T 原来已经申请过堆空间，先释放掉，防止内存泄漏 
    if (T->ch != NULL) {
        free(T->ch);
        T->ch = NULL;
    }
    T->length = 0;

    //空串直接返回，不申请内存 
    if (len == 0) return 1;

  
    new_ch = (char *)malloc(len * sizeof(char));
    if (new_ch == NULL) {
        fprintf(stderr, "malloc 失败\n");
        return 0;
    }

    for (i = 0; i < len; i++)
        new_ch[i] = chars[i];

    T->ch     = new_ch;
    T->length = len;
    return 1;
}


//2.串的拼接
int Concat(HString *T, const HString *S1, const HString *S2)
{
    int   total;
    char *new_ch;

    if (T == NULL || S1 == NULL || S2 == NULL) return 0;

    //拼接后的总长度 
    total = S1->length + S2->length;

    //拼接结果是空串的情况
    if (total == 0) {
        if (T->ch != NULL) { free(T->ch); T->ch = NULL; }
        T->length = 0;
        return 1;
    }

    // 按总长度申请新空间 
    new_ch = (char *)malloc(total * sizeof(char));
    if (new_ch == NULL) {
        fprintf(stderr, "malloc 失败\n");
        return 0;
    }


    if (S1->length > 0 && S1->ch != NULL)
        memcpy(new_ch, S1->ch, S1->length);


    if (S2->length > 0 && S2->ch != NULL)
        memcpy(new_ch + S1->length, S2->ch, S2->length);

 
    if (T->ch != NULL) free(T->ch);
    T->ch     = new_ch;
    T->length = total;
    return 1;
}


//3.求子串
int SubString(HString *Sub, const HString *S, int pos, int len)
{
    int   i;
    char *new_ch;

    if (Sub == NULL || S == NULL) return 0;


    if (pos < 1 || pos > S->length) {
        fprintf(stderr, "pos=%d 越界，合法范围 1~%d\n", pos, S->length);
        return 0;
    }


    if (len < 0) {
        fprintf(stderr, "len 不能为负数\n");
        return 0;
    }


    if (pos + len - 1 > S->length) {
        fprintf(stderr, "子串右边界 %d 越界（母串长 %d）\n",
                pos + len - 1, S->length);
        return 0;
    }

    //释放 Sub 原来的空间
    if (Sub->ch != NULL) { free(Sub->ch); Sub->ch = NULL; }
    Sub->length = 0;

    //len == 0 时子串为空，直接返回
    if (len == 0) return 1;

 
    new_ch = (char *)malloc(len * sizeof(char));
    if (new_ch == NULL) {
        fprintf(stderr, "malloc 失败\n");
        return 0;
    }

    /* 母串下标 = pos - 1 + i（i 从 0 到 len-1） */
    for (i = 0; i < len; i++)
        new_ch[i] = S->ch[pos - 1 + i];

    Sub->ch     = new_ch;
    Sub->length = len;
    return 1;
}



//4.字符串的比较（按ASCII码比较）
int StrCompare(const HString *S, const HString *T)
{
    int min_len, i;

    if (S == NULL || T == NULL) return 0;


    min_len = (S->length < T->length) ? S->length : T->length;

    //逐字符比较 
    for (i = 0; i < min_len; i++) {
        if (S->ch[i] != T->ch[i])
            return (int)((unsigned char)S->ch[i] - (unsigned char)T->ch[i]);
    }

    //前面都相同的话，长串更大
    return S->length - T->length;
}


//5.字符串的销毁
void DestroyString(HString *S)
{
    if (S == NULL) return;

    if (S->ch != NULL) {
        free(S->ch);
        S->ch = NULL; 
    }
    S->length = 0;
}


void PrintHString(const char *name, const HString *S)
{
    int i;
    printf("%s = \"", name);
    if (S == NULL || S->length <= 0 || S->ch == NULL) {
        printf("\"  (空串, 长度=0)\n");
        return;
    }
    for (i = 0; i < S->length; i++)
        putchar(S->ch[i]);
    printf("\"  (长度=%d)\n", S->length);
}



int read_line(char *buf, int bufsz)
{
    if (fgets(buf, bufsz, stdin) == NULL) {
        buf[0] = '\0';
        return 0;
    }

    buf[strcspn(buf, "\r\n")] = '\0';
    return 1;
}


//主函数
int main(void)
{
    HString S1 = {NULL, 0}, S2 = {NULL, 0};
    HString T  = {NULL, 0}, sub = {NULL, 0};
    char    buf[256];
    int     pos = 0, len = 0, cmp;

    print_line();
    printf("  堆分配动态字符串（HString）操作演示\n");
    print_line();

    //输入 S1 并初始化 
    printf("请输入第一个字符串 S1：");
    read_line(buf, sizeof(buf));
    StrAssign(&S1, buf);
    PrintHString("S1", &S1);

    //输入 S2 并初始化 
    printf("请输入第二个字符串 S2：");
    read_line(buf, sizeof(buf));
    StrAssign(&S2, buf);
    PrintHString("S2", &S2);

    print_line();

    //拼接 
    Concat(&T, &S1, &S2);
    printf("【拼接】T = S1 + S2\n");
    PrintHString("T", &T);

    print_line();

    //求子串 
    printf("请输入子串起始位置 pos（从1开始）：");
    read_line(buf, sizeof(buf));
    sscanf(buf, "%d", &pos);

    printf("请输入子串长度 len：");
    read_line(buf, sizeof(buf));
    sscanf(buf, "%d", &len);

    if (SubString(&sub, &T, pos, len)) {
        printf("【求子串】sub = T[%d .. %d]\n", pos, pos + len - 1);
        PrintHString("sub", &sub);
    } else {
        printf("子串提取失败（参数越界）\n");
    }

    print_line();

    //比较 
    cmp = StrCompare(&S1, &S2);
    printf("【比较】S1 与 S2：");
    if (cmp > 0)      printf("S1 > S2\n");
    else if (cmp < 0) printf("S1 < S2\n");
    else              printf("S1 == S2\n");

    print_line();

    // 销毁所有串 
    printf("【销毁】释放所有堆串内存...\n");
    DestroyString(&S1);
    DestroyString(&S2);
    DestroyString(&T);
    DestroyString(&sub);

    PrintHString("S1", &S1);
    PrintHString("S2", &S2);
    PrintHString("T",  &T);
    PrintHString("sub", &sub);

    print_line();
    printf("程序结束。\n");
    return 0;
}
