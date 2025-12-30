// AI智能预测页面交互功能

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
});

// 初始化页面功能
function initializePage() {
    initPredictionModes();
    initFileUpload();
    initPowerPrediction();
    initFaultPrediction();
    initBladeDetection();
    initAIAnalysisModal();
    initOfflineAnalysis();
    updateDashboardData();
    startRealTimeUpdates();
}

// 预测模式切换
function initPredictionModes() {
    const modeTabs = document.querySelectorAll('.prediction-mode-tab');
    const fileUploadPanel = document.getElementById('fileUploadPanel');
    const onlineContent = document.getElementById('onlinePredictionContent');
    const offlineContent = document.getElementById('offlinePredictionContent');

    modeTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // 移除所有活跃状态
            modeTabs.forEach(t => t.classList.remove('active'));
            // 添加当前活跃状态
            this.classList.add('active');

            const mode = this.getAttribute('data-mode');
            
            // 根据模式显示/隐藏相应内容
            if (mode === 'online') {
                fileUploadPanel.style.display = 'none';
                onlineContent.style.display = 'block';
                offlineContent.style.display = 'none';
            } else {
                fileUploadPanel.style.display = 'block';
                onlineContent.style.display = 'none';
                offlineContent.style.display = 'block';
            }
        });
    });
}

// 文件上传功能
function initFileUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const uploadedFiles = document.getElementById('uploadedFiles');

    // 点击上传区域触发文件选择
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });

    // 拖拽上传
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#4a90e2';
        uploadArea.style.background = '#f1f5f9';
    });

    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#cbd5e1';
        uploadArea.style.background = '#f8fafc';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#cbd5e1';
        uploadArea.style.background = '#f8fafc';
        
        const files = e.dataTransfer.files;
        handleFileUpload(files);
    });

    // 文件选择
    fileInput.addEventListener('change', (e) => {
        handleFileUpload(e.target.files);
    });

    function handleFileUpload(files) {
        Array.from(files).forEach(file => {
            const fileItem = createFileItem(file);
            uploadedFiles.appendChild(fileItem);
        });
        
        // 触发离线分析
        if (files.length > 0) {
            startOfflineAnalysis();
        }
    }

    function createFileItem(file) {
        const fileItem = document.createElement('div');
        fileItem.className = 'uploaded-file-item';
        fileItem.innerHTML = `
            <div class="file-info">
                <i class="fas fa-file"></i>
                <span class="file-name">${file.name}</span>
                <span class="file-size">${formatFileSize(file.size)}</span>
            </div>
            <button class="remove-file" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        return fileItem;
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// 功率预测功能
function initPowerPrediction() {
    const fanSelect = document.getElementById('powerPredictFan');
    const hoursSelect = document.getElementById('predictionHours');
    const chartCanvas = document.getElementById('powerPredictionChart');
    const chartLoading = document.getElementById('chartLoading');

    // 监听选择变化
    fanSelect.addEventListener('change', updatePowerChart);
    hoursSelect.addEventListener('change', updatePowerChart);

    function updatePowerChart() {
        chartLoading.style.display = 'flex';
        
        // 模拟加载延迟
        setTimeout(() => {
            generatePowerChart();
            chartLoading.style.display = 'none';
        }, 1500);
    }

    function generatePowerChart() {
        const ctx = chartCanvas.getContext('2d');
        const hours = parseInt(hoursSelect.value);
        
        // 生成模拟数据
        const data = generatePowerData(hours);
        
        // 简单的图表绘制
        drawChart(ctx, data);
        
        // 更新预测摘要
        updatePredictionSummary(data);
    }

    function generatePowerData(hours) {
        const data = [];
        const baseValue = 1.5; // MW
        
        for (let i = 0; i < hours; i++) {
            const variation = Math.sin(i * 0.5) * 0.8 + Math.random() * 0.4 - 0.2;
            data.push(Math.max(0, baseValue + variation));
        }
        
        return data;
    }

    function drawChart(ctx, data) {
        const canvas = ctx.canvas;
        const width = canvas.width;
        const height = canvas.height;
        
        // 清空画布
        ctx.clearRect(0, 0, width, height);
        
        // 设置样式
        ctx.strokeStyle = '#4a90e2';
        ctx.lineWidth = 3;
        ctx.fillStyle = 'rgba(74, 144, 226, 0.1)';
        
        // 绘制网格
        drawGrid(ctx, width, height);
        
        // 绘制数据线
        ctx.beginPath();
        const stepX = width / (data.length - 1);
        const maxValue = Math.max(...data);
        const minValue = Math.min(...data);
        const range = maxValue - minValue || 1;
        
        data.forEach((value, index) => {
            const x = index * stepX;
            const y = height - ((value - minValue) / range) * height * 0.8 - height * 0.1;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        // 填充区域
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fill();
    }

    function drawGrid(ctx, width, height) {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        
        // 水平网格线
        for (let i = 0; i <= 5; i++) {
            const y = (height / 5) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        
        // 垂直网格线
        for (let i = 0; i <= 10; i++) {
            const x = (width / 10) * i;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
    }

    function updatePredictionSummary(data) {
        const maxPower = Math.max(...data);
        const avgPower = data.reduce((a, b) => a + b, 0) / data.length;
        
        document.querySelector('.summary-item:nth-child(1) .summary-value').textContent = `${maxPower.toFixed(2)} MW`;
        document.querySelector('.summary-item:nth-child(2) .summary-value').textContent = `${avgPower.toFixed(2)} MW`;
    }

    // 初始化图表
    updatePowerChart();
}

// 故障预测功能
function initFaultPrediction() {
    updateRiskLevel();
    updateFaultTimeline();
}

function updateRiskLevel() {
    const riskCircle = document.getElementById('riskCircle');
    const riskItems = document.querySelectorAll('.risk-item');
    
    // 模拟风险数据更新
    setInterval(() => {
        const risks = {
            gearbox: Math.floor(Math.random() * 50) + 30,
            generator: Math.floor(Math.random() * 30) + 10,
            converter: Math.floor(Math.random() * 15) + 5,
            bearing: Math.floor(Math.random() * 20) + 5
        };
        
        const avgRisk = Object.values(risks).reduce((a, b) => a + b, 0) / 4;
        
        // 更新总体风险
        riskCircle.querySelector('.risk-percentage').textContent = `${Math.floor(avgRisk)}%`;
        
        // 更新风险等级
        riskCircle.className = 'risk-circle ' + (avgRisk > 40 ? 'high' : avgRisk > 20 ? 'medium' : 'low');
        
        // 更新各组件风险
        const components = ['gearbox', 'generator', 'converter', 'bearing'];
        riskItems.forEach((item, index) => {
            const riskValue = risks[components[index]];
            const valueElement = item.querySelector('.risk-value');
            valueElement.textContent = `${riskValue}%`;
            valueElement.className = 'risk-value ' + (riskValue > 40 ? 'high' : riskValue > 20 ? 'medium' : 'low');
        });
    }, 5000);
}

function updateFaultTimeline() {
    // 故障时间线数据更新逻辑
    const timelineItems = document.querySelectorAll('.timeline-item');
    
    timelineItems.forEach(item => {
        const confidence = item.querySelector('.timeline-confidence');
        if (confidence) {
            setInterval(() => {
                const newConfidence = Math.floor(Math.random() * 20) + 70;
                confidence.textContent = `置信度：${newConfidence}%`;
            }, 8000);
        }
    });
}

// 叶片检测功能
function initBladeDetection() {
    const analyzeBtn = document.querySelector('.ai-analyze-btn');
    const bladeItems = document.querySelectorAll('.blade-image-item');
    
    analyzeBtn.addEventListener('click', function() {
        this.disabled = true;
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 分析中...';
        
        // 模拟AI分析过程
        setTimeout(() => {
            // 随机更新检测结果
            bladeItems.forEach(item => {
                const result = item.querySelector('.detection-result');
                const isNormal = Math.random() > 0.3;
                
                if (isNormal) {
                    result.className = 'detection-result normal';
                    result.innerHTML = '<i class="fas fa-check"></i> 正常';
                } else {
                    result.className = 'detection-result warning';
                    result.innerHTML = '<i class="fas fa-exclamation-triangle"></i> 发现异常';
                }
            });
            
            // 更新统计信息
            updateDetectionStats();
            
            // 恢复按钮
            this.disabled = false;
            this.innerHTML = '<i class="fas fa-brain"></i> 开始AI分析';
        }, 3000);
    });
}

function updateDetectionStats() {
    const normalCount = document.querySelectorAll('.detection-result.normal').length;
    const warningCount = document.querySelectorAll('.detection-result.warning').length;
    const total = normalCount + warningCount;
    
    document.querySelector('.stat-item:nth-child(1) .stat-value').textContent = `${total}/${total}`;
    document.querySelector('.stat-item:nth-child(2) .stat-value').textContent = `${warningCount}个`;
}

// AI分析详情弹窗
function initAIAnalysisModal() {
    const modal = document.getElementById('aiAnalysisModal');
    const closeBtn = document.getElementById('aiModalClose');
    const analyzeBtn = document.querySelector('.ai-analyze-btn');
    
    // 打开弹窗
    analyzeBtn.addEventListener('click', () => {
        setTimeout(() => {
            modal.style.display = 'flex';
            generateAIAnalysisDetails();
        }, 3000);
    });
    
    // 关闭弹窗
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    // 点击背景关闭
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

function generateAIAnalysisDetails() {
    const detailsContainer = document.getElementById('aiAnalysisDetails');
    
    detailsContainer.innerHTML = `
        <div class="analysis-section">
            <h3><i class="fas fa-chart-line"></i> 分析概览</h3>
            <div class="analysis-grid">
                <div class="analysis-item">
                    <span class="label">检测精度：</span>
                    <span class="value">97.5%</span>
                </div>
                <div class="analysis-item">
                    <span class="label">处理时间：</span>
                    <span class="value">2.3秒</span>
                </div>
                <div class="analysis-item">
                    <span class="label">置信度：</span>
                    <span class="value">95.2%</span>
                </div>
            </div>
        </div>
        
        <div class="analysis-section">
            <h3><i class="fas fa-exclamation-triangle"></i> 发现的问题</h3>
            <div class="problem-list">
                <div class="problem-item">
                    <div class="problem-icon warning">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="problem-content">
                        <div class="problem-title">叶片2号表面裂纹</div>
                        <div class="problem-desc">在叶片前缘检测到长度约15cm的表面裂纹</div>
                        <div class="problem-suggestion">建议：立即安排维护检查</div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="analysis-section">
            <h3><i class="fas fa-lightbulb"></i> AI建议</h3>
            <ul class="suggestion-list">
                <li>建议在下次维护时重点检查叶片2号</li>
                <li>增加对该叶片的监测频率</li>
                <li>考虑进行更详细的无损检测</li>
            </ul>
        </div>
    `;
}

// 离线分析功能
function initOfflineAnalysis() {
    // 功率预测分析
    const powerResultTabs = document.querySelectorAll('#powerPredictionPanel .result-tab');
    const powerResultContent = document.getElementById('powerResultContent');
    
    powerResultTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            powerResultTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const tabType = this.getAttribute('data-tab');
            updatePowerResultContent(tabType);
        });
    });
    
    // 故障预测分析
    const faultResultTabs = document.querySelectorAll('#faultPredictionPanel .result-tab');
    const faultResultContent = document.getElementById('faultResultContent');
    
    faultResultTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            faultResultTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const tabType = this.getAttribute('data-tab');
            updateFaultResultContent(tabType);
        });
    });
}

function startPowerAnalysis() {
    const progressBar = document.getElementById('powerAnalysisProgress');
    const progressFill = document.getElementById('powerProgressFill');
    const progressText = document.getElementById('powerProgressText');
    const resultsSection = document.getElementById('powerAnalysisResults');
    const noDataPlaceholder = document.getElementById('powerNoDataPlaceholder');
    
    // 显示进度条
    progressBar.style.display = 'block';
    resultsSection.style.display = 'none';
    noDataPlaceholder.style.display = 'none';
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            // 分析完成
            setTimeout(() => {
                progressBar.style.display = 'none';
                resultsSection.style.display = 'block';
                updatePowerResultContent('summary');
            }, 500);
        }
        
        progressFill.style.width = `${progress}%`;
        progressText.textContent = `正在分析功率数据... ${Math.floor(progress)}%`;
    }, 200);
}

function startFaultAnalysis() {
    const progressBar = document.getElementById('faultAnalysisProgress');
    const progressFill = document.getElementById('faultProgressFill');
    const progressText = document.getElementById('faultProgressText');
    const resultsSection = document.getElementById('faultAnalysisResults');
    const noDataPlaceholder = document.getElementById('faultNoDataPlaceholder');
    
    // 显示进度条
    progressBar.style.display = 'block';
    resultsSection.style.display = 'none';
    noDataPlaceholder.style.display = 'none';
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            // 分析完成
            setTimeout(() => {
                progressBar.style.display = 'none';
                resultsSection.style.display = 'block';
                updateFaultResultContent('summary');
            }, 500);
        }
        
        progressFill.style.width = `${progress}%`;
        progressText.textContent = `正在分析故障数据... ${Math.floor(progress)}%`;
    }, 200);
}

function updatePowerResultContent(tabType) {
    const resultContent = document.getElementById('powerResultContent');
    
    switch (tabType) {
        case 'summary':
            resultContent.innerHTML = generatePowerSummaryContent();
            break;
        case 'details':
            resultContent.innerHTML = generatePowerDetailsContent();
            break;
        case 'export':
            resultContent.innerHTML = generatePowerExportContent();
            break;
    }
}

function updateFaultResultContent(tabType) {
    const resultContent = document.getElementById('faultResultContent');
    
    switch (tabType) {
        case 'summary':
            resultContent.innerHTML = generateFaultSummaryContent();
            break;
        case 'details':
            resultContent.innerHTML = generateFaultDetailsContent();
            break;
        case 'export':
            resultContent.innerHTML = generateFaultExportContent();
            break;
    }
}

function generatePowerSummaryContent() {
    return `
        <div class="summary-cards">
            <div class="summary-card">
                <div class="card-icon"><i class="fas fa-bolt"></i></div>
                <div class="card-content">
                    <div class="card-title">预测准确率</div>
                    <div class="card-value">96.8%</div>
                </div>
            </div>
            <div class="summary-card">
                <div class="card-icon"><i class="fas fa-chart-line"></i></div>
                <div class="card-content">
                    <div class="card-title">功率趋势</div>
                    <div class="card-value">稳定上升</div>
                </div>
            </div>
            <div class="summary-card">
                <div class="card-icon"><i class="fas fa-clock"></i></div>
                <div class="card-content">
                    <div class="card-title">分析时长</div>
                    <div class="card-value">32秒</div>
                </div>
            </div>
        </div>
        
        <div class="analysis-chart">
            <h4>功率预测趋势分析</h4>
            <div class="chart-placeholder">
                <i class="fas fa-chart-area"></i>
                <p>功率输出预测显示未来24小时内将保持稳定，峰值预计在下午2-4点</p>
            </div>
        </div>
    `;
}

function generateFaultSummaryContent() {
    return `
        <div class="summary-cards">
            <div class="summary-card">
                <div class="card-icon"><i class="fas fa-shield-alt"></i></div>
                <div class="card-content">
                    <div class="card-title">系统健康度</div>
                    <div class="card-value">92.3%</div>
                </div>
            </div>
            <div class="summary-card">
                <div class="card-icon"><i class="fas fa-exclamation-triangle"></i></div>
                <div class="card-content">
                    <div class="card-title">潜在故障</div>
                    <div class="card-value">2个</div>
                </div>
            </div>
            <div class="summary-card">
                <div class="card-icon"><i class="fas fa-clock"></i></div>
                <div class="card-content">
                    <div class="card-title">分析时长</div>
                    <div class="card-value">28秒</div>
                </div>
            </div>
        </div>
        
        <div class="analysis-chart">
            <h4>故障风险评估</h4>
            <div class="chart-placeholder">
                <i class="fas fa-exclamation-circle"></i>
                <p>检测到齿轮箱温度异常和叶片振动增加，建议安排预防性维护</p>
            </div>
        </div>
    `;
}

function generatePowerDetailsContent() {
    return `
        <div class="details-table">
            <table>
                <thead>
                    <tr>
                        <th>时间</th>
                        <th>实际功率(MW)</th>
                        <th>预测功率(MW)</th>
                        <th>风速(m/s)</th>
                        <th>准确率</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>2024-01-15 10:00</td>
                        <td>2.1</td>
                        <td>2.0</td>
                        <td>8.5</td>
                        <td><span class="status normal">95.2%</span></td>
                    </tr>
                    <tr>
                        <td>2024-01-15 11:00</td>
                        <td>1.8</td>
                        <td>1.9</td>
                        <td>7.2</td>
                        <td><span class="status normal">94.7%</span></td>
                    </tr>
                    <tr>
                        <td>2024-01-15 12:00</td>
                        <td>0.5</td>
                        <td>0.6</td>
                        <td>3.1</td>
                        <td><span class="status normal">83.3%</span></td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
}

function generateFaultDetailsContent() {
    return `
        <div class="details-table">
            <table>
                <thead>
                    <tr>
                        <th>组件</th>
                        <th>故障类型</th>
                        <th>风险等级</th>
                        <th>预计发生时间</th>
                        <th>建议措施</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>齿轮箱</td>
                        <td>温度异常</td>
                        <td><span class="status warning">中等</span></td>
                        <td>7-10天</td>
                        <td>检查润滑系统</td>
                    </tr>
                    <tr>
                        <td>叶片2号</td>
                        <td>振动增加</td>
                        <td><span class="status warning">中等</span></td>
                        <td>5-7天</td>
                        <td>平衡调整</td>
                    </tr>
                    <tr>
                        <td>发电机</td>
                        <td>正常</td>
                        <td><span class="status normal">低</span></td>
                        <td>-</td>
                        <td>继续监测</td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
}

function generatePowerExportContent() {
    return `
        <div class="export-options">
            <h4>功率预测报告导出</h4>
            <div class="export-buttons">
                <button class="export-btn" onclick="exportPowerReport('pdf')">
                    <i class="fas fa-file-pdf"></i>
                    导出PDF报告
                </button>
                <button class="export-btn" onclick="exportPowerReport('excel')">
                    <i class="fas fa-file-excel"></i>
                    导出Excel数据
                </button>
                <button class="export-btn" onclick="exportPowerReport('csv')">
                    <i class="fas fa-file-csv"></i>
                    导出CSV文件
                </button>
            </div>
        </div>
        
        <div class="export-preview">
            <h4>功率预测报告预览</h4>
            <div class="preview-content">
                <p><strong>风电功率预测分析报告</strong></p>
                <p>生成时间：${new Date().toLocaleString()}</p>
                <p>分析数据：功率预测模型、风速数据、历史发电量</p>
                <p>预测准确率：96.8%，未来24小时功率输出趋势稳定</p>
            </div>
        </div>
    `;
}

function generateFaultExportContent() {
    return `
        <div class="export-options">
            <h4>故障预测报告导出</h4>
            <div class="export-buttons">
                <button class="export-btn" onclick="exportFaultReport('pdf')">
                    <i class="fas fa-file-pdf"></i>
                    导出PDF报告
                </button>
                <button class="export-btn" onclick="exportFaultReport('excel')">
                    <i class="fas fa-file-excel"></i>
                    导出Excel数据
                </button>
                <button class="export-btn" onclick="exportFaultReport('csv')">
                    <i class="fas fa-file-csv"></i>
                    导出CSV文件
                </button>
            </div>
        </div>
        
        <div class="export-preview">
            <h4>故障预测报告预览</h4>
            <div class="preview-content">
                <p><strong>风电设备故障预测分析报告</strong></p>
                <p>生成时间：${new Date().toLocaleString()}</p>
                <p>分析数据：设备状态监测、振动分析、温度趋势</p>
                <p>系统健康度：92.3%，检测到2个潜在故障风险点</p>
            </div>
        </div>
    `;
}

// 导出功能
function exportPowerReport(type) {
    alert(`正在导出功率预测${type.toUpperCase()}格式的报告...`);
    // 这里可以实现实际的导出逻辑
}

function exportFaultReport(type) {
    alert(`正在导出故障预测${type.toUpperCase()}格式的报告...`);
    // 这里可以实现实际的导出逻辑
}

// 仪表板数据更新
function updateDashboardData() {
    const cards = document.querySelectorAll('.ai-dashboard-card');
    
    setInterval(() => {
        cards.forEach((card, index) => {
            const valueElement = card.querySelector('.ai-dashboard-value');
            const currentValue = parseFloat(valueElement.textContent);
            
            let newValue;
            switch (index) {
                case 0: // 功率预测准确率
                    newValue = (95 + Math.random() * 4).toFixed(1);
                    valueElement.innerHTML = `${newValue} <span class="ai-dashboard-unit">%准确率</span>`;
                    break;
                case 1: // 故障预测准确率
                    newValue = (97 + Math.random() * 2).toFixed(1);
                    valueElement.innerHTML = `${newValue} <span class="ai-dashboard-unit">%准确率</span>`;
                    break;
                case 2: // 图像检测准确率
                    newValue = (96 + Math.random() * 3).toFixed(1);
                    valueElement.innerHTML = `${newValue} <span class="ai-dashboard-unit">%准确率</span>`;
                    break;
                case 3: // 在线监测时间
                    valueElement.innerHTML = `24 <span class="ai-dashboard-unit">小时</span>`;
                    break;
            }
        });
    }, 10000);
}

// 实时数据更新
function startRealTimeUpdates() {
    // 模拟实时数据更新
    setInterval(() => {
        // 更新AI模型状态
        updateModelStatus();
        
        // 更新扫描动画
        triggerScanAnimation();
    }, 15000);
}

function updateModelStatus() {
    const modelItems = document.querySelectorAll('.ai-model-item');
    
    modelItems.forEach(item => {
        const status = item.querySelector('.model-status');
        const isRunning = Math.random() > 0.1; // 90%概率运行中
        
        if (isRunning) {
            status.className = 'model-status running';
            status.innerHTML = '<i class="fas fa-check-circle"></i> 运行中';
        } else {
            status.className = 'model-status updating';
            status.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> 更新中';
        }
    });
}

function triggerScanAnimation() {
    const scanLines = document.querySelectorAll('.scan-line');
    scanLines.forEach(line => {
        line.style.animation = 'none';
        setTimeout(() => {
            line.style.animation = 'scan 2s infinite';
        }, 100);
    });
}

// 工具函数
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// 添加必要的CSS样式
const additionalStyles = `
    .uploaded-file-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px;
        background: #f8fafc;
        border-radius: 6px;
        margin-bottom: 8px;
    }
    
    .file-info {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .file-name {
        font-weight: 500;
        color: #1e293b;
    }
    
    .file-size {
        font-size: 12px;
        color: #64748b;
    }
    
    .remove-file {
        background: #ef4444;
        color: white;
        border: none;
        border-radius: 4px;
        padding: 4px 8px;
        cursor: pointer;
        font-size: 12px;
    }
    
    .analysis-section {
        margin-bottom: 24px;
    }
    
    .analysis-section h3 {
        color: #1e293b;
        margin-bottom: 16px;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .analysis-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin-bottom: 16px;
    }
    
    .analysis-item {
        display: flex;
        justify-content: space-between;
        padding: 12px;
        background: #f8fafc;
        border-radius: 6px;
    }
    
    .problem-item {
        display: flex;
        gap: 12px;
        padding: 16px;
        background: #fef3c7;
        border-radius: 8px;
        border-left: 4px solid #f59e0b;
    }
    
    .problem-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #f59e0b;
        color: white;
    }
    
    .problem-title {
        font-weight: 600;
        color: #92400e;
        margin-bottom: 4px;
    }
    
    .problem-desc {
        color: #78350f;
        margin-bottom: 8px;
    }
    
    .problem-suggestion {
        font-size: 14px;
        color: #92400e;
        font-weight: 500;
    }
    
    .suggestion-list {
        list-style: none;
        padding: 0;
    }
    
    .suggestion-list li {
        padding: 8px 0;
        border-bottom: 1px solid #e2e8f0;
        color: #475569;
    }
    
    .suggestion-list li:before {
        content: '💡';
        margin-right: 8px;
    }
    
    .summary-cards {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin-bottom: 24px;
    }
    
    .summary-card {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        background: #f8fafc;
        border-radius: 8px;
    }
    
    .card-icon {
        width: 48px;
        height: 48px;
        background: #4a90e2;
        color: white;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
    }
    
    .card-title {
        font-size: 14px;
        color: #64748b;
        margin-bottom: 4px;
    }
    
    .card-value {
        font-size: 20px;
        font-weight: 600;
        color: #1e293b;
    }
    
    .chart-placeholder {
        text-align: center;
        padding: 40px;
        background: #f8fafc;
        border-radius: 8px;
        color: #64748b;
    }
    
    .chart-placeholder i {
        font-size: 48px;
        margin-bottom: 16px;
        display: block;
    }
    
    .details-table {
        overflow-x: auto;
    }
    
    .details-table table {
        width: 100%;
        border-collapse: collapse;
    }
    
    .details-table th,
    .details-table td {
        padding: 12px;
        text-align: left;
        border-bottom: 1px solid #e2e8f0;
    }
    
    .details-table th {
        background: #f8fafc;
        font-weight: 600;
        color: #1e293b;
    }
    
    .status {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
    }
    
    .status.normal {
        background: #dcfce7;
        color: #166534;
    }
    
    .status.warning {
        background: #fef3c7;
        color: #92400e;
    }
    
    .export-buttons {
        display: flex;
        gap: 12px;
        margin-bottom: 24px;
    }
    
    .export-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 20px;
        background: #4a90e2;
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 500;
        transition: background 0.3s ease;
    }
    
    .export-btn:hover {
        background: #357abd;
    }
    
    .preview-content {
        padding: 16px;
        background: #f8fafc;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
    }
    
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 6px;
        color: white;
        font-weight: 500;
        z-index: 1001;
        animation: slideIn 0.3s ease;
    }
    
    .notification.info {
        background: #4a90e2;
    }
    
    .notification.success {
        background: #10b981;
    }
    
    .notification.warning {
        background: #f59e0b;
    }
    
    .notification.error {
        background: #ef4444;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;

// 添加样式到页面
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet); 