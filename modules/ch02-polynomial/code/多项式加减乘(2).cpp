#include <stdio.h>
#include <stdlib.h>

typedef struct lnode {
    float coef;          // 系数
    int   expn;          // 指数
    struct lnode *next;  // 指向下一项
} lnode, *polynomial;

// 初始化空多项式（带头结点）
void initpoly(polynomial *p)
{
    *p = (lnode *)malloc(sizeof(lnode));
    (*p)->next = NULL;
}

// 尾插一项
void lastadd(polynomial p, float c, int e)
{
    lnode *s = (lnode *)malloc(sizeof(lnode));
    s->coef = c;
    s->expn = e;
    s->next = NULL;

    lnode *r = p;
    while(r->next != NULL) r = r->next;
    r->next = s;
}

// 打印多项式
void printpoly(polynomial p)
{
    lnode *q = p->next;
    if(q == NULL) { printf("0\n"); return; }

    int first = 1;
    while(q != NULL)
    {
        float c = q->coef;
        int   e = q->expn;

        if(first)
        {
            if(c < 0) { printf("-"); c = -c; }
            first = 0;
        }
        else
        {
            if(c > 0) printf("+");
            else    { printf("-"); c = -c; }
        }

        if(e == 0)      printf("%g", c);
        else if(e == 1) printf("%gx", c);
        else            printf("%gx^%d", c, e);

        q = q->next;
    }
    printf("\n");
}

// 加法：C = A + B
void addpoly(polynomial A, polynomial B, polynomial *C)
{
    initpoly(C);

    lnode *pa = A->next;
    lnode *pb = B->next;
    lnode *r  = *C;

    while(pa != NULL && pb != NULL)
    {
        lnode *s;
        if(pa->expn > pb->expn)
        {
            s = (lnode *)malloc(sizeof(lnode));
            s->coef = pa->coef;
            s->expn = pa->expn;
            s->next = NULL;
            r->next = s; r = s;
            pa = pa->next;
        }
        else if(pa->expn < pb->expn)
        {
            s = (lnode *)malloc(sizeof(lnode));
            s->coef = pb->coef;
            s->expn = pb->expn;
            s->next = NULL;
            r->next = s; r = s;
            pb = pb->next;
        }
        else
        {
            float sum = pa->coef + pb->coef;
            if(sum != 0)
            {
                s = (lnode *)malloc(sizeof(lnode));
                s->coef = sum;
                s->expn = pa->expn;
                s->next = NULL;
                r->next = s; r = s;
            }
            pa = pa->next;
            pb = pb->next;
        }
    }

    while(pa != NULL)
    {
        lnode *s = (lnode *)malloc(sizeof(lnode));
        s->coef = pa->coef;
        s->expn = pa->expn;
        s->next = NULL;
        r->next = s; r = s;
        pa = pa->next;
    }
    while(pb != NULL)
    {
        lnode *s = (lnode *)malloc(sizeof(lnode));
        s->coef = pb->coef;
        s->expn = pb->expn;
        s->next = NULL;
        r->next = s; r = s;
        pb = pb->next;
    }
}

// 减法：C = A - B = A + (-B)
void minuspoly(polynomial A, polynomial B, polynomial *C)
{
    polynomial D;
    initpoly(&D);

    lnode *pb = B->next;
    lnode *r  = D;
    while(pb != NULL)
    {
        lnode *s = (lnode *)malloc(sizeof(lnode));
        s->coef = -pb->coef;
        s->expn = pb->expn;
        s->next = NULL;
        r->next = s; r = s;
        pb = pb->next;
    }

    addpoly(A, D, C);
}

// 乘法：C = A * B
void multpoly(polynomial A, polynomial B, polynomial *C)
{
    initpoly(C);

    for(lnode *pa = A->next; pa != NULL; pa = pa->next)
    {
        polynomial T;
        initpoly(&T);

        lnode *r = T;
        for(lnode *pb = B->next; pb != NULL; pb = pb->next)
        {
            lnode *s = (lnode *)malloc(sizeof(lnode));
            s->coef = pa->coef * pb->coef;
            s->expn = pa->expn + pb->expn;
            s->next = NULL;
            r->next = s; r = s;
        }

        polynomial tmp;
        addpoly(*C, T, &tmp);
        *C = tmp;
    }
}

// 释放链表
void freepoly(polynomial p)
{
    lnode *q = p;
    while(q != NULL)
    {
        lnode *t = q->next;
        free(q);
        q = t;
    }
}

int main()
{
    // A(x) = 3x^5 + 2x^3 + 5x + 7
    polynomial A;
    initpoly(&A);
    lastadd(A, 3, 5);
    lastadd(A, 2, 3);
    lastadd(A, 5, 1);
    lastadd(A, 7, 0);

    // B(x) = x^7 + 6x^6 + 2.5x^5 + 7x^4 + 9x
    polynomial B;
    initpoly(&B);
    lastadd(B, 1, 7);
    lastadd(B, 6, 6);
    lastadd(B, 2.5, 5);
    lastadd(B, 7, 4);
    lastadd(B, 9, 1);

    printf("A(x) = "); printpoly(A);
    printf("B(x) = "); printpoly(B);

    polynomial C;

    printf("\n加法\n");
    addpoly(A, B, &C);
    printf("A + B = "); printpoly(C);

    printf("\n减法\n");
    minuspoly(A, B, &C);
    printf("A - B = "); printpoly(C);

    printf("\n乘法\n");
    multpoly(A, B, &C);
    printf("A * B = "); printpoly(C);

    freepoly(A);
    freepoly(B);
    freepoly(C);

    return 0;
}
