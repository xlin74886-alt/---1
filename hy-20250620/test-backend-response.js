/**
 * 测试后端响应数据解析逻辑
 * 
 * 使用方法：在浏览器控制台运行此脚本
 */

// 模拟后端返回的数据（基于你提供的真实响应）
const mockBackendResponse = {
    "diagnosis": [
        "设备状态较差，健康度55.6%，变桨系统、主轴承停机，偏航系统预警，变流器故障。",
        "运行性能异常，功率输出248.05kW偏低，振动水平0mm/s，可能因设备故障导致。",
        "温度状况基本正常，各设备温度在26.3-34.6℃之间，未出现高温异常。",
        "告警情况良好，近期无告警记录，但设备故障问题需重点关注。"
    ],
    "suggestions": [
        "立即检修变流器故障，确保电力转换系统恢复正常运行。",
        "检查变桨系统和主轴承停机原因，必要时更换损坏部件。",
        "对偏航系统进行预防性维护，避免故障升级影响发电效率。"
    ]
};

// 模拟前端数据转换逻辑（与Vue组件中的逻辑一致）
function parseBackendResponse(response) {
    console.log('🔍 [测试] 开始解析后端响应数据...');
    console.log('📡 [测试] 原始响应:', response);
    
    // 解析诊断和建议数组
    const diagnosisArray = response.diagnosis || [];
    const suggestionsArray = response.suggestions || [];
    
    console.log('🧠 [测试] 诊断数组:', diagnosisArray);
    console.log('💡 [测试] 建议数组:', suggestionsArray);
    
    // 转换为前端需要的对象格式
    const diagnosis = diagnosisArray.map((item, index) => ({
        title: `诊断 ${index + 1}`, // 简单的序号标题
        desc: item, // 直接使用后端返回的完整字符串
        time: 'AI分析',
        severity: 'info',
        deviceName: '综合分析',
        confidence: 0.85
    }));
    
    const suggestions = suggestionsArray.map((item, index) => ({
        title: `建议 ${index + 1}`, // 简单的序号标题
        desc: item, // 直接使用后端返回的完整字符串
        time: 'AI建议',
        priority: 'normal',
        deviceName: '维护计划',
        estimatedTime: '待评估'
    }));
    
    console.log('🔧 [测试] 转换后的诊断数据:', diagnosis);
    console.log('🔧 [测试] 转换后的建议数据:', suggestions);
    
    return {
        success: true,
        diagnosis,
        suggestions,
        recommendations: suggestions,
        healthPercentage: 75,
        problemCount: diagnosis.length,
        alertCount: 0,
        currentStatus: '并网发电',
        timestamp: new Date().toISOString()
    };
}

// 模拟UI更新函数
function simulateUIUpdate(parsedData) {
    console.log('🎨 [测试] 模拟UI更新...');
    
    console.log('\n📋 AI诊断显示内容:');
    parsedData.diagnosis.forEach((item, index) => {
        console.log(`${index + 1}. ${item.title}`);
        console.log(`   描述: ${item.desc}`);
        console.log(`   时间: ${item.time}`);
        console.log('');
    });
    
    console.log('💡 AI建议显示内容:');
    parsedData.suggestions.forEach((item, index) => {
        console.log(`${index + 1}. ${item.title}`);
        console.log(`   描述: ${item.desc}`);
        console.log(`   时间: ${item.time}`);
        console.log('');
    });
    
    console.log('📊 统计信息:');
    console.log(`   健康度: ${parsedData.healthPercentage}%`);
    console.log(`   问题数量: ${parsedData.problemCount}`);
    console.log(`   当前状态: ${parsedData.currentStatus}`);
}

// 运行测试
function runTest() {
    console.log('🧪 [测试] 开始后端响应数据解析测试...');
    console.log('=' * 50);
    
    try {
        // 解析数据
        const parsedData = parseBackendResponse(mockBackendResponse);
        
        // 模拟UI更新
        simulateUIUpdate(parsedData);
        
        console.log('✅ [测试] 数据解析测试成功完成!');
        console.log('🎯 [测试] 前端应该能正确显示AI诊断和建议内容');
        
        return parsedData;
        
    } catch (error) {
        console.error('❌ [测试] 数据解析测试失败:', error);
        return null;
    }
}

// 自动运行测试
console.log('🚀 [测试] 后端响应数据解析测试工具已加载');
console.log('📖 [测试] 运行方法: runTest()');

// 延迟1秒后自动运行
setTimeout(() => {
    runTest();
}, 1000); 