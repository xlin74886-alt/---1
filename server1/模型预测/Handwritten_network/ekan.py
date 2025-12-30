import torch.nn as nn
import torch
from Handwritten_network.kan import KAN

# 定义 BiLSTM-KAN 模型
class BiLSTM_ekan(nn.Module):
    def __init__(self, input_dim, hidden_dim, num_layers, output_dim):
        super(BiLSTM_ekan, self).__init__()
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers

        # 双向LSTM网络层
        self.lstm = nn.LSTM(input_dim, hidden_dim, num_layers, batch_first=True, bidirectional=True)
        # 注意：因为是双向，所以全连接层的输入是 hidden_dim * 2
        self.fc1 = nn.Linear(hidden_dim*2, 32)  # 全连接层
        self.dropout = nn.Dropout(0.1)  # Dropout 层
        self.e_kan = KAN([32, 5, output_dim])

    def forward(self, x):
        # 初始化隐藏状态和细胞状态
        h0 = torch.zeros(self.num_layers * 2, x.size(0), self.hidden_dim).requires_grad_()
        c0 = torch.zeros(self.num_layers * 2, x.size(0), self.hidden_dim).requires_grad_()
        # 前向传播双向LSTM
        lstm_out, (hn, cn) = self.lstm(x, (h0.detach(), c0.detach()))
        lstm_out = lstm_out[:, -1, :]  # 选取最后一个时间步的输出
        fc_out = torch.relu(self.fc1(lstm_out))  # 全连接层
        dro_out = self.dropout(fc_out)  # Dropout 层
        # 取双向的最后一个时间步的输出
        out = self.e_kan(dro_out)
        return out

# 定义 BiLSTM模型
class BiLSTM(nn.Module):
    def __init__(self, input_dim, hidden_dim, num_layers, output_dim):
        super(BiLSTM, self).__init__()
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers

        # 双向LSTM网络层
        self.lstm = nn.LSTM(input_dim, hidden_dim, num_layers, batch_first=True, bidirectional=True)
        # 注意：因为是双向，所以全连接层的输入是 hidden_dim * 2
        self.fc1 = nn.Linear(hidden_dim*2, 32)  # 全连接层
        self.dropout = nn.Dropout(0.1)  # Dropout 层
        self.fc2 = nn.Linear(32, output_dim)  # 全连接层

    def forward(self, x):
        # 初始化隐藏状态和细胞状态
        h0 = torch.zeros(self.num_layers * 2, x.size(0), self.hidden_dim).requires_grad_()
        c0 = torch.zeros(self.num_layers * 2, x.size(0), self.hidden_dim).requires_grad_()
        # 前向传播双向LSTM
        lstm_out, (hn, cn) = self.lstm(x, (h0.detach(), c0.detach()))
        lstm_out = lstm_out[:, -1, :]  # 选取最后一个时间步的输出
        fc_out = torch.relu(self.fc1(lstm_out))  # 全连接层
        dro_out = self.dropout(fc_out)  # Dropout 层
        # 取双向的最后一个时间步的输出
        out = self.fc2(dro_out)
        return out