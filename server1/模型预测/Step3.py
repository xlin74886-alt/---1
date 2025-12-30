
'''
欢迎关注《淘个代码》公众号。
如代码有问题，请公众号后台留言问题！不要问在吗在吗。
直接截图留言问题！
'''

# In[1]:
# 调用相关库
import os
import numpy as np
import scipy.io as sio
from sklearn.preprocessing import MinMaxScaler
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
import tensorflow as tf
tf.compat.v1.logging.set_verbosity(tf.compat.v1.logging.ERROR)
from model import modelss  # 导入模型库

if __name__ == '__main__':
    # 加载数据集
    fft_data = sio.loadmat('fft_data.mat')
    fft_data1 = fft_data['fft_data1']
    fft_data2 = fft_data['fft_data2']
    fft_data3 = fft_data['fft_data3']
    fft_data4 = fft_data['fft_data4']

    # 加载轴承1-1和1-2的fft数据并加标签
    or_dim = fft_data1.shape[1]
    P_train = np.vstack((fft_data1, fft_data2))
    vt_train = np.concatenate((np.linspace(0, 1, fft_data1.shape[0]),
                              np.linspace(0, 1, fft_data2.shape[0])))
    vt_train = vt_train.reshape((vt_train.shape[0], 1))
    # 加载轴承1-3和1-4的fft数据
    P_test_Bearing1_3 = fft_data3
    P_test_Bearing1_4 = fft_data4

    # 数据归一化
    scaler = MinMaxScaler(feature_range=(0, 1))
    vp_train = scaler.fit_transform(P_train)
    vp_test_Bearing1_3 = scaler.transform(P_test_Bearing1_3)
    vp_test_Bearing1_4 = scaler.transform(P_test_Bearing1_4)

    epochs = 100  #训练次数
    batch_size = 128  #最小批训练大小
    learning_rate = 1e-4 #学习率
    n_out = 1 #输出节点个数
    or_dim = vp_train.shape[1]
    fit_or_not = 1 #是否重新训练,如果要改为0，请保证至少已经训练过一次了。
    # fit_or_not：,直接加载已保存的模型还是重新训练，本程序具备保存模型的功能，
    # fit_or_not=1时，就重新训练模型（并保存模型到"模型保存"文件夹里），
    # fit_or_not=0时，就直接加载保存好的模型进行训练（当然你得先有保存好的模型哦）

    #调用模型，进行训练，训练之后，直接返回训练集的预测结果，测试集的预测结果，模型的训练过程。
    # 测试1-3轴承寿命
    model = modelss(fit_or_not, True, epochs, batch_size, learning_rate, vp_train, vp_test_Bearing1_3, vt_train, n_out, or_dim)
    xunlian_predicted_data = []
    ceshi_Bearing13_predicted_data = []
    hidden_dim, num_layers = 128, 3
    xunlian_predicted_data, ceshi_Bearing13_predicted_data = model.run_BiLSTM_KAN(hidden_dim, num_layers)


    # 测试1-4轴承寿命
    model = modelss(0, True, epochs, batch_size, learning_rate, vp_train, vp_test_Bearing1_4, vt_train, n_out,
                    or_dim)
    ceshi_Bearing14_predicted_data = []
    xunlian_predicted_data, ceshi_Bearing14_predicted_data = model.run_BiLSTM_KAN(hidden_dim, num_layers)


    result_model_dir = "预测结果保存/"
    np.savetxt(result_model_dir + "BiLSTM-KAN-Bearing13测试集预测结果.csv", ceshi_Bearing13_predicted_data, delimiter=",")
    np.savetxt(result_model_dir + "BiLSTM-KAN-Bearing14测试集预测结果.csv", ceshi_Bearing14_predicted_data, delimiter=",")




    #
    # #C采用BiLSTM机型训练与测试
    # # 调用模型，进行训练，训练之后，直接返回训练集的预测结果，测试集的预测结果，模型的训练过程。
    # # 测试1-3轴承寿命
    # model = modelss(fit_or_not, True, epochs, batch_size, learning_rate, vp_train, vp_test_Bearing1_3, vt_train, n_out,
    #                 or_dim)
    # xunlian_predicted_data = []
    # ceshi_Bearing13_predicted_data = []
    # hidden_dim, num_layers = 128, 3
    # xunlian_predicted_data, ceshi_Bearing13_predicted_data = model.run_BiLSTM(hidden_dim, num_layers)
    #
    # # 测试1-4轴承寿命
    # model = modelss(0, True, epochs, batch_size, learning_rate, vp_train, vp_test_Bearing1_4, vt_train, n_out,
    #                 or_dim)
    # ceshi_Bearing14_predicted_data = []
    # xunlian_predicted_data, ceshi_Bearing14_predicted_data = model.run_BiLSTM(hidden_dim, num_layers)
    #
    # result_model_dir = "预测结果保存/"
    # np.savetxt(result_model_dir + "Bilstm-Bearing13测试集预测结果.csv", ceshi_Bearing13_predicted_data, delimiter=",")
    # np.savetxt(result_model_dir + "Bilstm-Bearing14测试集预测结果.csv", ceshi_Bearing14_predicted_data, delimiter=",")
    #
    #
    #
    #










'''
欢迎关注《淘个代码》公众号。
如代码有问题，请公众号后台留言问题！不要问在吗在吗。
直接截图留言问题！
'''



