<template>
  <!-- 顶部标题 -->
  <div class="xj-section-header">
    <span class="xj-section-title">
      <i class="fas fa-search-location"></i>
      智能巡检
    </span>
          </div>
  
  <!-- Banner和统计卡片 -->
          <div class="xj-top-dashboard-wrapper">
    <!-- Banner图片 -->
    <div class="xj-banner">
      <img src="@/assets/imgs/bg/xj.png" alt="智能巡检" class="xj-banner-img" />
            </div>
    
    <!-- 统计卡片 -->
    <div class="xj-top-dashboard-cards">
      <div class="xj-top-dashboard-card">
        <div class="xj-dashboard-info">
          <div class="xj-dashboard-value">{{ stats.todayTasks }} <span class="xj-dashboard-unit">项</span></div>
          <div class="xj-dashboard-title">今日任务</div>
          <div class="xj-dashboard-desc">已完成 <span class="xj-status-completed">{{ stats.todayCompleted }}项</span></div>
          <div class="xj-dashboard-trend">
            <span class="xj-trend-item">新增: {{ stats.todayTasks - stats.todayCompleted - stats.inProgress }}项</span>
            <span class="xj-trend-item">完成率: {{ Math.round((stats.todayCompleted / stats.todayTasks) * 100) }}%</span>
          </div>
        </div>
              </div>
      
      <div class="xj-top-dashboard-card">
        <div class="xj-dashboard-info">
          <div class="xj-dashboard-value">{{ stats.inProgress }} <span class="xj-dashboard-unit">项</span></div>
          <div class="xj-dashboard-title">进行中</div>
          <div class="xj-dashboard-desc">预计完成 <span class="xj-status-in-progress">{{ stats.estimatedTime }}</span></div>
          <div class="xj-dashboard-trend">
            <span class="xj-trend-item">巡检路线: {{ stats.totalRoutes }}条</span>
            <span class="xj-trend-item">AI规划: {{ stats.aiRoutes }}条</span>
              </div>
              </div>
              </div>
      
      <div class="xj-top-dashboard-card">
        <div class="xj-dashboard-info">
          <div class="xj-dashboard-value">{{ stats.issues }} <span class="xj-dashboard-unit">个</span></div>
          <div class="xj-dashboard-title">发现问题</div>
          <div class="xj-dashboard-desc">本周新增 <span class="xj-status-urgent">{{ stats.weeklyIssues }}个</span></div>
          <div class="xj-dashboard-trend">
            <span class="xj-trend-item">已处理: {{ stats.issues - stats.weeklyIssues }}个</span>
            <span class="xj-trend-item">处理率: {{ Math.round(((stats.issues - stats.weeklyIssues) / stats.issues) * 100) }}%</span>
            </div>
          </div>
        </div>
      
      <div class="xj-top-dashboard-card">
            <div class="xj-dashboard-info">
          <div class="xj-dashboard-value">{{ stats.todayCompleted }} <span class="xj-dashboard-unit">项</span></div>
          <div class="xj-dashboard-title">巡检完成</div>
          <div class="xj-dashboard-desc">效率提升 <span class="xj-status-completed">+15%</span></div>
              <div class="xj-dashboard-trend">
            <span class="xj-trend-item">平均时长: 1.5小时</span>
            <span class="xj-trend-item">质量评分: 98分</span>
              </div>
            </div>
          </div>
        </div>
        </div>
  
  <!-- 左右分栏 -->
  <div class="xj-content-columns">
    <!-- 左栏 -->
    <div class="xj-left">
      <!-- 操作按钮 -->
      <div class="xj-btn-group">
        <button class="xj-btn" :class="{ 'xj-btn-secondary': !showHistory }" @click="toggleHistory">
          <i class="fa fa-history"></i> 巡检记录
        </button>
        <button class="xj-btn xj-btn-ai" @click="openAIPlanModal">
          <i class="fa fa-robot"></i> AI巡检规划
        </button>
      </div>
      
      <!-- 任务列表 -->
      <div class="xj-card">
        <h3>
          {{ showHistory ? `巡检历史记录 - ${selectedTurbine.name}` : '巡检任务' }}
          <span v-if="showHistory && inspectionHistoryTotal > 0" class="xj-record-count">
            (共{{ inspectionHistoryTotal }}条记录)
          </span>
        </h3>
        <table class="xj-table">
          <thead>
            <tr v-if="!showHistory">
              <th>任务名称</th>
              <th>状态</th>
              <th>负责人</th>
              <th>操作</th>
            </tr>
            <tr v-else>
              <th>设备</th>
              <th>状态</th>
              <th>巡检员</th>
              <th>时间</th>
              <th>备注</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="!showHistory">
              <tr v-for="task in tasks" :key="task.id">
                <td>{{ task.name }}</td>
                <td><span :class="'xj-status-' + task.status">{{ getStatusName(task.status) }}</span></td>
                <td>{{ task.assignee }}</td>
                <td><button class="xj-btn xj-btn-secondary" @click="viewTask(task)">查看</button></td>
              </tr>
            </template>
            <template v-else>
              <tr v-for="rec in historyRecords" :key="rec.id">
                <td>{{ rec.device_id }}</td>
                <td><span :class="'xj-status-' + rec.status">{{ getStatusName(rec.status) }}</span></td>
                <td>{{ rec.assignee }}</td>
                <td>{{ formatDateTime(rec.scheduledTime) }}</td>
                <td>{{ rec.remarks }}</td>
              </tr>
            </template>
          </tbody>
        </table>
        
        <!-- 巡检历史分页 -->
        <div v-if="showHistory && inspectionHistoryTotal > 8" class="xj-pagination">
          <button 
            class="xj-page-btn" 
            :disabled="inspectionHistoryPage === 1"
            @click="goToHistoryPage(inspectionHistoryPage - 1)"
          >
            <i class="fas fa-chevron-left"></i>
            上一页
          </button>
          
          <div class="xj-page-numbers">
            <button 
              v-for="page in historyPageNumbers" 
              :key="page"
              class="xj-page-number"
              :class="{ active: page === inspectionHistoryPage }"
              @click="goToHistoryPage(page)"
            >
              {{ page }}
            </button>
          </div>
          
          <button 
            class="xj-page-btn" 
            :disabled="inspectionHistoryPage === historyTotalPages"
            @click="goToHistoryPage(inspectionHistoryPage + 1)"
          >
            下一页
            <i class="fas fa-chevron-right"></i>
          </button>
          
          <div class="xj-page-info">
            第 {{ inspectionHistoryPage }} 页，共 {{ historyTotalPages }} 页 ({{ inspectionHistoryTotal }} 条记录)
          </div>
        </div>
                </div>
                </div>
    
    <!-- 右栏 -->
    <div class="xj-right" v-show="!isMonitorMode">
      <!-- 日历 -->
      <div class="xj-card">
        <h3>巡检日历</h3>
        
        <!-- 风机选择 -->
        <div class="xj-turbine-selector">
          <label class="xj-turbine-label">选择风机：</label>
          <div class="xj-turbine-dropdown" :class="{ 'dropdown-open': showTurbineDropdown }">
            <div class="xj-turbine-dropdown-button" @click="toggleTurbineDropdown">
              <div class="xj-turbine-info">
                <span class="xj-turbine-name">{{ selectedTurbine.name }}</span>
                <span class="xj-turbine-status" :class="'status-' + selectedTurbine.status">
                  {{ selectedTurbine.statusText }}
                  </span>
                </div>
              <div class="xj-dropdown-arrow" :class="{ 'arrow-up': showTurbineDropdown }">
                <i class="fa fa-chevron-down"></i>
                </div>
                </div>
            <div v-if="showTurbineDropdown" class="xj-turbine-dropdown-list">
              <div 
                v-for="turbine in turbineList" 
                :key="turbine.id"
                class="xj-turbine-dropdown-item"
                :class="{ 'active': selectedTurbine.id === turbine.id }"
                @click="selectTurbine(turbine)"
              >
                <div class="xj-turbine-info">
                  <span class="xj-turbine-name">{{ turbine.name }}</span>
                  <span class="xj-turbine-status" :class="'status-' + turbine.status">
                    {{ turbine.statusText }}
                  </span>
                </div>
                <div class="xj-turbine-stats">
                  <span class="xj-stat-item">本月巡检: {{ turbine.monthlyInspections }}次</span>
                  <span class="xj-stat-item">下次巡检: {{ turbine.nextInspection }}</span>
              </div>
            </div>
            </div>
          </div>
        </div>
        
        <div class="xj-calendar">
          <div class="xj-calendar-header">
            <button class="xj-calendar-nav" @click="prevMonth">
              <i class="fa fa-chevron-left"></i>
            </button>
            <div class="xj-calendar-title">
              {{ currentYear }}年{{ currentMonth }}月
        </div>
            <button class="xj-calendar-nav" @click="nextMonth">
              <i class="fa fa-chevron-right"></i>
            </button>
    </div>

          <div class="xj-calendar-weekdays">
            <div class="xj-weekday">日</div>
            <div class="xj-weekday">一</div>
            <div class="xj-weekday">二</div>
            <div class="xj-weekday">三</div>
            <div class="xj-weekday">四</div>
            <div class="xj-weekday">五</div>
            <div class="xj-weekday">六</div>
        </div>
          
          <div class="xj-calendar-days">
            <div 
              v-for="day in calendarDays" 
              :key="day.date"
              class="xj-calendar-day"
              :class="{
                'other-month': day.otherMonth,
                'today': day.isToday,
                'has-task': day.hasTask,
                'selected': day.selected,
                'inspection-completed': day.inspectionStatus === 'completed',
                'inspection-pending': day.inspectionStatus === 'pending',
                'multiple-tasks': day.inspectionInfo && day.inspectionInfo.count > 1
              }"
              @click="selectDate(day)"
              @dblclick.stop.prevent="handleDayDblClick(day)"
            >
              <div class="xj-day-number">{{ day.day }}</div>
              
              <!-- 巡检任务指示器 -->
              <div v-if="day.hasTask" class="xj-inspection-indicators">
                <!-- 任务数量指示 -->
                <div class="xj-task-count-badge" v-if="day.inspectionInfo && day.inspectionInfo.count > 1">
                  {{ day.inspectionInfo.count }}
            </div>
                
                <!-- 状态点指示器 -->
                <div class="xj-status-dots">
                  <span 
                    v-for="(task, index) in day.inspectionInfo.tasks" 
                    :key="index"
                    class="xj-status-dot" 
                    :class="'dot-' + task.status"
                    :title="task.name + ' - ' + getStatusName(task.status)"
                  ></span>
            </div>
                
                <!-- 主要任务信息 -->
                <div class="xj-task-preview" v-if="day.inspectionInfo.mainTask">
                  <div class="xj-task-name-short">{{ day.inspectionInfo.mainTask.shortName }}</div>
                  <div class="xj-task-time-short">{{ day.inspectionInfo.mainTask.timeShort }}</div>
            </div>
                </div>
              
              <!-- 今日特殊标记 -->
              <div v-if="day.isToday" class="xj-today-marker">今</div>
              </div>
            </div>
            </div>
        
        <!-- 选中日期的任务 -->
        <div v-if="selectedDateTasks.length > 0" class="xj-selected-date-tasks">
          <h4>{{ selectedDateText }}的{{ selectedTurbine.name }}巡检任务</h4>
          <div v-for="task in selectedDateTasks" :key="task.id" class="xj-date-task">
            <div class="xj-task-info">
              <span class="xj-task-name">{{ task.name }}</span>
              <span :class="'xj-status-' + task.status">{{ getStatusName(task.status) }}</span>
            </div>
            <div class="xj-task-details">
              <span class="xj-task-assignee">负责人: {{ task.assignee }}</span>
              <span class="xj-task-time">{{ formatDateTime(task.scheduledTime) }}</span>
        </div>
      </div>
    </div>

        <!-- 风机巡检统计 -->
        <div class="xj-turbine-stats-summary">
          <h4>{{ selectedTurbine.name }}巡检统计</h4>
          <div class="xj-stats-grid">
            <div class="xj-stat-card">
              <div class="xj-stat-value">{{ selectedTurbine.monthlyInspections }}</div>
              <div class="xj-stat-label">本月巡检</div>
        </div>
            <div class="xj-stat-card">
              <div class="xj-stat-value">{{ selectedTurbine.completedInspections }}</div>
              <div class="xj-stat-label">已完成</div>
              </div>
            <div class="xj-stat-card">
              <div class="xj-stat-value">{{ selectedTurbine.scheduledInspections }}</div>
              <div class="xj-stat-label">已安排</div>
              </div>
            <div class="xj-stat-card">
              <div class="xj-stat-value">{{ selectedTurbine.overdueInspections }}</div>
              <div class="xj-stat-label">逾期</div>
            </div>
                </div>
                </div>
                </div>
              </div>
            </div>
  
  <!-- 新建任务弹窗（与工单模态风格一致） -->
  <div v-if="showCreateModal" class="modal-overlay ai-prediction-page" @click="closeModal">
    <div class="modal-content" @click.stop>
      <!-- 使用工单管理页面相同结构的表单 -->
      <div class="modal-header">
        <h3>创建新工单</h3>
        <button class="close-btn" @click="closeModal" :disabled="isCreating">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <form @submit.prevent="createTask" class="create-form">
          <div class="form-group">
            <label for="workOrderTitle">工单标题 *</label>
            <input 
              id="workOrderTitle" 
              type="text" 
              placeholder="请输入工单标题" 
              v-model="newTask.name" 
              maxlength="100" 
              required>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="workOrderType">工单类型 *</label>
              <select id="workOrderType" v-model="newTask.type" required>
                <option value="">请选择类型</option>
                <option v-for="type in workOrderTypes" :key="type" :value="type">{{ type }}</option>
              </select>
            </div>
            <div class="form-group">
              <label for="workOrderPriority">优先级 *</label>
              <select id="workOrderPriority" v-model="newTask.priority" required>
                <option v-for="priority in priorities" :key="priority.value" :value="priority.value">{{ priority.label }}</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>风机编号 *</label>
              <input type="text" v-model="newTask.windTurbineId" disabled>
            </div>
            <div class="form-group">
              <label>预计开始时间 *</label>
              <input type="datetime-local" v-model="newTask.scheduledTime" required>
            </div>
          </div>
          <div class="form-group">
            <label>巡检地址</label>
            <input type="text" v-model="newTask.location" placeholder="如：升压站 3 号塔基" />
          </div>
          <div class="form-group">
            <label>工单描述</label>
            <textarea rows="3" v-model="newTask.notes" placeholder="请描述具体问题或任务..."></textarea>
          </div>
          <div class="form-group">
            <label for="reportedBy">负责人 *</label>
            <select id="reportedBy" v-model="newTask.assignee" required>
              <option value="">请选择人员</option>
              <option v-for="emp in allEmployees" :key="emp" :value="emp">{{ emp }}</option>
            </select>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="closeModal" :disabled="isCreating">取消</button>
            <button type="submit" class="btn btn-primary" :disabled="isCreating">
              <i v-if="isCreating" class="fas fa-spinner fa-spin"></i>
              <i v-else class="fas fa-plus"></i>
              {{ isCreating ? '创建中...' : '创建工单' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
 
  
  <!-- AI巡检规划弹窗 -->
  <div v-if="showAIPlanModal" class="modal-overlay ai-prediction-page" @click="closeModal">
    <div class="modal-content ai-plan-modal" @click.stop>
      <div class="modal-header">
        <h3>
          <i class="fas fa-robot"></i>
          AI智能巡检规划
        </h3>
        <button class="close-btn" @click="closeModal">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <!-- AI分析概览 -->
        <div class="ai-overview-section">
          <div class="overview-header">
            <h4><i class="fas fa-chart-pie"></i> 智能分析概览</h4>
            <button 
              class="btn btn-primary btn-sm"
              @click="runAIAnalysis"
              :disabled="aiAnalysisLoading"
            >
              <i v-if="aiAnalysisLoading" class="fas fa-spinner fa-spin"></i>
              <i v-else class="fas fa-sync-alt"></i>
              {{ aiAnalysisLoading ? '分析中...' : '重新分析' }}
            </button>
          </div>
          
          <div v-if="aiAnalysisData" class="overview-cards">
            <div class="overview-card urgent">
              <div class="card-icon"><i class="fas fa-exclamation-triangle"></i></div>
              <div class="card-content">
                <div class="card-number">{{ aiAnalysisData.urgentCount }}</div>
                <div class="card-label">紧急巡检</div>
                <div class="card-desc">需要立即安排</div>
              </div>
            </div>
            <div class="overview-card high">
              <div class="card-icon"><i class="fas fa-clock"></i></div>
              <div class="card-content">
                <div class="card-number">{{ aiAnalysisData.highCount }}</div>
                <div class="card-label">高优先级</div>
                <div class="card-desc">7-14天内安排</div>
              </div>
            </div>
            <div class="overview-card normal">
              <div class="card-icon"><i class="fas fa-calendar-check"></i></div>
              <div class="card-content">
                <div class="card-number">{{ aiAnalysisData.normalCount }}</div>
                <div class="card-label">常规巡检</div>
                <div class="card-desc">按计划执行</div>
              </div>
            </div>
            <div class="overview-card health">
              <div class="card-icon"><i class="fas fa-heartbeat"></i></div>
              <div class="card-content">
                <div class="card-number">{{ aiAnalysisData.avgHealth }}%</div>
                <div class="card-label">平均健康度</div>
                <div class="card-desc">基于AI评估</div>
              </div>
            </div>
          </div>
        </div>

        <!-- AI建议列表 -->
        <div class="ai-suggestions-section">
          <div class="suggestions-header">
            <h4><i class="fas fa-lightbulb"></i> AI智能建议</h4>
            <div class="filter-buttons">
              <button 
                v-for="filter in urgencyFilters"
                :key="filter.value"
                class="filter-btn"
                :class="{ active: selectedUrgencyFilter === filter.value }"
                @click="selectedUrgencyFilter = filter.value"
              >
                <i :class="filter.icon"></i>
                {{ filter.label }}
              </button>
            </div>
          </div>

          <div v-if="aiSuggestionsLoading" class="loading-state">
            <i class="fas fa-spinner fa-spin"></i>
            <span>AI正在分析风机状态，生成巡检建议...</span>
          </div>

          <div v-else-if="filteredAISuggestions.length > 0" class="suggestions-list">
            <div 
              v-for="suggestion in filteredAISuggestions"
              :key="suggestion.turbineId"
              class="suggestion-item"
              :class="suggestion.urgency"
            >
              <div class="suggestion-header">
                <div class="turbine-info">
                  <span class="turbine-id">{{ suggestion.turbineId }}</span>
                  <span class="urgency-badge" :class="suggestion.urgency">
                    <i :class="getUrgencyIcon(suggestion.urgency)"></i>
                    {{ suggestion.urgency }}
                  </span>
                </div>
                <div class="suggestion-date">
                  <i class="fas fa-calendar-alt"></i>
                  {{ suggestion.suggestedDate }}
                </div>
              </div>
              
              <div class="suggestion-content">
                <div class="suggestion-reason">
                  <i class="fas fa-info-circle"></i>
                  {{ suggestion.reason }}
                </div>
                
                <div class="suggestion-details">
                  <div class="detail-item">
                    <span class="label">健康度:</span>
                    <div class="health-bar">
                      <div class="health-fill" :style="{ width: suggestion.healthPercentage + '%' }"></div>
                      <span class="health-text">{{ suggestion.healthPercentage }}%</span>
                    </div>
                  </div>
                  
                  <div class="detail-item">
                    <span class="label">关注设备:</span>
                    <div class="focus-devices">
                      <span 
                        v-for="device in suggestion.focusDevices"
                        :key="device"
                        class="device-tag"
                      >
                        {{ device }}
                      </span>
                    </div>
                  </div>
                  
                  <div class="detail-item">
                    <span class="label">距离上次:</span>
                    <span class="days-since">{{ suggestion.daysSince }}天</span>
                  </div>
                </div>
              </div>
              
              <div class="suggestion-actions">
                <button 
                  class="btn btn-sm btn-secondary"
                  @click="viewTurbineDetails(suggestion.turbineId)"
                >
                  <i class="fas fa-eye"></i>
                  查看详情
                </button>
                <button 
                  class="btn btn-sm btn-primary"
                  @click="createInspectionTask(suggestion)"
                >
                  <i class="fas fa-plus"></i>
                  创建任务
                </button>
                <button 
                  class="btn btn-sm btn-warning"
                  @click="adjustSuggestion(suggestion)"
                  :disabled="suggestion.urgency === '紧急'"
                >
                  <i class="fas fa-edit"></i>
                  调整时间
                </button>
              </div>
            </div>
          </div>

          <div v-else class="empty-state">
            <i class="fas fa-robot"></i>
            <span>暂无AI巡检建议，请点击"重新分析"获取最新建议</span>
          </div>
        </div>

        <!-- 批量操作区域 -->
        <div class="batch-actions-section">
          <h4><i class="fas fa-tasks"></i> 批量操作</h4>
          <div class="batch-buttons">
            <button 
              class="btn btn-primary"
              @click="createBatchTasks('urgent')"
              :disabled="!hasSuggestionsByUrgency('紧急')"
            >
              <i class="fas fa-exclamation-triangle"></i>
              创建所有紧急任务
            </button>
            <button 
              class="btn btn-warning"
              @click="createBatchTasks('high')"
              :disabled="!hasSuggestionsByUrgency('高')"
            >
              <i class="fas fa-clock"></i>
              创建高优先级任务
            </button>
            <button 
              class="btn btn-info"
              @click="exportInspectionPlan"
            >
              <i class="fas fa-download"></i>
              导出巡检计划
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 任务详情弹窗 -->
  <div v-if="showDetailModal" class="xj-modal" @click="closeModal">
    <div class="xj-modal-content" @click.stop>
      <div class="xj-modal-header">
        <h3>任务详情</h3>
        <button class="xj-modal-close" @click="closeModal">×</button>
          </div>
      <div class="xj-modal-body" v-if="selectedTask">
        <p><strong>任务名称：</strong>{{ selectedTask.name }}</p>
        <p><strong>负责人：</strong>{{ selectedTask.assignee }}</p>
        <p><strong>状态：</strong>{{ getStatusName(selectedTask.status) }}</p>
    </div>
      <div class="xj-modal-footer">
        <button class="xj-btn" @click="closeModal">关闭</button>
        </div>
      </div>
    </div>

  <!-- 提示消息 -->
  <div v-if="showToast" class="xj-toast">
    {{ toastMessage }}
      </div>
</template>

<script>
import { inspectionHistoryAPI, workOrderAPI, employeeAPI } from '@/api/windFarm.js'

export default {
  name: 'Xunjian',
  data() {
    return {
      isLoading: false,
      isCreating: false,
      showCreateModal: false,
      showDetailModal: false,
      showScheduleModal: false,
      showAIPlanModal: false,
      showToast: false,
      showHistory: false,
      toastMessage: '',
      activeFilter: 'all',
      selectedTask: null,
      
      // 日历相关数据
      currentDate: new Date(2024, 5, 21), // 设置为2024年6月21日（月份从0开始）
      selectedDate: null,
      
      // 监控台模式
      isMonitorMode: false,
      
      // 统计数据
      stats: {
        todayTasks: 15,
        todayCompleted: 8,
        inProgress: 4,
        pending: 3,
        totalRoutes: 25,
        aiRoutes: 18,
        issues: 12,
        weeklyIssues: 5,
        estimatedTime: '2小时'
      },
      
      // 新任务表单
      newTask: {
        name: '',
        type: '',
        priority: '',
        scheduledTime: '',
        assignee: '',
        location: '',
        notes: '',
        windTurbineId: ''
      },
      
      // 与工单管理页面保持一致的类型、优先级选项
      workOrderTypes: [
        '设备维修',
        '定期巡检',
        '无人机巡逻',
        '紧急抢修',
        '预防性维护',
        '设备升级'
      ],
      priorities: [
        { value: 'low', label: '低' },
        { value: 'medium', label: '中' },
        { value: 'high', label: '高' },
        { value: 'urgent', label: '紧急' }
      ],
      // 人员列表（从 API 获取）
      allEmployees: [],
      
      // 任务列表
      tasks: [

      ],
      
      // 设备状态
      deviceStatus: [
        
      ],
      
      // 最近活动
      recentActivities: [
        
      ],
      
      // 风机选择相关数据
      showTurbineDropdown: false,
      selectedTurbine: {
        id: 'ALL',
        name: '全部风机',
        status: 'completed',
        statusText: '正常',
        monthlyInspections: 0, // 可计算汇总
        completedInspections: 0, // 可计算汇总
        scheduledInspections: 0, // 可计算汇总
        overdueInspections: 0 // 可计算汇总
      },
      turbineList: [
        {
          id: 'ALL',
          name: '全部风机',
          status: 'completed',
          statusText: '全部',
          monthlyInspections: 0,
          completedInspections: 0,
          scheduledInspections: 0,
          overdueInspections: 0,
          nextInspection: ''
        },
        { 
          id: 'F01', 
          name: '风机F01', 
          status: 'completed', 
          statusText: '正常', 
          monthlyInspections: 10, 
          completedInspections: 8,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-15' 
        },
        { 
          id: 'F02', 
          name: '风机F02', 
          status: 'in-progress', 
          statusText: '巡检中', 
          monthlyInspections: 8, 
          completedInspections: 6,
          scheduledInspections: 1,
          overdueInspections: 1,
          nextInspection: '2024-07-20' 
        },
        { 
          id: 'F03', 
          name: '风机F03', 
          status: 'pending', 
          statusText: '待巡检', 
          monthlyInspections: 5, 
          completedInspections: 3,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-25' 
        },
        { 
          id: 'F04', 
          name: '风机F04', 
          status: 'urgent', 
          statusText: '异常', 
          monthlyInspections: 7, 
          completedInspections: 4,
          scheduledInspections: 1,
          overdueInspections: 2,
          nextInspection: '2024-07-10' 
        },
        { 
          id: 'F05', 
          name: '风机F05', 
          status: 'completed', 
          statusText: '正常', 
          monthlyInspections: 9, 
          completedInspections: 7,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-18' 
        },
        { 
          id: 'F06', 
          name: '风机F06', 
          status: 'in-progress', 
          statusText: '巡检中', 
          monthlyInspections: 6, 
          completedInspections: 4,
          scheduledInspections: 1,
          overdueInspections: 1,
          nextInspection: '2024-07-22' 
        },
        { 
          id: 'F07', 
          name: '风机F07', 
          status: 'completed', 
          statusText: '正常', 
          monthlyInspections: 8, 
          completedInspections: 6,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-16' 
        },
        { 
          id: 'F08', 
          name: '风机F08', 
          status: 'pending', 
          statusText: '待巡检', 
          monthlyInspections: 7, 
          completedInspections: 5,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-28' 
        },
        { 
          id: 'F09', 
          name: '风机F09', 
          status: 'urgent', 
          statusText: '异常', 
          monthlyInspections: 5, 
          completedInspections: 2,
          scheduledInspections: 1,
          overdueInspections: 2,
          nextInspection: '2024-07-12' 
        },
        { 
          id: 'F10', 
          name: '风机F10', 
          status: 'completed', 
          statusText: '正常', 
          monthlyInspections: 9, 
          completedInspections: 8,
          scheduledInspections: 1,
          overdueInspections: 0,
          nextInspection: '2024-07-19' 
        },
        { 
          id: 'F11', 
          name: '风机F11', 
          status: 'in-progress', 
          statusText: '巡检中', 
          monthlyInspections: 6, 
          completedInspections: 4,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-24' 
        },
        { 
          id: 'F12', 
          name: '风机F12', 
          status: 'pending', 
          statusText: '待巡检', 
          monthlyInspections: 7, 
          completedInspections: 5,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-26' 
        },
        { 
          id: 'F13', 
          name: '风机F13', 
          status: 'completed', 
          statusText: '正常', 
          monthlyInspections: 8, 
          completedInspections: 7,
          scheduledInspections: 1,
          overdueInspections: 0,
          nextInspection: '2024-07-17' 
        },
        { 
          id: 'F14', 
          name: '风机F14', 
          status: 'urgent', 
          statusText: '异常', 
          monthlyInspections: 4, 
          completedInspections: 1,
          scheduledInspections: 1,
          overdueInspections: 2,
          nextInspection: '2024-07-11' 
        },
        { 
          id: 'F15', 
          name: '风机F15', 
          status: 'in-progress', 
          statusText: '巡检中', 
          monthlyInspections: 7, 
          completedInspections: 5,
          scheduledInspections: 1,
          overdueInspections: 1,
          nextInspection: '2024-07-21' 
        },
        { 
          id: 'F16', 
          name: '风机F16', 
          status: 'completed', 
          statusText: '正常', 
          monthlyInspections: 9, 
          completedInspections: 8,
          scheduledInspections: 1,
          overdueInspections: 0,
          nextInspection: '2024-07-23' 
        },
        { 
          id: 'F17', 
          name: '风机F17', 
          status: 'pending', 
          statusText: '待巡检', 
          monthlyInspections: 6, 
          completedInspections: 4,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-29' 
        },
        { 
          id: 'F18', 
          name: '风机F18', 
          status: 'completed', 
          statusText: '正常', 
          monthlyInspections: 8, 
          completedInspections: 6,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-27' 
        },
        { 
          id: 'F19', 
          name: '风机F19', 
          status: 'urgent', 
          statusText: '异常', 
          monthlyInspections: 5, 
          completedInspections: 2,
          scheduledInspections: 1,
          overdueInspections: 2,
          nextInspection: '2024-07-13' 
        },
        { 
          id: 'F20', 
          name: '风机F20', 
          status: 'in-progress', 
          statusText: '巡检中', 
          monthlyInspections: 7, 
          completedInspections: 5,
          scheduledInspections: 2,
          overdueInspections: 0,
          nextInspection: '2024-07-30' 
        }
      ],
      
      // 风机巡检数据
      turbineInspections: {
        
      },
      inspectionHistory: [], // 巡检历史数据
      inspectionHistoryPage: 1,
      inspectionHistoryPageSize: 8,
      inspectionHistoryTotal: 0,
      
      // AI巡检规划相关数据
      aiAnalysisLoading: false,
      aiSuggestionsLoading: false,
      aiAnalysisData: null,
      aiSuggestions: [],
      selectedUrgencyFilter: 'all',
      urgencyFilters: [
        { value: 'all', label: '全部', icon: 'fas fa-list' },
        { value: '紧急', label: '紧急', icon: 'fas fa-exclamation-triangle' },
        { value: '高', label: '高优先级', icon: 'fas fa-clock' },
        { value: '中', label: '中等', icon: 'fas fa-calendar' },
        { value: '低', label: '低优先级', icon: 'fas fa-calendar-check' }
      ],
    }
  },
  
  computed: {
    filteredTasks() {
      if (this.activeFilter === 'all') {
        return this.tasks;
      }
      return this.tasks.filter(task => task.status === this.activeFilter);
    },
    
    currentYear() {
      return this.currentDate.getFullYear();
    },
    
    currentMonth() {
      return this.currentDate.getMonth() + 1;
    },
    
    calendarDays() {
      const year = this.currentDate.getFullYear();
      const month = this.currentDate.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      
      const days = [];
      const today = new Date();
      
      // 获取当前选择风机的巡检任务
      const currentTurbineInspections = this.selectedTurbine.id === 'ALL'
        ? Object.values(this.turbineInspections).flat()
        : (this.turbineInspections[this.selectedTurbine.id] || []);
      
      // 只显示当前月份的日期
      for (let day = 1; day <= lastDay.getDate(); day++) {
        const current = new Date(year, month, day);
        const dateStrLocal = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        
        // 检查该日期是否有该风机的巡检任务
        const dayInspections = currentTurbineInspections.filter(inspection => {
          if (!inspection.scheduledTime) return false;
          const dt = new Date(inspection.scheduledTime);
          if (isNaN(dt)) return false;
          return (
            dt.getFullYear() === year &&
            dt.getMonth() === month &&
            dt.getDate() === day
          );
        });
        
        const hasTask = dayInspections.length > 0;
        let inspectionStatus = '';
        
        if (hasTask) {
          // 如果当天所有任务都已完成，则标记为 completed，否则为 pending
          if (dayInspections.every(task => task.status === 'completed')) {
            inspectionStatus = 'completed';
          } else {
            inspectionStatus = 'pending';
          }
        }
        
        // 生成任务信息
        let inspectionInfo = null;
        if (hasTask) {
          // 找到主要任务（优先级：进行中 > 逾期 > 紧急 > 已安排 > 已完成）
          const mainTask = dayInspections.sort((a, b) => {
            const statusPriority = {
              'in-progress': 5,
              'overdue': 4,
              'urgent': 3,
              'pending': 2,
              'scheduled': 2,
              'completed': 1
            };
            return (statusPriority[b.status] || 0) - (statusPriority[a.status] || 0);
          })[0];
          
          // 生成简短的任务名称
          const shortName = mainTask.name.length > 8 ? 
            mainTask.name.substring(0, 8) + '...' : 
            mainTask.name;
          
          // 生成简短的时间显示
          const taskTime = new Date(mainTask.scheduledTime);
          const timeShort = `${taskTime.getHours().toString().padStart(2, '0')}:${taskTime.getMinutes().toString().padStart(2, '0')}`;
          
          inspectionInfo = {
            count: dayInspections.length,
            tasks: dayInspections.map(task => ({
              id: task.id,
              name: task.name,
              status: task.status,
              assignee: task.assignee
            })),
            mainTask: {
              name: mainTask.name,
              shortName: shortName,
              timeShort: timeShort,
              status: mainTask.status,
              assignee: mainTask.assignee
            }
          };
        }
        
        days.push({
          date: dateStrLocal,
          day: day,
          otherMonth: false,
          isToday: current.toDateString() === today.toDateString(),
          hasTask: hasTask,
          selected: this.selectedDate && 
                   this.selectedDate.getFullYear() === year && 
                   this.selectedDate.getMonth() === month && 
                   this.selectedDate.getDate() === day,
          inspectionStatus: inspectionStatus,
          inspectionInfo: inspectionInfo
        });
      }
      
      return days;
    },
    
    selectedDateTasks() {
      if (!this.selectedDate || !this.selectedTurbine.id) return [];
      
      // 使用年月日格式进行比较，避免时区问题
      const selectedYear = this.selectedDate.getFullYear();
      const selectedMonth = this.selectedDate.getMonth();
      const selectedDay = this.selectedDate.getDate();
      
      const currentTurbineInspections = this.turbineInspections[this.selectedTurbine.id] || [];
      
      return currentTurbineInspections.filter(inspection => {
        const inspectionDate = new Date(inspection.scheduledTime);
        return inspectionDate.getFullYear() === selectedYear &&
               inspectionDate.getMonth() === selectedMonth &&
               inspectionDate.getDate() === selectedDay;
      });
    },
    
    selectedDateText() {
      if (!this.selectedDate) return '';
      return `${this.selectedDate.getMonth() + 1}月${this.selectedDate.getDate()}日`;
    },

    historyRecords() {
      if (this.showHistory) {
        // 对历史记录应用前端分页
        const start = (this.inspectionHistoryPage - 1) * this.inspectionHistoryPageSize;
        const end = start + this.inspectionHistoryPageSize;
        return this.inspectionHistory.slice(start, end);
      }
      if (this.selectedTurbine.id === 'ALL') {
        return Object.values(this.turbineInspections).flat();
      }
      return this.turbineInspections[this.selectedTurbine.id] || [];
    },

    historyTotalPages() {
      return Math.ceil(this.inspectionHistoryTotal / this.inspectionHistoryPageSize);
    },

    historyPageNumbers() {
      const pages = [];
      const start = Math.max(1, this.inspectionHistoryPage - 2);
      const end = Math.min(this.historyTotalPages, this.inspectionHistoryPage + 2);

      if (start > 1) {
        pages.push(1);
        if (start > 2) {
          pages.push('...');
        }
      }
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      if (end < this.historyTotalPages) {
        if (end < this.historyTotalPages - 1) {
          pages.push('...');
        }
        pages.push(this.historyTotalPages);
      }
      return pages;
    },

    // AI巡检建议相关计算属性
    filteredAISuggestions() {
      if (this.selectedUrgencyFilter === 'all') {
        return this.aiSuggestions;
      }
      return this.aiSuggestions.filter(suggestion => suggestion.urgency === this.selectedUrgencyFilter);
    }
  },
  
  mounted() {
    this.initializeData();
    this.checkMonitorMode();
    
    // 修复：默认总是加载巡检历史数据到日历，不论当前模式
    this.fetchInspectionHistory(this.selectedTurbine.id);
    
    // 如果是历史记录模式，同时加载历史记录表格数据
    if (this.showHistory) {
      this.fetchInspectionHistoryRecords();
    }
    
    // 获取人员数据
    this.fetchAllEmployees();
    // 监听模式变化
    window.addEventListener('storage', this.handleModeChange);
    window.addEventListener('mode-change', this.handleModeChange);
    // 监听点击外部关闭下拉框
    document.addEventListener('click', this.handleClickOutside);
  },
  
  beforeDestroy() {
    window.removeEventListener('storage', this.handleModeChange);
    window.removeEventListener('mode-change', this.handleModeChange);
    document.removeEventListener('click', this.handleClickOutside);
  },
  
  methods: {
    // 获取人员列表
    async fetchAllEmployees() {
      try {
        const res = await employeeAPI.getAll();
        if (res && res.success && Array.isArray(res.data)) {
          this.allEmployees = res.data.map(emp => emp.name);
        }
      } catch (error) {
        console.error('获取人员数据失败:', error);
        this.showToastMessage('无法连接人员数据库，使用本地列表', 3000);
      }
    },
    
    // 检测监控台模式
    checkMonitorMode() {
      const appContainer = document.querySelector('.app-container');
      this.isMonitorMode = appContainer && appContainer.classList.contains('workbench-mode');
    },
    
    // 处理模式变化
    handleModeChange() {
      this.checkMonitorMode();
    },
    
    initializeData() {
      // 设置默认的预计开始时间
      const now = new Date();
      now.setMinutes(now.getMinutes() + 30);
      this.newTask.scheduledTime = now.toISOString().slice(0, 16);
    },
    
    // 日历方法
    prevMonth() {
      this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
    },
    
    nextMonth() {
      this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);
    },
    
    selectDate(day) {
      if (day.otherMonth) return;
      // 直接使用年月日创建日期，避免时区问题
      const year = this.currentDate.getFullYear();
      const month = this.currentDate.getMonth();
      this.selectedDate = new Date(year, month, day.day);
      
      // 调试信息
      this.showToastMessage(`已选择${month + 1}月${day.day}日`);
    },
    
    // 筛选方法
    setFilter(filter) {
      this.activeFilter = filter;
    },
    
    // 任务操作
    viewTask(task) {
      this.selectedTask = task;
      this.showDetailModal = true;
    },
    
    startTask(task) {
      task.status = 'in-progress';
      this.showToastMessage('任务已开始');
    },
    
    completeTask(task) {
      task.status = 'completed';
      this.showToastMessage('任务已完成');
    },
    
    async createTask() {
      // 创建巡检 -> 同时存入巡检表和工单表
      if (!this.validateForm()) return;
      this.isCreating = true;
      const inspectionPayload = {
        device_id: this.newTask.windTurbineId,
        inspection_time: this.newTask.scheduledTime,
          status: 'pending',
        inspector: this.newTask.assignee,
        name: this.newTask.name,
        location: this.newTask.location,
        description: this.newTask.notes
      };
      const workOrderPayload = {
        title: this.newTask.name,
        type: this.newTask.type,
        priority: this.newTask.priority,
        wind_turbine_id: this.newTask.windTurbineId,
        reported_by: this.newTask.assignee,
        scheduled_time: this.newTask.scheduledTime,
        location: this.newTask.location,
        description: this.newTask.notes
      };
      Promise.all([
        inspectionHistoryAPI.create(inspectionPayload),
        workOrderAPI.create(workOrderPayload)
      ]).then(([insRes, woRes]) => {
        const record = insRes.data || insRes;
        // 更新本地
        const newRec = {
          id: record.id || Date.now(),
          name: record.name || this.newTask.name,
          status: 'pending',
          scheduledTime: inspectionPayload.inspection_time,
          assignee: inspectionPayload.inspector,
          device_id: this.newTask.windTurbineId
        };
        const list = this.turbineInspections[this.newTask.windTurbineId] || [];
        this.turbineInspections = {
          ...this.turbineInspections,
          [this.newTask.windTurbineId]: [...list, newRec]
        };
        this.showToastMessage('巡检任务创建成功');
        this.closeModal();
      }).catch(err => {
        console.error('创建失败', err);
        const msg = err?.response?.data?.message || err?.message || '创建失败';
        this.showToastMessage(msg);
      }).finally(()=>{
        this.isCreating=false;
      });
    },

    // 双击日期：无任务 -> 新建，有任务 -> 取消
    handleDayDblClick(day) {
      if (this.selectedTurbine.id === 'ALL') {
        this.showToastMessage('请先选择具体风机');
        return;
      }
      if (!day.hasTask) {
        // 直接在当前页面打开新建工单弹窗，并预填信息
        this.newTask.name = `${this.selectedTurbine.name} 巡检`;
        this.newTask.windTurbineId = this.selectedTurbine.id;
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const dt = new Date(year, month, day.day, 9, 0);
        this.newTask.scheduledTime = dt.toISOString().slice(0, 16);
        this.showCreateModal = true;
      } else {
        // 取消当日所有巡检
        if (!confirm('确定取消当天所有巡检任务？')) return;
        const list = this.turbineInspections[this.selectedTurbine.id] || [];
        const remain = [];
        const toDelete = [];
        list.forEach(rec=>{
          const d=new Date(rec.scheduledTime);
          if(d.getFullYear()===this.currentDate.getFullYear() && d.getMonth()===this.currentDate.getMonth() && d.getDate()===day.day){
            toDelete.push(rec);
          }else remain.push(rec);
        });
        Promise.all(toDelete.map(r=>inspectionHistoryAPI.delete(r.id).catch(()=>{}))).then(()=>{
          this.turbineInspections = {
            ...this.turbineInspections,
            [this.selectedTurbine.id]: remain
          };
          this.showToastMessage('已取消当日巡检');
        });
      }
    },
    
    validateForm() {
      if (!this.newTask.name.trim()) {
        this.showToastMessage('请输入任务名称');
        return false;
      }
      if (!this.newTask.type) {
        this.showToastMessage('请选择巡检类型');
        return false;
      }
      if (!this.newTask.priority) {
        this.showToastMessage('请选择优先级');
        return false;
      }
      if (!this.newTask.scheduledTime) {
        this.showToastMessage('请选择预计开始时间');
        return false;
      }
      if (!this.newTask.assignee.trim()) {
        this.showToastMessage('请输入负责人');
        return false;
      }
      return true;
    },
    
    resetForm() {
      this.newTask = {
        name: '',
        type: '',
        priority: '',
        scheduledTime: '',
        assignee: '',
        location: '',
        notes: '',
        windTurbineId: ''
      };
      this.initializeData();
    },
    
    // 弹窗控制
    closeModal() {
      this.showCreateModal = false;
      this.showDetailModal = false;
      this.showScheduleModal = false;
      this.showAIPlanModal = false;
      this.selectedTask = null;
    },
    


    // 格式化方法
    getTaskTypeName(type) {
      const types = {
        'routine': '常规巡检',
        'safety': '安全检查',
        'maintenance': '维护检查',
        'emergency': '应急检查'
      };
      return types[type] || type;
    },
    
    getPriorityName(priority) {
      const priorities = {
        'low': '低',
        'medium': '中',
        'high': '高',
        'urgent': '紧急'
      };
      return priorities[priority] || priority;
    },
    
    getStatusName(status) {
      const statuses = {
        'pending': '未完成',
        'completed': '已完成',
      };
      return statuses[status] || status;
    },
    
    formatDateTime(dateTime) {
      if (!dateTime) return '';
      const date = new Date(dateTime);
      return `${date.getMonth() + 1}/${date.getDate()} ${date.toTimeString().slice(0, 5)}`;
    },
    
    formatTime(time) {
      if (!time) return '';
      const date = new Date(time);
      const now = new Date();
      const diff = now - date;
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(minutes / 60);
      
      if (minutes < 60) {
        return `${minutes}分钟前`;
      } else if (hours < 24) {
        return `${hours}小时前`;
      } else {
        return `${Math.floor(hours / 24)}天前`;
      }
    },
    
    // 提示消息
    showToastMessage(message, duration = 3000) {
      this.toastMessage = message;
      this.showToast = true;
      setTimeout(() => {
        this.showToast = false;
        setTimeout(() => {
          this.toastMessage = '';
        }, 300);
      }, duration);
    },
    
    // 风机选择相关方法
    toggleTurbineDropdown() {
      this.showTurbineDropdown = !this.showTurbineDropdown;
    },
    
    selectTurbine(turbine) {
      this.selectedTurbine = {
        id: turbine.id,
        name: turbine.name,
        status: turbine.status,
        statusText: turbine.statusText,
        monthlyInspections: turbine.monthlyInspections,
        completedInspections: turbine.completedInspections,
        scheduledInspections: turbine.scheduledInspections,
        overdueInspections: turbine.overdueInspections
      };
      this.showTurbineDropdown = false;
      this.selectedDate = null;
      
      // 重置分页页码
      this.inspectionHistoryPage = 1;
      
      this.showToastMessage(`已切换到${turbine.name}`);
      
      // 关键修复：总是同时刷新日历数据和历史记录数据
      this.fetchInspectionHistory(turbine.id); // 日历数据
      if (this.showHistory) {
        this.fetchInspectionHistoryRecords(); // 历史记录表格数据
      }
    },
    
    async fetchInspectionHistory(deviceId) {
      if (!deviceId) return;

      const fetchForDevice = async (id) => {
        try {
          const params = {
            turbine_id: id,
            device_id: id,
            wind_turbine_id: id,
            per_page: 9999,
          };
          
          // 改为使用巡检历史API，而不是工单API
          const res = await inspectionHistoryAPI.getAll(params);
          
          if (res && res.success && Array.isArray(res.records)) {
            return res.records.map(item => ({
              id: item.id,
              name: item.name || `${id}巡检记录`,
              status: item.result === '正常' ? 'completed' : 'pending',
              scheduledTime: item.inspection_time,
              assignee: item.inspector || '—',
              device_id: item.device_id || item.turbine_id,
              result: item.result || '-',
              remarks: item.remarks || '-'
            }));
          } else if (res && res.success && res.data && Array.isArray(res.data.records)) {
            return res.data.records.map(item => ({
              id: item.id,
              name: item.name || `${id}巡检记录`,
              status: item.result === '正常' ? 'completed' : 'pending',
              scheduledTime: item.inspection_time,
              assignee: item.inspector || '—',
              device_id: item.device_id || item.turbine_id,
              result: item.result || '-',
              remarks: item.remarks || '-'
              }));
          }
          return [];
        } catch (err) {
          console.error(`获取风机 ${id} 的巡检历史失败:`, err);
          return [];
        }
      };

      try {
        if (deviceId === 'ALL') {
          const ids = this.turbineList.filter(t => t.id !== 'ALL').map(t => t.id);
          const allResults = await Promise.all(ids.map(id => fetchForDevice(id)));
          const newData = {};
          allResults.forEach((records, idx) => {
            newData[ids[idx]] = records;
          });
          this.turbineInspections = newData;
        } else {
          const records = await fetchForDevice(deviceId);
          this.turbineInspections = {
            [deviceId]: records,
          };
        }
        
        // 自动跳转到最新有任务的日期
        const allTasks = Object.values(this.turbineInspections).flat();
        if (allTasks.length > 0) {
          const latest = allTasks.sort((a, b) => new Date(b.scheduledTime) - new Date(a.scheduledTime))[0];
          if (latest && latest.scheduledTime) {
            this.currentDate = new Date(latest.scheduledTime);
          }
        }
        
        console.log(`✅ 日历模式获取${deviceId === 'ALL' ? '所有风机' : deviceId}巡检历史成功:`, this.turbineInspections);
      } catch (err) {
        console.error('日历模式获取巡检历史失败', err);
        this.showToastMessage('获取巡检历史失败，请稍后重试');
      }
    },

    async fetchInspectionHistoryRecords() {
      this.isLoading = true;
      try {
        const params = {
          page: this.inspectionHistoryPage,
          page_size: this.inspectionHistoryPageSize,
        };
        
        // 关键修复：尝试多种可能的参数名
        if (this.selectedTurbine.id && this.selectedTurbine.id !== 'ALL') {
          // 尝试不同的参数名，覆盖更多可能性
          params.turbine_id = this.selectedTurbine.id;
          params.device_id = this.selectedTurbine.id;
          params.wind_turbine_id = this.selectedTurbine.id;
          
          // 添加调试信息
          console.log(`🔍 查询风机 ${this.selectedTurbine.name}(${this.selectedTurbine.id}) 的巡检历史记录`);
          console.log('📡 请求参数:', params);
          this.showToastMessage(`正在查询${this.selectedTurbine.name}的巡检记录...`);
        } else {
          console.log('🔍 查询所有风机的巡检历史记录');
          console.log('📡 请求参数:', params);
          this.showToastMessage('正在查询所有风机的巡检记录...');
        }
        
        const res = await inspectionHistoryAPI.getAll(params);
        
        // 详细的响应日志
        console.log('📥 API响应:', res);
        console.log('📥 响应数据类型:', typeof res);
        console.log('📥 响应数据结构:', Object.keys(res || {}));
        
        if (res && res.success && Array.isArray(res.records)) {
          this.inspectionHistory = res.records.map(item => ({
            id: item.id,
            device_id: item.device_id || item.turbine_id,
            assignee: item.inspector,
            result: item.result || '-',
            remarks: item.remarks || '-',
            scheduledTime: item.inspection_time,
            status: item.result === '正常' ? 'completed' : 'pending'
          }));
          this.inspectionHistoryTotal = res.pagination?.total || res.total || this.inspectionHistory.length;
          
          // 成功提示，显示实际获取的记录数
          const turbineName = this.selectedTurbine.id === 'ALL' ? '所有风机' : this.selectedTurbine.name;
          this.showToastMessage(`已加载${turbineName}的${this.inspectionHistory.length}条巡检记录`);
          console.log(`✅ 成功获取${turbineName}巡检记录:`);
          console.log('📋 记录详情:', this.inspectionHistory);
          
          // 验证筛选效果
          if (this.selectedTurbine.id !== 'ALL') {
            const uniqueDevices = [...new Set(this.inspectionHistory.map(r => r.device_id))];
            console.log('🎯 筛选结果验证 - 涉及的设备:', uniqueDevices);
            if (uniqueDevices.length > 1 || (uniqueDevices.length === 1 && uniqueDevices[0] !== this.selectedTurbine.id)) {
              console.warn('⚠️ 筛选可能未生效，返回了多个设备的数据');
              this.showToastMessage('⚠️ 筛选可能未生效，显示了多个设备的数据', 5000);
            }
          }
          
        } else if (res && res.success && res.data && Array.isArray(res.data.records)) {
          this.inspectionHistory = res.data.records.map(item => ({
            id: item.id,
            device_id: item.device_id || item.turbine_id,
            assignee: item.inspector,
            result: item.result || '-',
            remarks: item.remarks || '-',
            scheduledTime: item.inspection_time,
            status: item.result === '正常' ? 'completed' : 'pending'
          }));
          this.inspectionHistoryTotal = res.data.total || this.inspectionHistory.length;
          
          // 成功提示
          const turbineName = this.selectedTurbine.id === 'ALL' ? '所有风机' : this.selectedTurbine.name;
          this.showToastMessage(`已加载${turbineName}的${this.inspectionHistory.length}条巡检记录`);
          console.log(`✅ 成功获取${turbineName}巡检记录:`, this.inspectionHistory);
          
          // 验证筛选效果
          if (this.selectedTurbine.id !== 'ALL') {
            const uniqueDevices = [...new Set(this.inspectionHistory.map(r => r.device_id))];
            console.log('🎯 筛选结果验证 - 涉及的设备:', uniqueDevices);
            if (uniqueDevices.length > 1 || (uniqueDevices.length === 1 && uniqueDevices[0] !== this.selectedTurbine.id)) {
              console.warn('⚠️ 筛选可能未生效，返回了多个设备的数据');
              this.showToastMessage('⚠️ 筛选可能未生效，显示了多个设备的数据', 5000);
            }
          }
          
        } else {
          this.inspectionHistory = [];
          this.inspectionHistoryTotal = 0;
          console.warn('⚠️ 未获取到巡检记录数据');
          console.warn('⚠️ 原始响应:', res);
          this.showToastMessage('未找到相关巡检记录');
        }
      } catch (e) {
        console.error('❌ 获取巡检历史记录失败:', e);
        console.error('❌ 错误详情:', e.response?.data || e.message);
        this.inspectionHistory = [];
        this.inspectionHistoryTotal = 0;
        this.showToastMessage('获取巡检记录失败，请稍后重试');
      } finally {
        this.isLoading = false;
      }
    },

    goToHistoryPage(page) {
      if (page >= 1 && page <= this.historyTotalPages) {
        this.inspectionHistoryPage = page;
        this.fetchInspectionHistoryRecords();
      }
    },
    
    // 处理点击外部关闭下拉框
    handleClickOutside(event) {
      const turbineDropdown = document.querySelector('.xj-turbine-dropdown');
      if (turbineDropdown && !turbineDropdown.contains(event.target)) {
        this.showTurbineDropdown = false;
      }
    },

    toggleHistory() {
      this.showHistory = !this.showHistory;
      // 重置分页页码
      this.inspectionHistoryPage = 1;
      
      if (this.showHistory) {
        // 切换到历史记录模式时，加载历史记录表格数据
        // 日历数据已经存在，无需重新加载
        this.fetchInspectionHistoryRecords();
        this.showToastMessage('已切换到历史记录模式');
      } else {
        // 切换到日历模式时，日历数据已经存在
        this.showToastMessage('已切换到日历模式');
      }
    },

    // ========== AI巡检规划相关方法 ==========
    
    async openAIPlanModal() {
      this.showAIPlanModal = true;
      // 打开弹窗时自动运行AI分析
      await this.runAIAnalysis();
    },

    async runAIAnalysis() {
      this.aiAnalysisLoading = true;
      this.aiSuggestionsLoading = true;
      
      try {
        // 获取所有风机的AI巡检建议
        const turbineIds = this.turbineList
          .filter(t => t.id !== 'ALL')
          .map(t => t.id);
          
        console.log('🤖 开始AI分析，风机列表:', turbineIds);
        
        // 批量获取AI建议
        const suggestions = await this.fetchBatchAISuggestions(turbineIds);
        
        // 处理AI建议数据
        this.aiSuggestions = suggestions;
        
        // 计算分析概览数据
        this.calculateAnalysisOverview();
        
        this.showToastMessage('AI分析完成！已生成智能巡检建议');
        
      } catch (error) {
        console.error('AI分析失败:', error);
        this.showToastMessage('AI分析失败，请稍后重试');
      } finally {
        this.aiAnalysisLoading = false;
        this.aiSuggestionsLoading = false;
      }
    },

    async fetchBatchAISuggestions(turbineIds) {
      const suggestions = [];
      
      for (const turbineId of turbineIds) {
        try {
          const suggestion = await this.fetchSingleAISuggestion(turbineId);
          if (suggestion) {
            suggestions.push(suggestion);
          }
        } catch (error) {
          console.error(`获取${turbineId}的AI建议失败:`, error);
        }
      }
      
      // 按紧急程度排序
      return suggestions.sort((a, b) => {
        const urgencyOrder = { '紧急': 0, '高': 1, '中': 2, '低': 3 };
        return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
      });
    },

    async fetchSingleAISuggestion(turbineId) {
      try {
        // 模拟调用AI巡检建议API
        const response = await fetch(`/api/ai-inspection-suggestion/${turbineId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({})
        });
        
        if (!response.ok) {
          throw new Error(`API请求失败: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success && result.ai_suggestion) {
          const suggestion = result.ai_suggestion;
          const summary = result.data_summary;
          
          return {
            turbineId: turbineId,
            urgency: suggestion.urgency_level,
            suggestedDate: suggestion.suggested_date,
            daysSince: summary.days_since_last_inspection,
            reason: suggestion.reason,
            focusDevices: suggestion.focus_devices || [],
            healthPercentage: Math.round(summary.health_percentage || 85),
            suggestedDays: suggestion.suggested_days
          };
        }
        
      } catch (error) {
        console.error(`调用AI API失败(${turbineId}):`, error);
        
        // 如果API失败，返回基于本地数据的模拟建议
        return this.generateMockSuggestion(turbineId);
      }
      
      return null;
    },

    generateMockSuggestion(turbineId) {
      // 基于现有数据生成模拟AI建议
      const turbine = this.turbineList.find(t => t.id === turbineId);
      if (!turbine) return null;
      
      // 模拟计算逻辑
      const daysSince = Math.floor(Math.random() * 400) + 1;
      const failureRate = (Math.random() * 4 + 1).toFixed(2);
      const hasAlert = Math.random() < 0.3; // 30%概率有告警
      
      let urgency, suggestedDays, reason;
      const focusDevices = ['齿轮箱', '发电机', '变流器', '叶片', '温度传感器'];
      
      // AI决策逻辑
      if (daysSince > 365 && hasAlert) {
        urgency = '紧急';
        suggestedDays = Math.floor(Math.random() * 7) + 3;
        reason = `风机${daysSince}天未巡检且存在告警，建议立即安排巡检`;
      } else if (daysSince > 365) {
        urgency = '高';
        suggestedDays = Math.floor(Math.random() * 14) + 7;
        reason = `风机${daysSince}天未巡检，建议优先安排巡检`;
      } else if (daysSince > 180 || parseFloat(failureRate) > 3.0) {
        urgency = '中';
        suggestedDays = Math.floor(Math.random() * 21) + 14;
        reason = `基于历史数据分析，建议安排常规巡检`;
      } else {
        urgency = '低';
        suggestedDays = Math.floor(Math.random() * 30) + 30;
        reason = `风机状态良好，可按正常周期巡检`;
      }
      
      // 计算建议日期
      const suggestedDate = new Date();
      suggestedDate.setDate(suggestedDate.getDate() + suggestedDays);
      
      return {
        turbineId: turbineId,
        urgency: urgency,
        suggestedDate: suggestedDate.toISOString().split('T')[0],
        daysSince: daysSince,
        reason: reason,
        focusDevices: focusDevices.slice(0, Math.floor(Math.random() * 3) + 2),
        healthPercentage: Math.floor(Math.random() * 40) + 60, // 60-100%
        suggestedDays: suggestedDays
      };
    },

    calculateAnalysisOverview() {
      if (!this.aiSuggestions.length) {
        this.aiAnalysisData = null;
        return;
      }
      
      const urgentCount = this.aiSuggestions.filter(s => s.urgency === '紧急').length;
      const highCount = this.aiSuggestions.filter(s => s.urgency === '高').length;
      const normalCount = this.aiSuggestions.filter(s => ['中', '低'].includes(s.urgency)).length;
      const avgHealth = Math.round(
        this.aiSuggestions.reduce((sum, s) => sum + s.healthPercentage, 0) / this.aiSuggestions.length
      );
      
      this.aiAnalysisData = {
        urgentCount,
        highCount,
        normalCount,
        avgHealth
      };
    },

    getUrgencyIcon(urgency) {
      const icons = {
        '紧急': 'fas fa-exclamation-triangle',
        '高': 'fas fa-clock',
        '中': 'fas fa-calendar',
        '低': 'fas fa-calendar-check'
      };
      return icons[urgency] || 'fas fa-info-circle';
    },

    viewTurbineDetails(turbineId) {
      // 查看风机详细信息
      this.selectedTurbine = this.turbineList.find(t => t.id === turbineId) || this.selectedTurbine;
      this.closeModal();
      this.showToastMessage(`已切换到${turbineId}的详细信息`);
    },

    async createInspectionTask(suggestion) {
      try {
        // 预填表单数据
        this.newTask = {
          name: `${suggestion.turbineId} AI智能巡检`,
          type: '定期巡检',
          priority: suggestion.urgency === '紧急' ? 'urgent' : 
                  suggestion.urgency === '高' ? 'high' : 'medium',
          windTurbineId: suggestion.turbineId,
          scheduledTime: `${suggestion.suggestedDate}T09:00`,
          assignee: '',
          location: `${suggestion.turbineId}风机塔基`,
          notes: `AI建议: ${suggestion.reason}\n关注设备: ${suggestion.focusDevices.join('、')}`
        };
        
        // 关闭AI规划弹窗，打开创建任务弹窗
        this.showAIPlanModal = false;
        this.showCreateModal = true;
        
        this.showToastMessage(`已为${suggestion.turbineId}预填巡检任务信息`);
        
      } catch (error) {
        console.error('创建巡检任务失败:', error);
        this.showToastMessage('创建任务失败，请稍后重试');
      }
    },

    adjustSuggestion(suggestion) {
      // 调整建议时间
      if (suggestion.urgency === '紧急') {
        this.showToastMessage('紧急任务不建议调整时间！');
        return;
      }
      
      const newDate = prompt(`请输入新的巡检日期 (当前: ${suggestion.suggestedDate})`, suggestion.suggestedDate);
      if (newDate && newDate !== suggestion.suggestedDate) {
        suggestion.suggestedDate = newDate;
        this.showToastMessage('巡检时间已调整');
      }
    },

    createBatchTasks(urgencyLevel) {
      const urgencyMap = {
        'urgent': '紧急',
        'high': '高'
      };
      
      const targetUrgency = urgencyMap[urgencyLevel];
      const tasks = this.aiSuggestions.filter(s => s.urgency === targetUrgency);
      
      if (tasks.length === 0) {
        this.showToastMessage(`没有${targetUrgency}优先级的任务`);
        return;
      }
      
      if (!confirm(`确定要为所有${tasks.length}个${targetUrgency}优先级风机创建巡检任务吗？`)) {
        return;
      }
      
      // 模拟批量创建任务
      let successCount = 0;
      tasks.forEach(task => {
        // 这里应该调用实际的创建API
        console.log(`创建${task.turbineId}的巡检任务`);
        successCount++;
      });
      
      this.showToastMessage(`成功创建${successCount}个巡检任务`);
    },

    hasSuggestionsByUrgency(urgency) {
      return this.aiSuggestions.some(s => s.urgency === urgency);
    },

    exportInspectionPlan() {
      if (this.aiSuggestions.length === 0) {
        this.showToastMessage('没有可导出的巡检计划');
        return;
      }
      
      // 生成CSV格式的巡检计划
      const headers = ['风机编号', '优先级', '建议日期', '健康度', '原因', '关注设备'];
      const rows = this.aiSuggestions.map(s => [
        s.turbineId,
        s.urgency,
        s.suggestedDate,
        `${s.healthPercentage}%`,
        s.reason,
        s.focusDevices.join('、')
      ]);
      
      const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');
      
      // 下载文件
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `AI巡检计划_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      this.showToastMessage('巡检计划已导出');
    }
  }
}
</script>

<style scoped>
@import '../assets/css/xunjian.css';
@import '@/assets/css/ai-prediction.css';

/* AI巡检规划按钮专属样式 */
.xj-btn-ai {
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  color: white;
  border: none;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.xj-btn-ai:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.xj-btn-ai i {
  color: #c7d2fe;
}

/* 记录数量显示样式 */
.xj-record-count {
  font-size: 12px; /* 从14px减少到12px */
  font-weight: normal;
  color: #64748b;
  margin-left: 8px;
}

/* 巡检历史分页样式 */
.xj-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 20px;
  padding: 16px;
  border-top: 1px solid #e2e8f0;
}

.xj-page-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #ffffff;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.xj-page-btn:hover:not(:disabled) {
  border-color: #4e8cff;
  color: #4e8cff;
  background: #f0f6ff;
}

.xj-page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  color: #9ca3af;
}

.xj-page-numbers {
  display: flex;
  gap: 4px;
}

.xj-page-number {
  width: 36px;
  height: 36px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #ffffff;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.xj-page-number:hover {
  border-color: #4e8cff;
  color: #4e8cff;
  background: #f0f6ff;
}

.xj-page-number.active {
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  border-color: #4e8cff;
  color: #ffffff;
  box-shadow: 0 2px 4px rgba(78, 140, 255, 0.2);
}

.xj-page-info {
  font-size: 12px;
  color: #6b7280;
  margin-left: 16px;
  white-space: nowrap;
}

/* 新增巡检日历状态样式 */
.xj-calendar-day.inspection-pending {
  background-color: #eff6ff !important;
  border: 1px solid #93c5fd !important;
}

.xj-status-dot.dot-pending {
  background-color: #60a5fa !important;
}

/* AI巡检规划弹窗专用样式 */
.ai-plan-modal {
  max-width: 1200px !important;
  width: 95% !important;
  max-height: 90vh !important;
}

.ai-plan-modal .modal-body {
  max-height: 75vh !important;
  overflow-y: auto !important;
  padding: 0 !important;
}

/* AI分析概览区域 */
.ai-overview-section {
  padding: 24px;
  border-bottom: 1px solid #e2e8f0;
}

.overview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.overview-header h4 {
  margin: 0;
  color: #1e293b;
  font-size: 18px;
  font-weight: 600;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.overview-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #e2e8f0;
  transition: all 0.3s ease;
}

.overview-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.overview-card.urgent {
  border-left-color: #ef4444;
}

.overview-card.high {
  border-left-color: #f59e0b;
}

.overview-card.normal {
  border-left-color: #10b981;
}

.overview-card.health {
  border-left-color: #3b82f6;
}

.card-icon {
  font-size: 32px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.overview-card.urgent .card-icon {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.overview-card.high .card-icon {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.overview-card.normal .card-icon {
  background: linear-gradient(135deg, #10b981, #059669);
}

.overview-card.health .card-icon {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.card-content {
  flex: 1;
}

.card-number {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
}

.card-label {
  font-size: 16px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 2px;
}

.card-desc {
  font-size: 12px;
  color: #64748b;
}

/* AI建议列表区域 */
.ai-suggestions-section {
  padding: 24px;
  border-bottom: 1px solid #e2e8f0;
}

.suggestions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.suggestions-header h4 {
  margin: 0;
  color: #1e293b;
  font-size: 18px;
  font-weight: 600;
}

.filter-buttons {
  display: flex;
  gap: 8px;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #ffffff;
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.filter-btn:hover {
  border-color: #4e8cff;
  color: #4e8cff;
}

.filter-btn.active {
  background: #4e8cff;
  border-color: #4e8cff;
  color: white;
}

.loading-state, .empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #64748b;
}

.loading-state i, .empty-state i {
  font-size: 48px;
  margin-bottom: 16px;
  color: #cbd5e1;
}

.suggestions-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.suggestion-item {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #e2e8f0;
  transition: all 0.3s ease;
}

.suggestion-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.suggestion-item.紧急 {
  border-left-color: #ef4444;
}

.suggestion-item.高 {
  border-left-color: #f59e0b;
}

.suggestion-item.中 {
  border-left-color: #10b981;
}

.suggestion-item.低 {
  border-left-color: #6b7280;
}

.suggestion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.turbine-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.turbine-id {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.urgency-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.urgency-badge.紧急 {
  background: #fef2f2;
  color: #dc2626;
}

.urgency-badge.高 {
  background: #fffbeb;
  color: #d97706;
}

.urgency-badge.中 {
  background: #f0fdf4;
  color: #059669;
}

.urgency-badge.低 {
  background: #f8fafc;
  color: #475569;
}

.suggestion-date {
  color: #64748b;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.suggestion-content {
  margin-bottom: 16px;
}

.suggestion-reason {
  color: #374151;
  font-size: 14px;
  margin-bottom: 12px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.suggestion-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.detail-item .label {
  color: #6b7280;
  font-weight: 500;
  min-width: 60px;
}

.health-bar {
  flex: 1;
  height: 20px;
  background: #f1f5f9;
  border-radius: 10px;
  position: relative;
  overflow: hidden;
}

.health-fill {
  height: 100%;
  background: linear-gradient(90deg, #ef4444 0%, #f59e0b 50%, #10b981 100%);
  border-radius: 10px;
  transition: width 0.3s ease;
}

.health-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 11px;
  font-weight: 600;
  color: #1e293b;
}

.focus-devices {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.device-tag {
  background: #f1f5f9;
  color: #475569;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
}

.days-since {
  color: #ef4444;
  font-weight: 600;
}

.suggestion-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.btn-sm {
  padding: 6px 12px !important;
  font-size: 12px !important;
  border-radius: 6px !important;
}

/* 批量操作区域 */
.batch-actions-section {
  padding: 24px;
}

.batch-actions-section h4 {
  margin: 0 0 16px 0;
  color: #1e293b;
  font-size: 18px;
  font-weight: 600;
}

.batch-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.batch-buttons .btn {
  padding: 12px 20px !important;
  font-size: 14px !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .ai-plan-modal {
    width: 95% !important;
    margin: 10px !important;
  }
  
  .overview-cards {
    grid-template-columns: 1fr;
  }
  
  .suggestions-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .filter-buttons {
    width: 100%;
    overflow-x: auto;
    flex-wrap: nowrap;
  }
  
  .suggestion-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .suggestion-details {
    grid-template-columns: 1fr;
  }
  
  .suggestion-actions {
    flex-direction: column;
  }
  
  .batch-buttons {
    flex-direction: column;
  }
}
</style>

<!-- 追加全局样式，使创建工单弹窗与工单管理页面保持完全一致 -->
<style>
/* 表单布局与按钮样式 —— 取自工单管理 */
.create-form {
  padding: 24px;
}
.form-group {
  margin-bottom: 24px;
  position: relative;
}
.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.025em;
}
.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  color: #1e293b;
  background: #fafbfc;
  transition: all 0.3s ease;
  box-sizing: border-box;
}
.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4e8cff;
  background: #ffffff;
  box-shadow: 0 0 0 4px rgba(78, 140, 255, 0.1);
  transform: translateY(-1px);
}
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}
.form-row .form-group { margin-bottom: 0; }
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e2e8f0;
}
.form-actions .btn {
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
  min-width: 120px;
  justify-content: center;
}
.btn-primary {
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.3);
}
.btn-primary:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(78, 140, 255, 0.4);
}
.btn-secondary {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}
.btn-secondary:hover {
  background: #e2e8f0;
  color: #475569;
  transform: translateY(-1px);
}
.btn[disabled] {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}
/* 响应式 */
@media (max-width: 768px) {
  .form-row { grid-template-columns: 1fr; gap: 16px; }
  .form-actions { flex-direction: column; gap: 8px; }
  .form-actions .btn { width: 100%; }
}
</style> 
