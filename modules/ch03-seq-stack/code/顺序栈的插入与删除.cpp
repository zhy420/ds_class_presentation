#include <stdio.h>
#include <stdlib.h>
typedef struct {     /*顺序栈*/
    int *data;
    int top;        //栈顶下标，空栈为 -1
    int capacity;
} SeqStack;

void initStack(SeqStack *s, int cap) {       /*初始化*/
    s->data = (int*)malloc(sizeof(int) * cap);
    s->top = -1;
    s->capacity = cap;
}

int empty(SeqStack *s) {       /*判空*/
    return s->top == -1;
}

int full(SeqStack *s) {        /*判满*/
    return s->top == s->capacity - 1;
}

int push(SeqStack *s, int v) {     /*入栈*/
    if (full(s)) {
        printf("栈满，入栈失败\n");
        return 0;
    }
    s->data[++s->top] = v;   //top先加再存
    return 1;
}

int pop(SeqStack *s, int *v) {       /*出栈*/
    if (empty(s)) {
        printf("栈空，出栈失败\n");
        return 0;
    }
    *v = s->data[s->top--];  //先取再减
    return 1;
}

int top(SeqStack *s, int *v) {    /*取栈顶*/
    if (empty(s)) return 0;
    *v = s->data[s->top];
    return 1;
}

void printStack(SeqStack *s) {    /*从栈顶到栈底开始打印*/
    if (empty(s)) {
        printf("(empty)\n");
        return;
    }
    for (int i = s->top; i >= 0; i--)
        printf("%d ", s->data[i]);
    printf("\n");
}

int main() {
    SeqStack s;
    int cap;
    printf("please input the capacity of the stack:\n");
    scanf("%d", &cap);
    initStack(&s, cap);

    /*入栈*/
    printf("please input elements to push, input 0 to end:\n");
    while (1) {
        int v;
        scanf("%d", &v);
        if (v == 0) break;
        if (!push(&s, v)) break;
    }
    printf("stack after push:\n");
    printStack(&s);
    /*出栈 n 个*/
    int n;
    printf("please input the number of pop:\n");
    scanf("%d", &n);
    printf("popped elements: ");
    for (int i = 0; i < n; i++) {
        int v;
        if (!pop(&s, &v)) break;
        printf("%d ", v);
    }
    printf("\n");
    printf("stack after pop:\n");
    printStack(&s);
    /*再入栈*/
    printf("please input elements to push again, input 0 to end:\n");
    while (1) {
        int v;
        scanf("%d", &v);
        if (v == 0) break;
        if (!push(&s, v)) break;
    }

    printf("final stack:\n");
    printStack(&s);

    free(s.data);
    return 0;
}
