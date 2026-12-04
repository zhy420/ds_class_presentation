#include <stdio.h>
#include <string.h>

#define MAXSIZE 255
#define OK 1
#define ERROR 0

/* ============================================================
 * 定义顺序串结构体
 * 注意：0号单元不存字符，从下标1开始存
 * ============================================================ */
typedef struct {
    char ch[MAXSIZE + 1]; // ch[0]不用，实际字符在ch[1]~ch[len]
    int len;              // 串的实际长度
} SString;

/* 辅助函数：将普通C字符串转为顺序串SString（下标从1开始） */
void StrAssign(SString *S, const char *str) {
    int i;
    S->len = strlen(str);
    for (i = 1; i <= S->len; i++) {
        S->ch[i] = str[i - 1];
    }
    S->ch[0] = '\0';
}

/* 辅助函数：打印数组 */
void printArray(const char *name, int arr[], int len) {
    printf("%s: [ ", name);
    for (int i = 1; i <= len; i++) {
        printf("%d ", arr[i]);
    }
    printf("]\n");
}

/* ============================================================
 * 1. 求Next数组
 * ============================================================ */
void GetNext(SString P, int next[]) {
    int j = 1, k = 0;
    next[1] = 0; // 初始化
    printf("--- 求解Next数组过程 ---\n");
    while (j < P.len) {
        if (k == 0 || P.ch[j] == P.ch[k]) {
            ++j;
            ++k;
            next[j] = k;
            printf("  ++j=%d, ++k=%d, 令 next[%d] = %d\n", j, k, j, k);
        } else {
            k = next[k]; // 回退
            printf("  失配，k回退 -> k = next[%d] = %d\n", k, next[k]);
        }
    }
    printArray("最终Next数组", next, P.len);
}

/* ============================================================
 * 2. 求Nextval数组
 * ============================================================ */
void GetNextval(SString P, int nextval[]) {
    int j = 1, k = 0;
    nextval[1] = 0; // 初始化
    printf("--- 求解Nextval数组过程 ---\n");
    while (j < P.len) {
        if (k == 0 || P.ch[j] == P.ch[k]) {
            ++j;
            ++k;
            // 修正的核心逻辑
            if (P.ch[j] != P.ch[k]) {
                nextval[j] = k;
                printf("  ++j=%d, ++k=%d, P[%d]!=P[%d] -> nextval[%d] = %d\n", j, k, j, k, j, k);
            } else {
                nextval[j] = nextval[k];
                printf("  ++j=%d, ++k=%d, P[%d]==P[%d] -> nextval[%d] = nextval[%d] = %d\n", j, k, j, k, j, k, nextval[k]);
            }
        } else {
            k = nextval[k]; // 回退
            printf("  失配，k回退 -> k = nextval[%d] = %d\n", k, nextval[k]);
        }
    }
    printArray("最终Nextval数组", nextval, P.len);
}

/* ============================================================
 * 3. 未修正的KMP匹配算法
 * ============================================================ */
int Index_KMP(SString S, SString P, int pos) {
    int i = pos, j = 1;
    int next[MAXSIZE];
    
    GetNext(P, next); // 先求Next数组
    printf("\n--- 开始未修正的KMP匹配 ---\n");
    
    while (i <= S.len && j <= P.len) {
        if (j == 0 || S.ch[i] == P.ch[j]) {
            ++i; 
            ++j;
            printf("  匹配: i=%d, j=%d 成功\n", i-1, j-1);
        } else {
            printf("  失配: i=%d, j=%d, S[%d]='%c' != P[%d]='%c' -> j = next[%d] = %d\n", 
                   i, j, i, S.ch[i], j, P.ch[j], j, next[j]);
            j = next[j]; // i不变，j回退
        }
    }
    if (j > P.len) {
        return i - P.len; // 匹配成功，返回位置
    }
    return 0; // 匹配失败
}

/* ============================================================
 * 4. 修正后的KMP匹配算法
 * ============================================================ */
int Index_KMP_Val(SString S, SString P, int pos) {
    int i = pos, j = 1;
    int nextval[MAXSIZE];
    
    GetNextval(P, nextval); // 先求Nextval数组
    printf("\n--- 开始修正版KMP匹配 (Nextval) ---\n");
    
    while (i <= S.len && j <= P.len) {
        if (j == 0 || S.ch[i] == P.ch[j]) {
            ++i; 
            ++j;
            printf("  匹配: i=%d, j=%d 成功\n", i-1, j-1);
        } else {
            printf("  失配: i=%d, j=%d, S[%d]='%c' != P[%d]='%c' -> j = nextval[%d] = %d\n", 
                   i, j, i, S.ch[i], j, P.ch[j], j, nextval[j]);
            j = nextval[j]; // i不变，j直接跳到nextval位置
        }
    }
    if (j > P.len) {
        return i - P.len;
    }
    return 0;
}

/* ============================================================
 * 主函数：对比演示
 * ============================================================ */
int main() {
    SString S, P;
    
    printf("====================================================\n");
    printf("案例1：\n");
    printf("主串S = aaabaaaab, 模式串P = aaaab\n");
    printf("====================================================\n");
    StrAssign(&S, "aaabaaaab");
    StrAssign(&P, "aaaab");
    
    printf("\n>>>> 未修正的KMP <<<<\n");
    int pos1 = Index_KMP(S, P, 1);
    if (pos1) printf("\n匹配成功，位置: %d\n", pos1);
    else printf("\n匹配失败\n");
    
    printf("\n>>>> 修正后的KMP (Nextval) <<<<\n");
    int pos2 = Index_KMP_Val(S, P, 1);
    if (pos2) printf("\n匹配成功，位置: %d\n", pos2);
    else printf("\n匹配失败\n");

    printf("\n\n====================================================\n");
    printf("案例2：\n");
    printf("主串S = ababcabcacbab, 模式串P = abcac\n");
    printf("====================================================\n");
    StrAssign(&S, "ababcabcacbab");
    StrAssign(&P, "abcac");
    
    printf("\n>>>> 修正后的KMP (Nextval) <<<<\n");
    int pos3 = Index_KMP_Val(S, P, 1);
    if (pos3) printf("\n匹配成功，位置: %d\n", pos3);
    else printf("\n匹配失败\n");

    return 0;
}
