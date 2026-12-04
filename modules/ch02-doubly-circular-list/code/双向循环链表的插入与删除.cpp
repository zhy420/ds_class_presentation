

#include <stdio.h>
#include <stdlib.h>

#define OK     1
#define ERROR  0
typedef int Status;
typedef int ElemType;

typedef struct DNode
{
    ElemType data;
    struct DNode *prior;
    struct DNode *next;
} DNode, *DLinkList;

DLinkList InitList()
{
    DLinkList h = (DLinkList)malloc(sizeof(DNode));
    if(h == NULL) return NULL;
    h->next = h;
    h->prior = h;
    return h;
}

Status InsertAfter(DNode *p, ElemType e)
{
    if(p == NULL) return ERROR;
    DNode *s = (DNode *)malloc(sizeof(DNode));
    if(s == NULL) return ERROR;
    s->data = e;
    s->next = p->next;
    s->prior = p;
    p->next->prior = s;
    p->next = s;
    return OK;
}

Status DeleteNode(DNode *p)
{
    if(p == NULL) return ERROR;
    if(p->next == p && p->prior == p) return ERROR;
    p->prior->next = p->next;
    p->next->prior = p->prior;
    free(p);
    return OK;
}

// d=1:正向从头数；d=0:反向从尾数
// idx: 第 idx 个数据结点（从1开始！用户友好）
// 找不到返回头结点 L
DNode* LocateByIndex(DLinkList L, int idx, int d)
{
    if(L == NULL || idx < 1) return L;
    DNode *p;
    int cnt = 1;
    if(d == 1)
        p = L->next;
    else
        p = L->prior;

    while(p != L && cnt < idx)
    {
        cnt++;
        if(d == 1)
            p = p->next;
        else
            p = p->prior;
    }
    return p;
}

// 按值定位（带方向d）
DNode* LocateByVal(DLinkList L, ElemType key, int d)
{
    if(L == NULL) return L;
    DNode *p;
    if(d == 1)
        p = L->next;
    else
        p = L->prior;

    while(p != L)
    {
        if(p->data == key) return p;
        if(d == 1) p = p->next;
        else p = p->prior;
    }
    return L;
}

Status Traverse(DLinkList L, int d)
{
    if(L == NULL) return ERROR;
    DNode *p;
    if(d == 1) p = L->next;
    else p = L->prior;
    if(p == L)
    {
        printf("(链表为空)\n");
        return OK;
    }
    while(p != L)
    {
        printf("%d ", p->data);
        if(d == 1) p = p->next;
        else p = p->prior;
    }
    printf("\n");
    return OK;
}

void DestroyList(DLinkList L)
{
    if(L == NULL) return;
    DNode *p = L->next;
    while(p != L)
    {
        DNode *q = p->next;
        free(p);
        p = q;
    }
    free(L);
}

// 预先填一些初始数据方便测试
void LoadDemo(DLinkList L)
{
    InsertAfter(L, 1);
    InsertAfter(L->prior, 2);
    InsertAfter(L->prior, 3);
    InsertAfter(L->prior, 4);
    InsertAfter(L->prior, 5);
}

int main(void)
{
    DLinkList L = InitList();
    LoadDemo(L);
    int choice, pos, val, d;
    DNode *p;

    printf("===== 双向循环链表交互演示 =====\n");
    printf("说明：d=1正向(从头)，d=0反向(从尾)；位置从1开始\n");

    while(1)
    {
        printf("\n【菜单】1=查看正向 2=查看反向 3=在第k个后插入 4=删除第k个 0=退出\n");
        printf("请输入操作：");
        if(scanf("%d", &choice) != 1) break;

        if(choice == 0) break;
        else if(choice == 1)
        {
            printf("正向："); Traverse(L, 1);
        }
        else if(choice == 2)
        {
            printf("反向："); Traverse(L, 0);
        }
        else if(choice == 3)
        {
            printf("输入查找方向(1从头/0从尾)、位置k、要插入的值：");
            scanf("%d %d %d", &d, &pos, &val);
            p = LocateByIndex(L, pos, d);
            if(p == L)
                printf("位置不存在！\n");
            else
            {
                if(InsertAfter(p, val) == OK)
                    printf("插入成功\n");
                else
                    printf("插入失败\n");
            }
        }
        else if(choice == 4)
        {
            printf("输入查找方向(1从头/0从尾)、要删除的位置k：");
            scanf("%d %d", &d, &pos);
            p = LocateByIndex(L, pos, d);
            if(p == L)
                printf("位置不存在！\n");
            else
            {
                if(DeleteNode(p) == OK)
                    printf("删除成功\n");
                else
                    printf("删除失败（不能删头结点）\n");
            }
        }
        else
        {
            printf("无效选项\n");
        }
    }

    DestroyList(L);
    printf("程序结束\n");
    return 0;
}

