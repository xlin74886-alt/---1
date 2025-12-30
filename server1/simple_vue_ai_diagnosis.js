/**
 * 🚀 最简单的Vue AI诊断代码片段
 * 直接复制以下代码到您的Vue组件中即可使用
 */

// ================== 1. 在 data() 中添加 ==================
/*
data() {
  return {
    // 您的其他数据...
    
    // AI诊断数据
    aiLoading: false,
    aiDiagnosis: null,
    aiSuggestions: null,
    aiError: null
  }
}
*/

// ================== 2. 在 methods 中添加 ==================
/*
methods: {
  // 您的其他方法...
  
  // 获取AI诊断和建议
  async getAIDiagnosis(turbineId) {
    this.aiLoading = true
    this.aiError = null
    
    try {
      // 请求AI诊断接口
      const response = await this.$http.get(`/api/ai-diagnosis/${turbineId}`)
      
      // 提取诊断和建议
      this.aiDiagnosis = response.data.ai_diagnosis?.diagnosis || []
      this.aiSuggestions = response.data.ai_diagnosis?.suggestions || []
      
      // 成功提示
      this.$message.success('AI诊断完成!')
      
      // 打印结果（调试用）
      console.log('🧠 AI诊断:', this.aiDiagnosis)
      console.log('💡 维护建议:', this.aiSuggestions)
      
      return true
      
    } catch (error) {
      console.error('AI诊断失败:', error)
      
      // 错误处理
      if (error.response?.status === 404) {
        this.aiError = `风机 ${turbineId} 不存在`
      } else if (error.response?.status === 503) {
        this.aiError = 'AI服务暂时不可用'
      } else {
        this.aiError = '网络连接失败'
      }
      
      this.$message.error(this.aiError)
      return false
      
    } finally {
      this.aiLoading = false
    }
  }
}
*/

// ================== 3. 在模板中显示结果 ==================
/*
<template>
  <div>
    <!-- 您的其他内容... -->
    
    <!-- 触发AI诊断按钮 -->
    <el-button 
      type="primary" 
      @click="getAIDiagnosis('F01')"
      :loading="aiLoading"
    >
      AI诊断分析
    </el-button>
    
    <!-- 显示诊断结果 -->
    <div v-if="aiDiagnosis && aiDiagnosis.length > 0">
      <h4>🧠 AI诊断结论</h4>
      <ul>
        <li v-for="(diagnosis, index) in aiDiagnosis" :key="index">
          {{ diagnosis }}
        </li>
      </ul>
    </div>
    
    <!-- 显示维护建议 -->
    <div v-if="aiSuggestions && aiSuggestions.length > 0">
      <h4>💡 维护建议</h4>
      <ul>
        <li v-for="(suggestion, index) in aiSuggestions" :key="index">
          {{ index + 1 }}. {{ suggestion }}
        </li>
      </ul>
    </div>
    
    <!-- 错误提示 -->
    <el-alert v-if="aiError" :title="aiError" type="error" />
  </div>
</template>
*/

// ================== 4. 使用示例 ==================

// 在按钮点击事件中调用
function handleAIAnalysis() {
  const turbineId = 'F01'; // 您的风机编号
  // const success = await this.getAIDiagnosis(turbineId)
  
  // if (success) {
    // 诊断成功，可以做其他处理
    console.log('AI诊断成功!');
  // }
}

// 在组件加载时自动获取
function mounted() {
  // await this.getAIDiagnosis('F01')
}

// ================== 5. 完整最小示例 ==================

const vueComponent = {
  name: 'YourComponent',
  
  data() {
    return {
      aiLoading: false,
      aiDiagnosis: null,
      aiSuggestions: null,
      aiError: null
    };
  },
  
  methods: {
    async getAIDiagnosis(turbineId) {
      this.aiLoading = true;
      this.aiError = null;
      
      try {
        const response = await this.$http.get(`/api/ai-diagnosis/${turbineId}`);
        this.aiDiagnosis = response.data.ai_diagnosis?.diagnosis || [];
        this.aiSuggestions = response.data.ai_diagnosis?.suggestions || [];
        this.$message.success('AI诊断完成!');
        return true;
      } catch (error) {
        this.aiError = error.response?.status === 404 ? '风机不存在' : '请求失败';
        this.$message.error(this.aiError);
        return false;
      } finally {
        this.aiLoading = false;
      }
    }
  }
};

// ================== 6. Axios 配置示例 ==================

// 如果您使用 axios，请确保正确配置：
/*
import axios from 'axios'

// 设置基础URL
axios.defaults.baseURL = 'http://127.0.0.1:5000'

// 在Vue中使用
Vue.prototype.$http = axios

// 或者在组件中直接导入
import axios from 'axios'

// 在方法中使用
const response = await axios.get(`http://127.0.0.1:5000/api/ai-diagnosis/${turbineId}`)
*/ 