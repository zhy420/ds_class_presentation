# -*- coding: utf-8 -*-
"""
基于强化学习（Q-learning）的 8x8 迷宫寻路程序
================================================

教学场景：数据结构课程《栈的应用》一节
----------------------------------------
迷宫寻路是栈的经典应用场景——用栈做深度优先搜索（DFS）时，栈用来保存
"走过的路径"，一旦走进死胡同就不断弹栈（pop）实现回溯。

本程序改用强化学习来找路（不再是人工写死的 DFS 回溯规则，而是让智能体
通过"试错 + 奖励"自己学会怎么走），但仍然保留了栈的身影：
    每一轮（episode）行走时，用一个 Stack 把智能体依次经过的坐标
    push 进去，走完一轮后，可以用 pop 把整条路径反向取出——这正是栈
    "后进先出（LIFO）"特性在记录/回溯轨迹时的直接体现。

----------------------------------------------------------------
一、强化学习 / Q-learning 理论简述
----------------------------------------------------------------
强化学习的基本框架是一个智能体（Agent）与环境（Environment）的交互循环：
    1. 智能体观察当前状态 s（这里是它在迷宫中的坐标 (row, col)）；
    2. 根据某种策略选择一个动作 a（上/下/左/右）；
    3. 环境根据动作给出下一个状态 s' 和一个即时奖励 r；
    4. 智能体根据 (s, a, r, s') 更新自己的"经验"，并重复上述过程。

Q-learning 用一张表 Q(s, a) 记录"在状态 s 下执行动作 a，长期来看能获得
多少累计奖励"。每走一步就用下面的贝尔曼方程（Bellman Equation）更新：

    Q(s, a)  <-  Q(s, a) + alpha * [ r + gamma * max_a' Q(s', a') - Q(s, a) ]

    - alpha（学习率）：这一次新经验在多大程度上修正旧的估计值；
    - gamma（折扣因子）：越未来的奖励打多少折扣，gamma 越接近 1 越"有耐心"；
    - max_a' Q(s', a')：假设接下来都按最优动作走，能拿到的最大未来价值。

训练时智能体不能总是"抄近道"（只选当前看起来最好的动作），否则会错过
更优的路径，因此采用 epsilon-贪心策略：
    - 以 epsilon 的概率随机探索（尝试没走过的方向）；
    - 以 (1 - epsilon) 的概率选择当前 Q 值最大的动作（利用已学到的经验）。

训练很多轮（episode）之后，Q 表会收敛，再按"每一步都选 Q 值最大的动作"
（epsilon = 0，纯粹利用），就能走出一条（接近）最优路径。

----------------------------------------------------------------
二、奖励函数与惩罚函数的设计（越简单越好）
----------------------------------------------------------------
    到达终点（右下角）        : +100   （大奖励，鼓励尽快到达目标）
    撞墙（走出 8x8 边界）      :  -5    （惩罚，并且停在原地不动）
    普通移动一步              :  -1    （小惩罚，鼓励尽量走捷径、少走冤枉路）

这三条规则足够让智能体学会"绕开边界、用最少的步数到达终点"。
"""

import random

# ----------------------- 1. 环境（迷宫）参数 -----------------------
GRID_SIZE = 8                              # 8 x 8 的二维网格
START = (0, 0)                             # 左上角出发
GOAL = (GRID_SIZE - 1, GRID_SIZE - 1)      # 右下角结束

ACTIONS = ["up", "down", "left", "right"]
ACTION_DELTA = {                           # 坐标 (row, col)，row 向下为正
    "up":    (-1, 0),
    "down":  (1, 0),
    "left":  (0, -1),
    "right": (0, 1),
}

# ----------------------- 2. 奖励 / 惩罚函数 -----------------------
REWARD_GOAL = 100     # 到达终点的奖励
REWARD_WALL = -5      # 撞墙（越界）的惩罚
REWARD_STEP = -1      # 普通移动一步的惩罚（鼓励走最短路径）


def step(state, action):
    """环境的状态转移函数：给定当前坐标和动作，返回 (下一坐标, 奖励, 是否结束)"""
    r, c = state
    dr, dc = ACTION_DELTA[action]
    nr, nc = r + dr, c + dc

    if nr < 0 or nr >= GRID_SIZE or nc < 0 or nc >= GRID_SIZE:
        return state, REWARD_WALL, False          # 撞墙：原地不动，扣分

    next_state = (nr, nc)
    if next_state == GOAL:
        return next_state, REWARD_GOAL, True       # 到达终点：大奖励，结束本轮

    return next_state, REWARD_STEP, False           # 普通一步：小惩罚


# ----------------------- 3. 栈：记录每一轮走过的坐标 -----------------------
class Stack:
    """最简单的顺序栈实现：push / pop / peek / is_empty。

    在本程序中用它来记录智能体一轮（episode）内依次走过的坐标，
    体现"后进先出"的栈结构在轨迹记录与回溯中的应用。
    """

    def __init__(self):
        self._data = []

    def push(self, item):
        self._data.append(item)

    def pop(self):
        return self._data.pop()

    def peek(self):
        return self._data[-1]

    def is_empty(self):
        return len(self._data) == 0

    def to_list(self):
        """返回栈内元素的列表（从栈底到栈顶，即正向路径顺序）"""
        return list(self._data)


# ----------------------- 4. Q-learning 智能体 -----------------------
ALPHA = 0.1       # 学习率
GAMMA = 0.9       # 折扣因子
EPSILON = 0.2     # 探索率
EPISODES = 1000   # 训练轮数
MAX_STEPS = 200   # 每轮最多走的步数（防止无限循环）

# Q 表：用字典保存 Q(state, action)，初值全部为 0
Q = {(r, c, a): 0.0
     for r in range(GRID_SIZE)
     for c in range(GRID_SIZE)
     for a in ACTIONS}


def choose_action(state, epsilon):
    """epsilon-贪心策略：以 epsilon 概率随机探索，否则选 Q 值最大的动作"""
    if random.random() < epsilon:
        return random.choice(ACTIONS)
    q_values = [Q[(state[0], state[1], a)] for a in ACTIONS]
    best_q = max(q_values)
    best_actions = [a for a, q in zip(ACTIONS, q_values) if q == best_q]
    return random.choice(best_actions)   # 多个动作并列最优时随机挑一个


def run_episode(epsilon, record_path=False):
    """走一轮（一个 episode）。返回 (总步数, 总奖励, 路径坐标列表或 None)"""
    state = START
    path_stack = Stack() if record_path else None
    if record_path:
        path_stack.push(state)

    total_reward = 0
    steps = 0
    for steps in range(1, MAX_STEPS + 1):
        action = choose_action(state, epsilon)
        next_state, reward, done = step(state, action)

        # Q-learning 更新公式（贝尔曼方程）
        old_q = Q[(state[0], state[1], action)]
        next_max_q = max(Q[(next_state[0], next_state[1], a)] for a in ACTIONS)
        Q[(state[0], state[1], action)] = old_q + ALPHA * (reward + GAMMA * next_max_q - old_q)

        state = next_state
        total_reward += reward
        if record_path:
            path_stack.push(state)
        if done:
            break

    path = path_stack.to_list() if record_path else None
    return steps, total_reward, path


# ----------------------- 5. 训练过程（实验一） -----------------------
def train():
    reward_history = []
    steps_history = []
    for ep in range(1, EPISODES + 1):
        steps, total_reward, _ = run_episode(EPSILON)
        reward_history.append(total_reward)
        steps_history.append(steps)
        if ep % 100 == 0:
            avg_reward = sum(reward_history[-100:]) / 100
            avg_steps = sum(steps_history[-100:]) / 100
            print(f"训练进度 episode={ep:4d}  最近100轮平均奖励={avg_reward:7.2f}  "
                  f"平均步数={avg_steps:6.2f}")
    return reward_history, steps_history


# ----------------------- 6. 测试：用学到的策略走一轮（实验二） -----------------------
def test_run():
    """epsilon=0，纯粹按 Q 表选择最优动作，走出一条最终路径，并记录坐标"""
    steps, total_reward, path = run_episode(epsilon=0, record_path=True)
    return steps, total_reward, path


if __name__ == "__main__":
    print("=" * 60)
    print(f"迷宫大小：{GRID_SIZE} x {GRID_SIZE}    起点：{START}    终点：{GOAL}")
    print("=" * 60)

    print("\n【实验一】训练 Q-learning 智能体 ...")
    reward_history, steps_history = train()

    print("\n【实验二】训练完成后，用学到的策略走一轮最终路径：")
    final_steps, final_reward, final_path = test_run()
    print(f"总步数 = {final_steps}    总奖励 = {final_reward}")
    print("每一步的具体坐标（栈中从栈底到栈顶，即出发到结束的顺序）：")
    for i, coord in enumerate(final_path):
        print(f"  第{i:>3d}步: {coord}")

    print("\n用栈的 pop 操作，将路径反向取出（体现 LIFO：后进先出）：")
    replay_stack = Stack()
    for coord in final_path:
        replay_stack.push(coord)
    reversed_path = []
    while not replay_stack.is_empty():
        reversed_path.append(replay_stack.pop())
    print("  从终点回溯到起点：", reversed_path[:5], "...")
