#include <stdio.h>
#include <stdlib.h>

typedef struct TreeNode {
    char data;
    struct TreeNode *left;
    struct TreeNode *right;
} TreeNode;

TreeNode *CreateBiTree(const char **sequence, int *valid) {
    if (!*valid) {
        return NULL;
    }

    if (**sequence == '\0') {
        *valid = 0;
        return NULL;
    }

    char data = **sequence;
    ++(*sequence);

    if (data == '#') {
        return NULL;
    }

    TreeNode *node = (TreeNode *)malloc(sizeof(TreeNode));
    if (node == NULL) {
        fprintf(stderr, "Memory allocation failed.\n");
        exit(EXIT_FAILURE);
    }

    node->data = data;
    node->left = CreateBiTree(sequence, valid);
    node->right = CreateBiTree(sequence, valid);

    return node;
}

void PreOrder(const TreeNode *root) {
    if (root == NULL) {
        return;
    }

    printf("%c ", root->data);
    PreOrder(root->left);
    PreOrder(root->right);
}

void InOrder(const TreeNode *root) {
    if (root == NULL) {
        return;
    }

    InOrder(root->left);
    printf("%c ", root->data);
    InOrder(root->right);
}

void PostOrder(const TreeNode *root) {
    if (root == NULL) {
        return;
    }

    PostOrder(root->left);
    PostOrder(root->right);
    printf("%c ", root->data);
}

int LeafNodeCount(const TreeNode *root) {
    if (root == NULL) {
        return 0;
    }

    if (root->left == NULL && root->right == NULL) {
        return 1;
    }

    return LeafNodeCount(root->left) + LeafNodeCount(root->right);
}

int NodeCount(const TreeNode *root) {
    if (root == NULL) {
        return 0;
    }

    return 1 + NodeCount(root->left) + NodeCount(root->right);
}

int TreeDepth(const TreeNode *root) {
    if (root == NULL) {
        return 0;
    }

    int leftDepth = TreeDepth(root->left);
    int rightDepth = TreeDepth(root->right);

    return 1 + (leftDepth > rightDepth ? leftDepth : rightDepth);
}

void FreeTree(TreeNode *root) {
    if (root == NULL) {
        return;
    }

    FreeTree(root->left);
    FreeTree(root->right);
    free(root);
}

int main(void) {
    char sequence[1024];

    printf("Enter the preorder extended sequence (# for empty nodes): ");
    if (scanf("%1023s", sequence) != 1) {
        fprintf(stderr, "Failed to read input.\n");
        return EXIT_FAILURE;
    }

    const char *cursor = sequence;
    int valid = 1;
    TreeNode *root = CreateBiTree(&cursor, &valid);

    if (!valid || *cursor != '\0') {
        FreeTree(root);
        fprintf(stderr, "Invalid preorder extended sequence.\n");
        return EXIT_FAILURE;
    }

    printf("PreOrder: ");
    PreOrder(root);
    printf("\n");

    printf("InOrder: ");
    InOrder(root);
    printf("\n");

    printf("PostOrder: ");
    PostOrder(root);
    printf("\n");

    printf("Leaf nodes: %d\n", LeafNodeCount(root));
    printf("Total nodes: %d\n", NodeCount(root));
    printf("Tree depth: %d\n", TreeDepth(root));

    FreeTree(root);
    return 0;
}
    /*
              A
            /   \
           B     C
          / \   / \
         D   E F   G
    */
