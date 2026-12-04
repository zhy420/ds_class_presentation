#include <stdio.h>
#include <stdlib.h>
#define stacksize 20

// 定义二叉树节点结构
typedef struct TreeNode 
{
    int val;
    struct TreeNode* lchild;
    struct TreeNode* rchild;
} TreeNode;

// 创建新节点
TreeNode* createNode(int val) 
{
    TreeNode* node = (TreeNode*)malloc(sizeof(TreeNode));
    node->val = val;
    node->lchild = NULL;
    node->rchild = NULL;
    return node;
}

// 新建树（-1表示NULL）
TreeNode* createTree(int arr[], int* index) 
{
    int val = arr[*index];
    (*index)++;

    if (val == -1) 
	{ // 遇到 -1 表示空节点
        return NULL;
    }

    TreeNode* root = createNode(val);

    // 递归建左子树和右子树
    root->lchild = createTree(arr, index);
    root->rchild = createTree(arr, index);

    return root;
}

// 访问节点函数
void visit(TreeNode* v) 
{
    if (v != NULL) 
	{
        printf("%d ", v->val);
    }
}

// 欧拉巡游核心函数
void eulerTour(TreeNode* v) 
{
    if (v == NULL) return;

    visit(v);  // 1. 刚到达节点（"左下"）

    if (v->lchild != NULL) 
	{
        eulerTour(v->lchild);
    }

    visit(v);  // 2. 从左子树回来（"左上右下"）

    if (v->rchild != NULL) 
	{
        eulerTour(v->rchild);
    }

    visit(v);  // 3. 从右子树回来（"右上"）
}
//利用栈实现前序遍历
void preO(TreeNode* BT) 
{
    TreeNode* S[stacksize]; //创建栈
    int top = -1;
    TreeNode* p = BT;
    do 
	{
        while (p != NULL) 
		{
            printf("%d ", p->val);  //前序输出
            if (p->rchild != NULL) 
			{
                S[++top] = p->rchild;  //将右子节点入栈
            }
            p = p->lchild; //左下
        }
        if (top != -1) 
		{
            p = S[top--]; //出栈，同时将指针指向出栈的节点
        }
    } while (p != NULL || top != -1);  //栈不为空或p不为空则执行do
}

//利用栈实现中序遍历
void inO(TreeNode* BT) 
{
    TreeNode* S[stacksize];
    int top = -1;
    TreeNode* p = BT;

    while (p != NULL || top != -1) 
	{
        while (p != NULL) 
		{
            S[++top] = p;      // 当前结点入栈
            p = p->lchild;     // 左下
        }

        p = S[top--];          // 弹出栈顶
        printf("%d ", p->val); 
        p = p->rchild;         // 转向右子树
    }
}

//利用栈进行后序遍历
void postO(TreeNode* BT) 
{
    TreeNode* S[stacksize];
    int top = -1;
    TreeNode* p = BT;
    TreeNode* LV = NULL;    //上一个访问的节点

    while (p != NULL || top != -1) 
	{
		 while (p != NULL) 
		{
            S[++top] = p;
            p = p->lchild;
        }
        if (top != -1) 
		{
            p = S[top];    //回退到父节点
            if (p->rchild != NULL && p->rchild != LV) 
			{   //右节点不为空且未被访问
                p = p->rchild;

            }
            else 
			{                   // 右子树为空或已访问则访问根
                printf("%d ", p->val);
                LV = p;
                top--;                 // 出栈
                p = NULL;              // 置空，避免重复入栈

            }
        }
    }
}

int main() {
    int Tree[] = {1,2,4,-1,-1,5,-1,-1,3,-1,6,-1,-1};

    int index = 0; 

    TreeNode* root = createTree(Tree, &index);
    /*         (1)
     *        /   \
     *      (2)   (3)
     *      / \     \
     *    (4) (5)   (6)
     */
   
    printf("欧拉巡游访问序列：\n");
    eulerTour(root);
    printf("\n\n");//欧拉巡游，每个节点访问三次

    printf("利用栈得到的前序遍历序列：\n");
    preO(root);
    printf("\n\n");//栈，前序

    printf("利用栈得到的中序遍历序列：\n");
    inO(root);
    printf("\n\n");//栈，中序

    printf("利用栈得到的后序遍历序列：\n");
    postO(root);
    printf("\n\n");//栈，后序

    return 0;
}
