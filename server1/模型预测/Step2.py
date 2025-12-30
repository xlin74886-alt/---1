import numpy as np
import matplotlib.pyplot as plt
import scipy.io

# Load data
data = np.load('data.npz')
X1 = data['data_Bearing1_1']

# % 以X1数据中的第一个样本点为例，画频域幅值谱图,画其他数据的频谱图亦是如此
fft_xx = np.abs(np.fft.fft(X1[0, :]))
fs = 25600  # Frequency
L = 2560  # Sample point
plt.figure()
plt.plot(np.arange(L) * fs / L, fft_xx)
plt.xlim([0, fs / 2])
plt.xlabel('f/kHZ')
plt.ylabel('Frequency Domain Amplitude')
plt.title('Frequency Domain Amplitude Spectrum')
plt.tight_layout()
plt.savefig("绘图保存/" + "Bearing1-1FFT变换图.png")
plt.show()


# Extract frequency domain amplitude for bearings
# Bearing1_1
fft_x1 = np.abs(np.fft.fft(X1, axis=1))

# Bearing1_2
X2 = data['data_Bearing1_2']
fft_x2 = np.abs(np.fft.fft(X2, axis=1))

# Bearing1_3
X3 = data['data_Bearing1_3']
fft_x3 = np.abs(np.fft.fft(X3, axis=1))

# Bearing1_4
X4 = data['data_Bearing1_4']
fft_x4 = np.abs(np.fft.fft(X4, axis=1))

# Save the FFT data
scipy.io.savemat('fft_data.mat', {
    'fft_data1': fft_x1,
    'fft_data2': fft_x2,
    'fft_data3': fft_x3,
    'fft_data4': fft_x4
})

