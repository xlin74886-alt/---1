import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from scipy.signal import savgol_filter
from scipy.optimize import fsolve
from pylab import mpl
mpl.rcParams['font.sans-serif'] = ['MicroSoft YaHei']

# 读取表格数据（例如 CSV 文件）
# 假设文件名为 'data.csv'，并且该文件包含一列名为 'column_name' 的数据
df = pd.read_csv('预测结果保存/BiLSTM-KAN-Bearing13测试集预测结果.csv')  # 替换为你的文件路径

# 查看前几行数据，确认文件已正确加载
print(df.head())

# 提取某一列数据，例如 'column_name'
T_sim_Bearing1_3 = df.values

# Bearing1_3测试集预测结果平滑处理
smooth_sim_Bearing1_3 = savgol_filter(T_sim_Bearing1_3.T, window_length=200, polyorder=1)
smooth_sim_Bearing1_3 = smooth_sim_Bearing1_3.T
# Bearing1_3测试集预测结果平滑处理前后绘图对比
plt.figure()
plt.plot(np.arange(len(T_sim_Bearing1_3)), T_sim_Bearing1_3, linewidth=1)
plt.plot(np.arange(len(smooth_sim_Bearing1_3)), smooth_sim_Bearing1_3, linewidth=2, color=[0.8500, 0.3250, 0.0980])
plt.legend(['平滑之前', '平滑之后'], loc='best')
plt.xlabel('t/10s')
plt.ylabel('趋势性量化健康指标')
plt.title('Bearing1-3预测结果平滑前后对比图')
plt.savefig('预测结果保存/Bearing1_3测试集预测结果平滑处理前后绘图对比.jpg')
plt.show()
#
# 采用多项式拟合Bearing1_3测试集预测结果平滑处理后的曲线
num = 3  # 采用3次多项式对曲线拟合
Bearing1_3_cut_off = 1801  # 官方给出的截断时间
Bearing1_3_Actuall_RUL = 573  # 官方给出的真实剩余寿命
Bearing1_3_Actuall_life = Bearing1_3_cut_off + Bearing1_3_Actuall_RUL  # 官方文档给出的截断寿命+实际剩余寿命
pp = np.polyfit(np.arange(len(T_sim_Bearing1_3)), smooth_sim_Bearing1_3, num)  # 多项式拟合
fitting_y = np.polyval(pp, np.arange(Bearing1_3_Actuall_life + 1))  # 采用拟合的曲线求取预测寿命

# 求取fitting_y等于1处的x值，用于绘图
p = np.zeros(4)
for i in range(len(pp)):
    p[-i-1] = pp[-i-1]

# xx,y = symbols('xx y')
def equation(x):
    return  p[0] * x**3 + p[1] * x**2 + p[2] * x + p[3] -1  # 构建方程

# 使用 fsolve 求解方程的根
x_initial_guess = 2000  # 初始猜测值，可以尝试不同的值
xx_sol = fsolve(equation, x_initial_guess)
x = min(xx_sol, key=lambda val: abs(val - Bearing1_3_Actuall_life))  # 取距离Bearing1_3_Actuall_life最近的点

# 绘制Bearing1_3测试集预测结果图
plt.figure()
plt.plot(np.arange(Bearing1_3_Actuall_life + 1), np.arange(Bearing1_3_Actuall_life + 1) / Bearing1_3_Actuall_life, color='k', linestyle='-', linewidth=2)  # 绘制真实的轴承寿命
plt.plot(np.arange(len(T_sim_Bearing1_3)), smooth_sim_Bearing1_3, color='m', linestyle='--', linewidth=2)  # 绘制平滑后的网络预测的寿命
fitting_y = fitting_y[fitting_y <= 1]  # 只保留小于等于1的值
plt.plot(np.arange(len(T_sim_Bearing1_3)), fitting_y[:len(smooth_sim_Bearing1_3)], color='b', linestyle='--', linewidth=2)  # 绘制拟合值
lenn = len(fitting_y[len(smooth_sim_Bearing1_3):])
plt.plot(np.arange(len(T_sim_Bearing1_3), len(T_sim_Bearing1_3) + lenn), fitting_y[len(smooth_sim_Bearing1_3):], color='r', linestyle='-', linewidth=2)  # 绘制拟合曲线的预测值
plt.axhline(1, color='b', linewidth=1.5)  # 绘制失效阈值
plt.xlabel('t/10s')
plt.ylabel('趋势性量化健康指标')
plt.ylim([0, 1.2])
plt.axvline(Bearing1_3_cut_off, color='k', linewidth=1, linestyle='--')
plt.axvline(x, color='k', linewidth=1, linestyle='--')
plt.axvline(Bearing1_3_Actuall_life, color='k', linewidth=1, linestyle='--')
plt.text(x - 100, 1.03, str(round(x)))
plt.text(Bearing1_3_Actuall_life - 100, 1.03, str(Bearing1_3_Actuall_life))
plt.text(Bearing1_3_cut_off -100, 1.03, str(Bearing1_3_cut_off))
plt.legend(['轴承实际寿命', '平滑后的', '三次函数拟合值', '预测HI', '失效阀值'], loc='best')
plt.savefig('预测结果保存/轴承Bearing1_3的RUL测试结果.jpg')
plt.show()


#
#


# 读取表格数据（例如 CSV 文件）
# 假设文件名为 'data.csv'，并且该文件包含一列名为 'column_name' 的数据
df = pd.read_csv('预测结果保存/BiLSTM-KAN-Bearing14测试集预测结果.csv')  # 替换为你的文件路径

# 查看前几行数据，确认文件已正确加载
print(df.head())

# 提取某一列数据，例如 'column_name'
T_sim_Bearing1_4 = df.values

# Bearing1_4测试集预测结果平滑处理
smooth_sim_Bearing1_4 = savgol_filter(T_sim_Bearing1_4.T, window_length=120, polyorder=2)
smooth_sim_Bearing1_4 = smooth_sim_Bearing1_4.T
# Bearing1_4测试集预测结果平滑处理前后绘图对比
plt.figure()
plt.plot(np.arange(len(T_sim_Bearing1_4)), T_sim_Bearing1_4, linewidth=1)
plt.plot(np.arange(len(smooth_sim_Bearing1_4)), smooth_sim_Bearing1_4, linewidth=2, color=[0.8500, 0.3250, 0.0980])
plt.legend(['平滑之前', '平滑之后'], loc='best')
plt.xlabel('t/10s')
plt.ylabel('趋势性量化健康指标')
plt.title('Bearing1-4预测结果平滑前后对比图')
plt.savefig('预测结果保存/Bearing1_4测试集预测结果平滑处理前后绘图对比.jpg')
plt.show()
#
# 采用多项式拟合Bearing1_4测试集预测结果平滑处理后的曲线
num = 3  # 采用3次多项式对曲线拟合
Bearing1_4_cut_off = 1138  # 官方给出的截断时间
Bearing1_4_Actuall_RUL = 339  # 官方给出的真实剩余寿命
Bearing1_4_Actuall_life = Bearing1_4_cut_off + Bearing1_4_Actuall_RUL  # 官方文档给出的截断寿命+实际剩余寿命
pp = np.polyfit(np.arange(len(T_sim_Bearing1_4)), smooth_sim_Bearing1_4, num)  # 多项式拟合
fitting_y = np.polyval(pp, np.arange(Bearing1_4_Actuall_life + 1))  # 采用拟合的曲线求取预测寿命

# 求取fitting_y等于1处的x值，用于绘图
p = np.zeros(4)
for i in range(len(pp)):
    p[-i-1] = pp[-i-1]

# xx,y = symbols('xx y')
def equation(x):
    return  p[0] * x**3 + p[1] * x**2 + p[2] * x + p[3] -1  # 构建方程

# 使用 fsolve 求解方程的根
x_initial_guess = 100  # 初始猜测值，可以尝试不同的值
xx_sol = fsolve(equation, x_initial_guess)
x = min(xx_sol, key=lambda val: abs(val - Bearing1_4_Actuall_life))  # 取距离Bearing1_4_Actuall_life最近的点

# 绘制Bearing1_4测试集预测结果图
plt.figure()
plt.plot(np.arange(Bearing1_4_Actuall_life + 1), np.arange(Bearing1_4_Actuall_life + 1) / Bearing1_4_Actuall_life, color='k', linestyle='-', linewidth=2)  # 绘制真实的轴承寿命
plt.plot(np.arange(len(T_sim_Bearing1_4)), smooth_sim_Bearing1_4, color='m', linestyle='--', linewidth=2)  # 绘制平滑后的网络预测的寿命
fitting_y = fitting_y[fitting_y <= 1]  # 只保留小于等于1的值
plt.plot(np.arange(len(T_sim_Bearing1_4)), fitting_y[:len(smooth_sim_Bearing1_4)], color='b', linestyle='--', linewidth=2)  # 绘制拟合值
lenn = len(fitting_y[len(smooth_sim_Bearing1_4):])
plt.plot(np.arange(len(T_sim_Bearing1_4), len(T_sim_Bearing1_4) + lenn), fitting_y[len(smooth_sim_Bearing1_4):], color='r', linestyle='-', linewidth=2)  # 绘制拟合曲线的预测值
plt.axhline(1, color='b', linewidth=1.5)  # 绘制失效阈值
plt.xlabel('t/10s')
plt.ylabel('趋势性量化健康指标')
plt.ylim([0, 1.2])
plt.axvline(Bearing1_4_cut_off, color='k', linewidth=1, linestyle='--')
plt.axvline(x, color='k', linewidth=1, linestyle='--')
plt.axvline(Bearing1_4_Actuall_life, color='k', linewidth=1, linestyle='--')
plt.text(x - 100, 1.03, str(round(x)))
plt.text(Bearing1_4_Actuall_life + 2, 1.03, str(Bearing1_4_Actuall_life))
plt.text(Bearing1_4_cut_off- 100, 1.03, str(Bearing1_4_cut_off))
plt.legend(['轴承实际寿命', '平滑后的', '三次函数拟合值', '预测HI', '失效阀值'], loc='best')
plt.savefig('预测结果保存/轴承Bearing1_4的RUL测试结果.jpg')
plt.show()


