
#include <stdio.h>

void Hanoi(int n, char A, char B, char C, int *cnt)
{
    if(n == 1)
    {
        printf("move top disk from peg %c to peg %c\n", A, C);
        (*cnt)++;
    }
    else
    {
        Hanoi(n-1, A, C, B, cnt);
        printf("move top disk from peg %c to peg %c\n", A, C);
        (*cnt)++;
        Hanoi(n-1, B, A, C, cnt);
    }
}

int main(void)
{
    int num = 4;
    int total = 0;
    Hanoi(num, 'A', 'B', 'C', &total);
    printf("\n总共移动：%d 次\n", total);
    return 0;
}
