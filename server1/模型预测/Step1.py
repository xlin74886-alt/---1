import os
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from pylab import mpl
mpl.rcParams['font.sans-serif'] = ['MicroSoft YaHei']

# Clear console (not applicable in Python)
# Clear all variables (not applicable in Python)
# Close all figures (not applicable in Python)

'''
    %% ………………采用 Bearing1_1  作为训练集………………
'''
# Full life vibration signal
strr = '\Learning_set\Bearing1_1'
file_path = os.getcwd() + strr  # File folder path
csv_acc_path_list = [f for f in os.listdir(file_path) if f.startswith('acc') and f.endswith('.csv')]  # Get all csv files in the folder
csv_acc_num = len(csv_acc_path_list)  # Get total number of files
csv_acc_data = []

if csv_acc_num > 0:  # If there are files that meet the condition
    for j in range(csv_acc_num):  # Read files one by one
        csv_acc_name = csv_acc_path_list[j]  # File name
        csv_acc = pd.read_csv(os.path.join(file_path, csv_acc_name), header=None)
        csv_acc_data.append(csv_acc.values)    
        print(f'{csv_acc_num} {j+1} {os.path.join(file_path, csv_acc_name)}')  # Display the name of the file being processed

# Merge matrix time * channel
channel = 6  # Number of signal channels
csv_acc_data = np.array(csv_acc_data)
csv_acc_data_change = np.transpose(csv_acc_data, (2, 0, 1))
csv_acc_data = csv_acc_data_change.reshape(channel, -1).T  # Combine all data in order

# %% 全寿命振动信号信号的时域图
plt.figure()
import matplotlib
plt.subplot(211)
plt.plot(csv_acc_data[:, 4])
plt.title('Bearing1-1\n水平振动信号')
plt.subplot(212)
plt.plot(csv_acc_data[:, 5])
plt.title('竖直振动信号')
plt.tight_layout()
plt.ioff()  # 关闭交互模式
plt.savefig("绘图保存/" + "Bearing1-1振动信号绘图.png")
plt.show()


da = csv_acc_data[:, 4]  # Only take horizontal vibration signal.

data_Bearing1_1 = []

for i in range(csv_acc_num):
    hh = da[2560 * i:2560 * (i + 1)]  # Each 2560 points as a group
    data_Bearing1_1.append(hh)

data_Bearing1_1 = np.array(data_Bearing1_1)


'''
    %% ………………采用 Bearing1_2  作为训练集………………
'''
# Full life vibration signal
strr = '\Learning_set\Bearing1_2'
file_path = os.getcwd() + strr  # File folder path
csv_acc_path_list = [f for f in os.listdir(file_path) if f.startswith('acc') and f.endswith('.csv')]  # Get all csv files in the folder
csv_acc_num = len(csv_acc_path_list)  # Get total number of files
csv_acc_data = []

if csv_acc_num > 0:  # If there are files that meet the condition
    for j in range(csv_acc_num):  # Read files one by one
        csv_acc_name = csv_acc_path_list[j]  # File name
        csv_acc = pd.read_csv(os.path.join(file_path, csv_acc_name), header=None)
        csv_acc_data.append(csv_acc.values)    
        print(f'{csv_acc_num} {j+1} {os.path.join(file_path, csv_acc_name)}')  # Display the name of the file being processed

# Merge matrix time * channel
channel = 6  # Number of signal channels
csv_acc_data = np.array(csv_acc_data)
csv_acc_data_change = np.transpose(csv_acc_data, (2, 0, 1))
csv_acc_data = csv_acc_data_change.reshape(channel, -1).T

# Full life vibration signal time domain graph
plt.figure()
import matplotlib
plt.subplot(211)
plt.plot(csv_acc_data[:, 4])
plt.title('Bearing1-2\n水平振动信号')
plt.subplot(212)
plt.plot(csv_acc_data[:, 5])
plt.title('竖直振动信号')
plt.tight_layout()
plt.ioff()  # 关闭交互模式
plt.savefig("绘图保存/" + "Bearing1-2振动信号绘图.png")
plt.show()


da = csv_acc_data[:, 4]  # Only take horizontal vibration signal.
data_Bearing1_2 = []

for i in range(csv_acc_num):
    hh = da[2560 * i:2560 * (i + 1)]
    data_Bearing1_2.append(hh)

data_Bearing1_2 = np.array(data_Bearing1_2)


'''
    %% ………………采用 Bearing1_3  作为测试集………………
'''
# Full life vibration signal
strr = '\Test_Set\Bearing1_3'
file_path = os.getcwd() + strr  # File folder path
csv_acc_path_list = [f for f in os.listdir(file_path) if f.startswith('acc') and f.endswith('.csv')]  # Get all csv files in the folder
csv_acc_num = len(csv_acc_path_list)  # Get total number of files
csv_acc_data = []

if csv_acc_num > 0:  # If there are files that meet the condition
    for j in range(csv_acc_num):  # Read files one by one
        csv_acc_name = csv_acc_path_list[j]  # File name
        csv_acc = pd.read_csv(os.path.join(file_path, csv_acc_name), header=None)
        csv_acc_data.append(csv_acc.values)
        print(f'{csv_acc_num} {j+1} {os.path.join(file_path, csv_acc_name)}')  # Display the name of the file being processed

# Merge matrix time * channel
channel = 6  # Number of signal channels
csv_acc_data = np.array(csv_acc_data)
csv_acc_data_change = np.transpose(csv_acc_data, (2, 0, 1))
csv_acc_data = csv_acc_data_change.reshape(channel, -1).T  # Combine all data in order

# %% 全寿命振动信号信号的时域图
plt.figure()
import matplotlib
plt.subplot(211)
plt.plot(csv_acc_data[:, 4])
plt.title('Bearing1-3\n水平振动信号')
plt.subplot(212)
plt.plot(csv_acc_data[:, 5])
plt.title('竖直振动信号')
plt.tight_layout()
plt.ioff()  # 关闭交互模式
plt.savefig("绘图保存/" + "Bearing1-3振动信号绘图.png")
plt.show()


da = csv_acc_data[:, 4]  # Only take horizontal vibration signal.

data_Bearing1_3 = []

for i in range(csv_acc_num):
    hh = da[2560 * i:2560 * (i + 1)]  # Each 2560 points as a group
    data_Bearing1_3.append(hh)

data_Bearing1_3 = np.array(data_Bearing1_3)




'''
    %% ………………采用 Bearing1_4  作为测试集………………
'''
# Full life vibration signal
strr = '\Test_Set\Bearing1_4'
file_path = os.getcwd() + strr  # File folder path
csv_acc_path_list = [f for f in os.listdir(file_path) if f.startswith('acc') and f.endswith('.csv')]  # Get all csv files in the folder
csv_acc_num = len(csv_acc_path_list)  # Get total number of files
csv_acc_data = []

if csv_acc_num > 0:  # If there are files that meet the condition
    for j in range(csv_acc_num):  # Read files one by one
        csv_acc_name = csv_acc_path_list[j]  # File name
        csv_acc = pd.read_csv(os.path.join(file_path, csv_acc_name), header=None)
        csv_acc_data.append(csv_acc.values)
        print(f'{csv_acc_num} {j+1} {os.path.join(file_path, csv_acc_name)}')  # Display the name of the file being processed

# Merge matrix time * channel
channel = 6  # Number of signal channels
csv_acc_data = np.array(csv_acc_data)
csv_acc_data_change = np.transpose(csv_acc_data, (2, 0, 1))
csv_acc_data = csv_acc_data_change.reshape(channel, -1).T  # Combine all data in order

# %% 全寿命振动信号信号的时域图
plt.figure()
import matplotlib
plt.subplot(211)
plt.plot(csv_acc_data[:, 4])
plt.title('Bearing1-4\n水平振动信号')
plt.subplot(212)
plt.plot(csv_acc_data[:, 5])
plt.title('竖直振动信号')
plt.tight_layout()
plt.ioff()  # 关闭交互模式
plt.savefig("绘图保存/" + "Bearing1-4振动信号绘图.png")
plt.show()


da = csv_acc_data[:, 4]  # Only take horizontal vibration signal.

data_Bearing1_4 = []

for i in range(csv_acc_num):
    hh = da[2560 * i:2560 * (i + 1)]  # Each 2560 points as a group
    data_Bearing1_4.append(hh)

data_Bearing1_4 = np.array(data_Bearing1_4)


np.savez('data', data_Bearing1_1=data_Bearing1_1, data_Bearing1_2=data_Bearing1_2,
         data_Bearing1_3=data_Bearing1_3, data_Bearing1_4=data_Bearing1_4)



