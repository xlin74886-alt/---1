/**
 * 测试AI诊断数据处理修复
 * 
 * 使用方法：在浏览器控制台运行此脚本
 */

console.log('🧪 [测试] 开始AI诊断数据处理修复测试...');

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

// 模拟修复后的handleDiagnosisSuccess函数
function testHandleDiagnosisSuccess(result) {
    console.log('🎯 [测试] handleDiagnosisSuccess 收到的 result:', result);
    
    // 🔥 修复：先解构，然后重新赋值给let变量
    let { diagnosis, recommendations, healthPercentage, problemCount, alertCount, currentStatus } = result;
    
    console.log('🎯 [测试] 解构后的数据:');
    console.log('  - diagnosis:', diagnosis);
    console.log('  - recommendations:', recommendations);
    console.log('  - healthPercentage:', healthPercentage);
    
    // 数据验证 - 现在可以正确修改变量
    if (!diagnosis || !Array.isArray(diagnosis)) {
        console.warn('⚠️ diagnosis 数据无效，使用默认数据');
        diagnosis = [];
    }
    if (!recommendations || !Array.isArray(recommendations)) {
        console.warn('⚠️ recommendations 数据无效，使用默认数据');
        recommendations = [];
    }
    
    console.log('🎯 [测试] 验证后的数据:');
    console.log('  - diagnosis:', diagnosis);
    console.log('  - recommendations:', recommendations);
    
    // 🔥 修复：对于字符串数组，直接使用字符串内容
    const processedDiagnosis = diagnosis.map((item, index) => {
        console.log(`🎯 [测试] 处理诊断项 ${index}:`, item);
        // 如果item是字符串，直接使用；如果是对象，使用对象的属性
        if (typeof item === 'string') {
            return {
                title: `诊断 ${index + 1}`,
                desc: item,
                time: 'AI分析',
                severity: 'info',
                deviceName: '综合分析',
                confidence: 0.85
            };
        } else {
            return {
                title: item?.title || `诊断 ${index + 1}`,
                desc: item?.desc || item?.description || '暂无详细描述',
                time: item?.time || 'AI分析',
                severity: item?.severity || 'info',
                deviceName: item?.deviceName || item?.device_name || '综合分析',
                confidence: item?.confidence || 0.85
            };
        }
    });
    
    const processedRecommendations = recommendations.map((item, index) => {
        console.log(`🎯 [测试] 处理建议项 ${index}:`, item);
        // 如果item是字符串，直接使用；如果是对象，使用对象的属性
        if (typeof item === 'string') {
            return {
                title: `建议 ${index + 1}`,
                desc: item,
                time: 'AI建议',
                priority: 'normal',
                deviceName: '维护计划',
                estimatedTime: '待评估'
            };
        } else {
            return {
                title: item?.title || `建议 ${index + 1}`,
                desc: item?.desc || item?.description || '暂无详细描述',
                time: item?.time || 'AI建议',
                priority: item?.priority || 'normal',
                deviceName: item?.deviceName || item?.device_name || '维护计划',
                estimatedTime: item?.estimatedTime || item?.estimated_time
            };
        }
    });
    
    console.log('🎯 [测试] 最终处理后的数据:');
    console.log('  - processedDiagnosis:', processedDiagnosis);
    console.log('  - processedRecommendations:', processedRecommendations);
    
    return {
        diagnosis: processedDiagnosis,
        recommendations: processedRecommendations
    };
}

// 模拟fetchAIDiagnosisWithRealTimeData的返回结果
const mockResult = {
    success: true,
    diagnosis: mockBackendResponse.diagnosis,
    suggestions: mockBackendResponse.suggestions,
    recommendations: mockBackendResponse.suggestions,
    healthPercentage: 75,
    problemCount: mockBackendResponse.diagnosis.length,
    alertCount: 0,
    currentStatus: '并网发电',
    timestamp: new Date().toISOString()
};

// 运行测试
console.log('🚀 [测试] 开始测试修复后的数据处理...');
const result = testHandleDiagnosisSuccess(mockResult);

console.log('\n📋 [测试] 最终UI应该显示的内容:');
console.log('\n🔍 AI诊断:');
result.diagnosis.forEach((item, index) => {
    console.log(`${index + 1}. ${item.title}`);
    console.log(`   描述: ${item.desc}`);
    console.log(`   时间: ${item.time}`);
    console.log('');
});

console.log('💡 AI建议:');
result.recommendations.forEach((item, index) => {
    console.log(`${index + 1}. ${item.title}`);
    console.log(`   描述: ${item.desc}`);
    console.log(`   时间: ${item.time}`);
    console.log('');
});

console.log('✅ [测试] 修复测试完成! 数据应该能正确显示了'); 