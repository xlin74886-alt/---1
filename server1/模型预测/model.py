# coding=UTF-8
import warnings
warnings.filterwarnings("ignore")  # 取消警告
import numpy as np
import sys
import os
import torch.optim as optim
import joblib
import matplotlib.pyplot as plt  # 导入matplotlib.pyplot模块，用于绘图
import torch
import torch.nn as nn
from Handwritten_network.ekan import BiLSTM_ekan, BiLSTM
class modelss:
    def __init__(self, fit_or_not,plotloss, epochs, batch, learning_rate, X_train, X_test, Y_train, n_out, or_dim):
        self.fit_or_not = fit_or_not
        self.X_train = X_train
        self.Y_train = Y_train
        self.X_test = X_test
        self.epochs = epochs  # 训练次数
        self.batch = batch  # 最小批训练大小
        self.plotloss = plotloss
        self.n_in = 1  # 输入前几个时刻数据
        self.or_dim = or_dim  # 前几刻数据所包含的维度，也就是列数
        self.n_out = n_out  # 输出节点个数
        self.learning_rate = learning_rate  # 学习率

        # 将预测结果保存到表格
        folder_path = "预测结果保存"
        if not os.path.exists(folder_path):
            os.makedirs(folder_path)
        self.result_model_dir = "预测结果保存/"

        # 将训练模型进行保存
        folder_path = "Save_models"
        if not os.path.exists(folder_path):
            os.makedirs(folder_path)
        self.trained_model_dir = "Save_models/"

    def run_BiLSTM_KAN(self, hidden_dim, num_layers):
        self.X_train = self.X_train.reshape((self.X_train.shape[0], self.n_in, self.or_dim))
        # 将训练集的输入数据X_train重塑成三维格式。
        # 结果是一个三维数组，其形状为[样本数量, 时间步长, 特征数量]。
        self.X_test = self.X_test.reshape((self.X_test.shape[0], self.n_in, self.or_dim))
        # 将训练集的输入数据X_test重塑成三维格式。
        # 结果是一个三维数组，其形状为[样本数量, 时间步长, 特征数量]。
        # 转换为torch数据

        X_TRAIN = torch.from_numpy(self.X_train).type(torch.Tensor)
        Y_TRAIN = torch.from_numpy(self.Y_train).type(torch.Tensor)
        X_TEST = torch.from_numpy(self.X_test).type(torch.Tensor)


        if self.fit_or_not == 1:

            # # 设置超参数
            # input_dim = or_dim  # 输入维度
            # output_dim = n_out  # 输出维度
            # hidden_dim = 128  # Feed Forward层（Attention后面的全连接网络）的隐藏层的神经元数量。该值越大，网络参数量越多，计算量越大。
            # num_layers = 2  # 层数
            # dropout_prob = 0.1  # dropout值。默认值为0.01
            # learning_rate = 0.001
            # num_epochs = 30
            # batch_size = 32
            # # seq_length = 10

            # 初始化模型、损失函数和优化器
            model = BiLSTM_ekan(self.or_dim, hidden_dim, num_layers, self.n_out)
            criterion = nn.MSELoss()
            optimizer = optim.Adam(model.parameters(), lr=self.learning_rate)

            # 初始化列表用于记录每个epoch的总损失
            epoch_losses = []

            for epoch in range(self.epochs):
                total_loss = 0  # 初始化当前epoch的总损失

                for i in range(0, self.X_train.shape[0], self.batch):
                    # zero out gradients for next pass
                    # pytorch accumulates gradients from backwards passes (convenient for RNNs)

                    batch_X = X_TRAIN[i:i + self.batch]
                    batch_y = Y_TRAIN[i:i + self.batch]
                    # 前向传播
                    output = model(batch_X)
                    # 计算损失
                    loss = criterion(output.squeeze(), batch_y)

                    optimizer.zero_grad()  # 清空优化器的梯度
                    loss.backward()  # 反向传播，计算梯度
                    optimizer.step()  # 更新模型参数
                    total_loss += loss.item()  # 累加当前batch的损失值到total_loss

                # 记录每个epoch的总损失
                epoch_losses.append(total_loss)

                # 在终端输出第多少轮和对应的loss
                print(f'Epoch {epoch + 1}, Loss: {total_loss}')

            # 绘制历史数据
            plt.plot(epoch_losses, label='train')
            # 绘制训练过程中的损失曲线。
            plt.legend()
            # 显示图例，方便识别每条曲线代表的数据集。
            plt.show()
            # 展示绘制的图像。

            # save the model
            joblib.dump(model, self.trained_model_dir + 'BiLSTM_KAN_model.joblib')

        else:
            model = joblib.load(self.trained_model_dir + 'BiLSTM_KAN_model.joblib')
        # 训练集预测
        # 模型评估
        model.eval()
        with torch.no_grad():
            # 对测试数据进行预测
            pre = model(X_TRAIN)
        yhat = pre.numpy()

        try:
            Y1_pre = yhat.reshape(self.X_train.shape[0], self.n_out)
        except:
            print('请把fit_or_not改为1，请重新训练模型试试！')
            sys.exit()
        xunlian_predicted_data = Y1_pre  
        # 将预测结果保存到表格
        # np.savetxt(self.result_model_dir + "BiLSTM_KAN训练集预测结果.csv", xunlian_predicted_data, delimiter=",")

        # 测试集预测
        model.eval()
        with torch.no_grad():
            # 对测试数据进行预测
            pre = model(X_TEST)

        yhat = pre.numpy()

        Y2_pre = yhat.reshape(self.X_test.shape[0], self.n_out)
        ceshi_predicted_data = Y2_pre  
        # 将预测结果保存到表格
        # np.savetxt(self.result_model_dir + "BiLSTM_KAN测试集预测结果.csv", ceshi_predicted_data, delimiter=",")
        # 返回训练集预测结果，测试集预测结果，以及训练的过程（方便绘制训练损失图）
        return xunlian_predicted_data, ceshi_predicted_data



    def run_BiLSTM(self, hidden_dim, num_layers):
        self.X_train = self.X_train.reshape((self.X_train.shape[0], self.n_in, self.or_dim))
        # 将训练集的输入数据X_train重塑成三维格式。
        # 结果是一个三维数组，其形状为[样本数量, 时间步长, 特征数量]。
        self.X_test = self.X_test.reshape((self.X_test.shape[0], self.n_in, self.or_dim))
        # 将训练集的输入数据X_test重塑成三维格式。
        # 结果是一个三维数组，其形状为[样本数量, 时间步长, 特征数量]。
        # 转换为torch数据

        X_TRAIN = torch.from_numpy(self.X_train).type(torch.Tensor)
        Y_TRAIN = torch.from_numpy(self.Y_train).type(torch.Tensor)
        X_TEST = torch.from_numpy(self.X_test).type(torch.Tensor)


        if self.fit_or_not == 1:


            # 初始化模型、损失函数和优化器
            model = BiLSTM(self.or_dim, hidden_dim, num_layers, self.n_out)
            criterion = nn.MSELoss()
            optimizer = optim.Adam(model.parameters(), lr=self.learning_rate)

            # 初始化列表用于记录每个epoch的总损失
            epoch_losses = []

            for epoch in range(self.epochs):
                total_loss = 0  # 初始化当前epoch的总损失

                for i in range(0, self.X_train.shape[0], self.batch):
                    # zero out gradients for next pass
                    # pytorch accumulates gradients from backwards passes (convenient for RNNs)

                    batch_X = X_TRAIN[i:i + self.batch]
                    batch_y = Y_TRAIN[i:i + self.batch]
                    # 前向传播
                    output = model(batch_X)
                    # 计算损失
                    loss = criterion(output.squeeze(), batch_y)

                    optimizer.zero_grad()  # 清空优化器的梯度
                    loss.backward()  # 反向传播，计算梯度
                    optimizer.step()  # 更新模型参数
                    total_loss += loss.item()  # 累加当前batch的损失值到total_loss

                # 记录每个epoch的总损失
                epoch_losses.append(total_loss)

                # 在终端输出第多少轮和对应的loss
                print(f'Epoch {epoch + 1}, Loss: {total_loss}')

            # 绘制历史数据
            plt.plot(epoch_losses, label='train')
            # 绘制训练过程中的损失曲线。
            plt.legend()
            # 显示图例，方便识别每条曲线代表的数据集。
            plt.show()
            # 展示绘制的图像。

            # save the model
            joblib.dump(model, self.trained_model_dir + 'BiLSTM_model.joblib')

        else:
            model = joblib.load(self.trained_model_dir + 'BiLSTM_model.joblib')
        # 训练集预测
        # 模型评估
        model.eval()
        with torch.no_grad():
            # 对测试数据进行预测
            pre = model(X_TRAIN)
        yhat = pre.numpy()

        try:
            Y1_pre = yhat.reshape(self.X_train.shape[0], self.n_out)
        except:
            print('请把fit_or_not改为1，请重新训练模型试试！')
            sys.exit()
        xunlian_predicted_data = Y1_pre
        # 将预测结果保存到表格
        # np.savetxt(self.result_model_dir + "BiLSTM训练集预测结果.csv", xunlian_predicted_data, delimiter=",")

        # 测试集预测
        model.eval()
        with torch.no_grad():
            # 对测试数据进行预测
            pre = model(X_TEST)

        yhat = pre.numpy()

        Y2_pre = yhat.reshape(self.X_test.shape[0], self.n_out)
        ceshi_predicted_data = Y2_pre
        # 将预测结果保存到表格
        # np.savetxt(self.result_model_dir + "BiLSTM测试集预测结果.csv", ceshi_predicted_data, delimiter=",")
        # 返回训练集预测结果，测试集预测结果，以及训练的过程（方便绘制训练损失图）
        return xunlian_predicted_data, ceshi_predicted_data






