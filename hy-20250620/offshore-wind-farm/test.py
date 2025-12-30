# -*- coding: utf-8 -*-
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Circle
from matplotlib.patheffects import withStroke

# 高级字体配置
plt.rcParams['font.sans-serif'] = ['Microsoft YaHei']  # 更优雅的微软雅黑
plt.rcParams['axes.unicode_minus'] = False
plt.rcParams['font.weight'] = 'medium'  # 全局字体加粗
plt.rcParams['axes.facecolor'] = '#f8f9fa'  # 更柔和的背景色

# 数据准备
labels = ['现实型(R)', '研究型(I)', '传统型(C)', '企业型(E)', '社会型(S)', '艺术型(A)', '创新性(N)', '技术性(T)']
personal = [85, 78, 70, 65, 80, 45, 60, 75]
industry = [75, 70, 65, 60, 50, 40, 55, 70]

angles = np.linspace(0, 2*np.pi, len(labels), endpoint=False).tolist()
angles += angles[:1]  # 闭合图形
personal += personal[:1]
industry += industry[:1]

# 创建画布
fig = plt.figure(figsize=(12, 10), dpi=150, facecolor='#ffffff')
ax = fig.add_subplot(111, polar=True)

# 定制颜色方案 - 更现代的配色
tech_blue = '#3867d6'  # 更鲜明的蓝色
industry_red = '#eb4d4b'  # 更鲜明的红色
bg_color = '#f8f9fa'  # 背景色
grid_color = '#dfe4ea'  # 网格线颜色
text_color = '#2f3542'  # 文字颜色
annotation_color = '#57606f'  # 注释文字颜色

# 添加背景圆环
for radius in [20, 40, 60, 80, 100]:
    circle = Circle((0, 0), radius, transform=ax.transData._b, 
                   fill=True, alpha=0.03, color=tech_blue)
    ax.add_artist(circle)

# 绘制数据层
ax.plot(angles, personal, color=tech_blue, linewidth=3.5, 
        marker='o', markersize=12, markeredgecolor='white', markeredgewidth=2,
        markerfacecolor=tech_blue, label='个人能力值', zorder=10)

ax.plot(angles, industry, color=industry_red, linewidth=2.5, 
        linestyle='--', marker='s', markersize=9,
        markerfacecolor='white', markeredgecolor=industry_red, markeredgewidth=2,
        label='行业基准线', zorder=5)

# 渐变填充
ax.fill(angles, personal, color=tech_blue, alpha=0.2)

# 极坐标网格优化
ax.grid(linewidth=1.2, color=grid_color, linestyle='--', alpha=0.8)
ax.set_theta_offset(np.pi/2)
ax.set_theta_direction(-1)
ax.set_ylim(0, 110)  # 扩大一点范围，让标签有空间

# 径向标签美化
ax.set_rgrids(
    radii=[20, 40, 60, 80, 100],
    angle=75,  # 对齐角度
    labels=['20%', '40%', '60%', '80%', '100%'],
    fontsize=12,
    color=annotation_color,
    verticalalignment='center'
)
ax.spines['polar'].set_color(grid_color)
ax.spines['polar'].set_linewidth(1.5)

# 维度标签设计 - 放在雷达图的各个角上
for angle, label in zip(angles[:-1], labels):
    # 将标签放在雷达图的边缘
    label_distance = 110  # 使用与ylim相同的最大值，确保标签在图的边缘
    rotation = 0  # 默认不旋转
    
    # 根据标签位置调整旋转角度
    if label == '现实型(R)':
        rotation = 0
    elif label == '社会型(S)':
        rotation = 0
    else:
        rotation = np.degrees(angle)-90 if angle < np.pi else np.degrees(angle)+90
        
    text = ax.text(
        angle, label_distance, label,
        ha='center', va='center',
        fontsize=14,
        fontweight='bold',
        color=text_color,
        rotation_mode='anchor',
        rotation=rotation,
        path_effects=[withStroke(linewidth=3, foreground='white')]
    )

# 数据标记增强 - 带有小气泡背景
for angle, val, color in zip(angles[:-1], personal[:-1], [tech_blue]*len(personal[:-1])):
    ax.text(
        angle, val+8, f'{val}%',  # 增加垂直偏移，避免与线重叠
        ha='center', va='center',
        fontsize=12,
        color='white',
        fontweight='bold',
        bbox=dict(boxstyle="round,pad=0.3", fc=color, ec="none", alpha=0.9)
    )

# 图例和标题 - 更精致的设计
legend = plt.legend(
    loc='upper left',
    bbox_to_anchor=(1.05, 1),
    frameon=True,
    labelspacing=1.5,
    fontsize=13,
    framealpha=0.7,
    edgecolor=grid_color,
    facecolor='white',
    borderpad=1.2
)

plt.title(
    "工业视觉检测工程师职业适配度分析",
    fontsize=22,
    pad=70,  # 增加标题与图表的距离
    color=text_color,
    fontweight='bold'
)

plt.suptitle(
    "基于霍兰德职业兴趣模型",
    fontsize=16,
    y=0.98,  # 调整副标题位置，更靠近顶部
    color=annotation_color,
    fontweight='medium'
)

# 添加注释说明
plt.annotate(
    '数据来源：2023年智能制造人才发展报告',
    xy=(0.5, -0.15),  # 调整注释位置，远离图表
    xycoords='axes fraction',
    ha='center',
    fontsize=11,
    color=annotation_color,
    bbox=dict(boxstyle="round,pad=0.5", fc='white', ec=grid_color, alpha=0.8)
)

# 添加水印
fig.text(0.95, 0.05, '© 2023 人才分析中心', 
         fontsize=9, color=annotation_color, alpha=0.7,
         ha='right', va='bottom', style='italic')

plt.tight_layout()
plt.subplots_adjust(right=0.8, bottom=0.1, top=0.85)  # 调整图表边距，为各元素留出更多空间
plt.show()