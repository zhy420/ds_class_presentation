#include <stdio.h>
typedef struct Triple{
    int row;
    int col;
    int value;
}Triple;
void Transpose(Triple start[],Triple end[],int count){
    int temp[8]={0};
    int i=0;
    int j=0;
    int n=0;
    for(j=0;j<count;j++){
        temp[start[j].col+1]++;
    }
    for(i=1;i<count;i++){
        temp[i]+=temp[i-1];
    }
    for(n=0;n<count;n++){
        end[temp[start[n].col]]=start[n];
        int swap=0;
        swap=end[temp[start[n].col]].col;
        end[temp[start[n].col]].col=end[temp[start[n].col]].row;
        end[temp[start[n].col]].row=swap;
        temp[start[n].col]++;
    }
}
int main(void){
    int arr[6][7]={0};
    arr[0][3]=22;
    arr[0][6]=15;
    arr[1][1]=11;
    arr[1][5]=17;
    arr[2][3]=-6;
    arr[3][5]=39;
    arr[4][0]=91;
    arr[5][2]=28;
    int i=0;
    int j=0;
    for(i=0;i<6;i++){
        for(j=0;j<7;j++){
            printf("%d",arr[i][j]);
            if(arr[i][j]<10&&arr[i][j]>=0){
                printf("  ");
            }
            else if(arr[i][j]<100||arr[i][j]<0){
                printf(" ");
            }
            printf(" ");
        }
        printf("\n");
    }

    int count=8;
    Triple start[8];
    Triple end[8];
    start[0].row=0; start[0].col=3; start[0].value=22;
    start[1].row=0; start[1].col=6; start[1].value=15;
    start[2].row=1; start[2].col=1; start[2].value=11;
    start[3].row=1; start[3].col=5; start[3].value=17;
    start[4].row=2; start[4].col=3; start[4].value=-6;
    start[5].row=3; start[5].col=5; start[5].value=39;
    start[6].row=4; start[6].col=0; start[6].value=91;
    start[7].row=5; start[7].col=2; start[7].value=28;
    Transpose(start,end,count);
    int brr[7][6]={0};
    i=0;
    for(i=0;i<8;i++){
        brr[end[i].row][end[i].col]=end[i].value;
    }
    printf("\n\n\n");
    i=0;
    j=0;
    for(i=0;i<7;i++){
        for(j=0;j<6;j++){
            printf("%d",brr[i][j]);
            if(brr[i][j]<10&&brr[i][j]>=0){
                printf("  ");
            }
            else if(brr[i][j]<100||brr[i][j]<0){
                printf(" ");
            }
            printf(" ");
        }
        printf("\n");
    }
    printf("\n\n\n");
    i=0;
    for(i=0;i<count;i++){
        printf("%d %d %d\n",end[i].row,end[i].col,end[i].value);
    }
    return 0;
}