#include <stdio.h>
#include <stdlib.h>

// 定义循环单链表结点
typedef struct Node {
    int id;           // 编号
    int password;     // 密码（对应图中的黄色方块数值）
    struct Node *next;
} Node;

// ① 建立循环单链表（逆序建表：头插法）
Node* createListReverse(int n, int passwords[]) {
    if (n <= 0) return NULL;
    Node *head = NULL;
    Node *tail = NULL;
    
    // 从 1 到 n 顺序读取输入
    for (int i = 1; i <= n; i++) {
        Node *newNode = (Node*)malloc(sizeof(Node));
        newNode->id = i;
        newNode->password = passwords[i-1];
        
        if (head == NULL) {
            // 第一个结点，自己指向自己，形成初始循环
            head = newNode;
            tail = newNode;
            head->next = head;
        } else {
            // 头插法核心三步（实现逆序）
            newNode->next = head; // 1. 新结点指向旧的头结点
            tail->next = newNode; // 2. 尾结点指向新结点（维持循环）
            head = newNode;       // 3. 头指针更新为新结点
        }
    }
    return head;
}

// ② 测试链表（遍历打印）
void printList(Node *head) {
    if (!head) return;
    Node *p = head;
    printf("当前链表(逆序): ");
    do {
        printf("[ID:%d, Pwd:%d] -> ", p->id, p->password);
        p = p->next;
    } while (p != head);
    printf("回到起点\n");
}

// ③ 编写游戏过程（约瑟夫环核心逻辑）
void josephusGame(Node *head, int initial_k) {
    if (!head) return;
    Node *p = head;
    Node *pre = head;
    
    // 让pre指向p的前驱结点（即链表的尾结点）
    while (pre->next != p) {
        pre = pre->next;
    }

    printf("\n--- 游戏开始，初始报数上限 k = %d ---\n", initial_k);
    int count = 1; // 用于记录出圈顺序
    int k = initial_k; // 当前报数上限
    
    while (p->next != p) { // 当链表中不止一个结点时
        // 报数 k-1 次，同时移动 pre 和 p
        for (int i = 1; i < k; i++) {
            pre = p;
            p = p->next;
        }
        
        // 此时 p 指向要出圈的结点
        printf("第 %d 个出圈: ID = %d (密码 = %d)\n", count++, p->id, p->password);
        
        // 更新下一次的报数上限 k
        k = p->password;
        
        // 删除结点 p
        pre->next = p->next;
        Node *temp = p;
        p = p->next; // p 指向下一个结点
        free(temp);  // 释放内存
    }
    
    // 最后一个结点出圈
    printf("第 %d 个出圈: ID = %d (密码 = %d)\n", count++, p->id, p->password);
    printf("--- 游戏结束 ---\n");
    free(p);
}

int main() {
    int n = 5; // 为方便演示，人数设为5
    // 假设输入的密码依次为 3, 8, 1, 22, 4
    int passwords[] = {3, 8, 1, 22, 4}; 
    int initial_k = 3; // 假设初始报数上限为3

    printf("========== 测试逆序建立链表 ==========\n");
    Node *head = createListReverse(n, passwords);
    printList(head); // 这里会打印出 5->4->3->2->1

    printf("\n========== 约瑟夫环游戏过程 ==========\n");
    josephusGame(head, initial_k);

    return 0;
}
