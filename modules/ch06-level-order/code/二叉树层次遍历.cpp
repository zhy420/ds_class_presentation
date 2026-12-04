#include <stdio.h>
#include <stdlib.h>

#define QUEUE_SIZE 20

/* 二叉树结点 */
typedef struct BiTNode {
    char data;
    struct BiTNode* left;
    struct BiTNode* right;
} BiTNode;

/* 队列 */
typedef struct {
    BiTNode* data[QUEUE_SIZE];
    int front;
    int rear;
} Queue;

/* 创建一个二叉树结点 */
BiTNode* createNode(char data)
{
    BiTNode* node = (BiTNode*)malloc(sizeof(BiTNode));

    if (node == NULL) {
        printf("内存分配失败！\n");
        exit(EXIT_FAILURE);
    }

    node->data = data;
    node->left = NULL;
    node->right = NULL;

    return node;
}

/* 初始化队列 */
void initQueue(Queue* q)
{
    q->front = 0;
    q->rear = 0;
}

/* 判断队列是否为空 */
int isEmpty(Queue* q)
{
    return q->front == q->rear;
}

/* 判断队列是否已满 */
int isFull(Queue* q)
{
    return (q->rear + 1) % QUEUE_SIZE == q->front;
}

/* 入队 */
void enqueue(Queue* q, BiTNode* node)
{
    if (isFull(q)) {
        printf("队列已满！\n");
        exit(EXIT_FAILURE);
    }

    q->data[q->rear] = node;
    q->rear = (q->rear + 1) % QUEUE_SIZE;
}

/* 出队 */
BiTNode* dequeue(Queue* q)
{
    BiTNode* node;

    if (isEmpty(q)) {
        return NULL;
    }

    node = q->data[q->front];
    q->front = (q->front + 1) % QUEUE_SIZE;

    return node;
}

/* 二叉树层次遍历 */
void levelOrder(BiTNode* root)
{
    Queue q;
    BiTNode* p;

    if (root == NULL) {
        return;
    }

    initQueue(&q);     // 初始化队列，使队列从空状态开始

    /* 根结点入队 */
    enqueue(&q, root);

    /* 队列不为空时循环 */
    while (!isEmpty(&q)) {
        /* 取出队头结点 */
        p = dequeue(&q);

        /* 访问当前结点 */
        printf("%c ", p->data);

        /* 左子树入队 */
        if (p->left != NULL) {
            enqueue(&q, p->left);
        }

        /* 右子树入队 */
        if (p->right != NULL) {
            enqueue(&q, p->right);
        }
    }

    printf("\n");
}

/* 释放二叉树 */
void destroyTree(BiTNode* root)
{
    if (root == NULL) {
        return;
    }

    destroyTree(root->left);
    destroyTree(root->right);
    free(root);
}

int main(void)
{
    BiTNode* root;

    /*
     * 构造图片中的二叉树：

                 -
               /   \
              +     /
             / \   / \
            a   * e   f
               / \
              b   -
                 / \
                c   d
    */

    root = createNode('-');

    root->left = createNode('+');
    root->right = createNode('/');

    root->left->left = createNode('a');
    root->left->right = createNode('*');

    root->right->left = createNode('e');
    root->right->right = createNode('f');

    root->left->right->left = createNode('b');
    root->left->right->right = createNode('-');

    root->left->right->right->left = createNode('c');
    root->left->right->right->right = createNode('d');

    printf("二叉树的层次遍历结果：");
    levelOrder(root);

    destroyTree(root);

    return 0;
}