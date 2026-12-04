#include <stdio.h>
#include <stdlib.h>

typedef struct TreeNode {
    int id;                 // 结点编号
    char data;              // 结点数据
    struct TreeNode* left;
    struct TreeNode* right;
} TreeNode;

/*
 * 根据前序遍历和中序遍历构建二叉树
 *
 * preorder: 前序遍历数组
 * inorder : 中序遍历数组
 * preLeft, preRight: 前序数组的当前范围
 * inLeft, inRight  : 中序数组的当前范围
 */
TreeNode* buildTree(const int preorder[],
    const int inorder[],
    const char data[],
    int preLeft,
    int preRight,
    int inLeft,
    int inRight) {
    if (preLeft > preRight || inLeft > inRight) {
        return NULL;
    }

    // 前序遍历的第一个结点就是当前子树的根结点
    int rootId = preorder[preLeft];

    // 在中序遍历中查找根结点
    int rootIndex = -1;
    for (int i = inLeft; i <= inRight; i++) {
        if (inorder[i] == rootId) {
            rootIndex = i;
            break;
        }
    }

    if (rootIndex == -1) {
        return NULL;
    }

    TreeNode* root = (TreeNode*)malloc(sizeof(TreeNode));
    if (root == NULL) {
        printf("内存分配失败！\n");
        exit(EXIT_FAILURE);
    }

    root->id = rootId;
    root->data = data[rootId];
    root->left = NULL;
    root->right = NULL;

    // 中序遍历中，根结点左边的结点数量
    int leftCount = rootIndex - inLeft;

    // 构建左子树
    root->left = buildTree(
        preorder,
        inorder,
        data,
        preLeft + 1,
        preLeft + leftCount,
        inLeft,
        rootIndex - 1
    );

    // 构建右子树
    root->right = buildTree(
        preorder,
        inorder,
        data,
        preLeft + leftCount + 1,
        preRight,
        rootIndex + 1,
        inRight
    );

    return root;
}

// 前序遍历
void preorderTraversal(TreeNode* root) {
    if (root == NULL) {
        return;
    }

    printf("%c ", root->data);
    preorderTraversal(root->left);
    preorderTraversal(root->right);
}

// 中序遍历
void inorderTraversal(TreeNode* root) {
    if (root == NULL) {
        return;
    }

    inorderTraversal(root->left);
    printf("%c ", root->data);
    inorderTraversal(root->right);
}

// 后序遍历
void postorderTraversal(TreeNode* root) {
    if (root == NULL) {
        return;
    }

    postorderTraversal(root->left);
    postorderTraversal(root->right);
    printf("%c ", root->data);
}

// 释放二叉树
void freeTree(TreeNode* root) {
    if (root == NULL) {
        return;
    }

    freeTree(root->left);
    freeTree(root->right);
    free(root);
}

int main(void) {
    /*
     * 结点编号：
     *
     *        1(-)
     *       /   \
     *     2(+)  3(/)
     *     / \   / \
     *   4(a) 5(*) 6(e) 7(f)
     *       / \
     *     8(b) 9(-)
     *         / \
     *       10(c) 11(d)
     */

     // 前序遍历：根、左、右
    int preorder[] = {
        1, 2, 4, 5, 8, 9, 10, 11, 3, 6, 7
    };

    // 中序遍历：左、根、右
    int inorder[] = {
        4, 2, 8, 5, 10, 9, 11, 1, 6, 3, 7
    };

    /*
     * data[id] 表示编号为 id 的结点数据。
     * data[0] 不使用。
     */
    char data[12] = {
        '\0',
        '-',   // 1
        '+',   // 2
        '/',   // 3
        'a',   // 4
        '*',   // 5
        'e',   // 6
        'f',   // 7
        'b',   // 8
        '-',   // 9
        'c',   // 10
        'd'    // 11
    };

    int nodeCount = sizeof(preorder) / sizeof(preorder[0]);

    TreeNode* root = buildTree(
        preorder,
        inorder,
        data,
        0,
        nodeCount - 1,
        0,
        nodeCount - 1
    );

    printf("构建后的前序遍历：");
    preorderTraversal(root);
    printf("\n");

    printf("构建后的中序遍历：");
    inorderTraversal(root);
    printf("\n");

    printf("构建后的后序遍历：");
    postorderTraversal(root);
    printf("\n");

    freeTree(root);

    return 0;
}