#include <stdio.h>
#include <stdlib.h>

#define maxN 13
#define direct 4

typedef struct {
    int a, b;
    char dir;
} offsets;

int SeekPath(int map[maxN][maxN], offsets move[], int x, int y, int m, int p) {
    int i, g, h;
    if (x == m && y == p) return 1;
    for (i = 0; i < direct; i++) {
        g = x + move[i].a;
        h = y + move[i].b;
        if (g >= 0 && g < maxN && h >= 0 && h < maxN && map[g][h] == 0) {
            map[g][h] = 2;
            if (SeekPath(map, move, g, h, m, p)) {
                printf("(%d,%d,%c) ", g, h, move[i].dir);
                return 1;
            }
            map[g][h] = 22;
        }
    }
    return 0;
}

int main() {
    int i, j;
    int map[maxN][maxN] = {
        {1,1,1,1,1,1,1,1,1,1,1,1,1},
        {0,0,1,1,1,1,0,0,0,0,0,0,0},
        {1,0,1,1,1,1,0,1,1,1,1,1,1},
        {1,0,0,0,0,0,0,0,0,0,0,1,1},
        {1,0,1,1,1,1,0,1,0,1,1,1,1},
        {1,0,1,1,1,1,0,1,0,1,1,1,1},
        {1,0,1,1,1,1,0,0,0,1,1,1,1},
        {1,0,1,1,1,1,1,1,1,1,1,1,1},
        {1,0,1,1,1,1,1,1,1,1,1,1,1},
        {1,1,1,1,1,1,1,1,1,1,1,1,1},
        {1,1,1,1,1,1,1,1,1,1,1,1,1},
        {1,1,1,1,1,1,1,1,1,1,1,1,1},
        {1,1,1,1,1,1,1,1,1,1,1,1,1}
    };
    offsets move[direct];

    move[0].a = 0;  move[0].b = 1;  move[0].dir = 'E';
    move[1].a = 1;  move[1].b = 0;  move[1].dir = 'S';
    move[2].a = 0;  move[2].b = -1; move[2].dir = 'W';
    move[3].a = -1; move[3].b = 0;  move[3].dir = 'N';

    printf("迷宫(1=墙 0=通道):\n");
    for (i = 0; i < maxN; i++) {
        for (j = 0; j < maxN; j++)
            printf("%d ", map[i][j]);
        printf("\n");
    }

    int s = 1, t = 0, m = 1, p = 12;
    map[s][t] = 2;

    printf("\n搜寻路径为:\n");
    if (SeekPath(map, move, s, t, m, p)) {
        printf("(%d,%d,E)\n", s, t);
    } else {
        printf("未找到通路!\n");
    }

    printf("\n合并后的地图(0=通道 1=墙 2=最终路线 22=绕圈处):\n");
    for (i = 0; i < maxN; i++) {
        for (j = 0; j < maxN; j++)
            printf("%2d ", map[i][j]);
        printf("\n");
    }
    return 0;
}
