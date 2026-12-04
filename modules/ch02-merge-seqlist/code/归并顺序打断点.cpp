#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>
#include <stdlib.h>

#define MaxSize 100   
typedef int ElemType;

typedef struct {
    ElemType data[MaxSize];
    int length;
} SqList;

void PrintList(SqList L) {
    int i;
    printf("(共 %d 个元素)：", L.length);
    for (i = 0; i < L.length; i++) {
        printf("%d ", L.data[i]);
    }
    printf("\n");
}

void MergeList(SqList A, SqList B, SqList* C) {
    int i = 0, j = 0, k = 0;
    int t;

    C->length = 0;
    for (t = 0; t < MaxSize; t++)
        C->data[t] = 0;

    while (i < A.length && j < B.length) {


        if (A.data[i] <= B.data[j]) {
            C->data[k] = A.data[i];
            i++;
        }
        else {

            C->data[k] = B.data[j];
            j++;
        }
        k++;
        C->length = k;

    }


    while (i < A.length) {
        C->data[k] = A.data[i];
        i++;
        k++;
        C->length = k;
    }

    while (j < B.length) {
        C->data[k] = B.data[j];
        j++;
        k++;
        C->length = k;
    }


}


int main(void) {

    SqList A = { {3, 5, 8, 11}, 4 };
    SqList B = { {2, 6, 8, 9, 11, 15, 20}, 7 };
    SqList C;
    printf("有序表 A：");
    PrintList(A);
    printf("有序表 B：");
    PrintList(B);


    MergeList(A, B, &C);

    printf("归并结果 C：");
    PrintList(C);

    system("pause");
    return 0;
}