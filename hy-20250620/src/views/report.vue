<script setup>
import { ref, onMounted, computed, watch } from 'vue';
const createReportModal = ref(false);
const reportDetailModal = ref(false);
// 引入报表文档页面样式
import '@/assets/css/report-management.css';

// 导入员工管理API和文档管理API
import { employeeAPI, documentAPI, bbReportAPI } from '@/api/windFarm.js';

// 文档上传配置
const uploadConfig = ref({
  max_file_size: 52428800, // 50MB
  max_file_size_mb: 50,
  allowed_extensions: [
    'txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 
    'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 
    'zip', 'rar', '7z', 'md'
  ],
  server_info: {
    hostname: '117.72.82.85',
    remote_path: '/var/www/hy/wd'
  }
});

// 文档分类选项
const documentCategories = ref([
  { value: 'general', label: '通用文档' },
  { value: 'reports', label: '报告文档' },
  { value: 'manuals', label: '操作手册' },
  { value: 'contracts', label: '合同文档' },
  { value: 'images', label: '图像文件' },
  { value: 'technical', label: '技术文档' },
  { value: 'safety', label: '安全规程' },
  { value: 'specification', label: '技术规格' },
  { value: 'training', label: '培训材料' },
  { value: 'quality', label: '质量管理' }
]);
const bbReportForm = ref({
  id: null,
  title: '',
  file: null,
  file_type: '',
  description: '',
  uploader_name: ''
});
// 响应式数据
const title = ref('报表文档系统');
const searchInput = ref('');
const categoryFilter = ref(''); // 默认显示全部分类
const statusFilter = ref('');
const dateFilter = ref('');
const currentPage = ref(1);
const itemsPerPage = ref(12);

// 标签页状态
const activeTab = ref('reports'); // 'reports' 或 'documents'

// -- BB报表系统状态 --
const bbReports = ref([]); // 每项只包含 id, title, url, file_type, description, created_at
const bbPagination = ref({ page: 1, per_page: 10, total: 0, pages: 1 });
const bbLoading = ref(false);
const bbActiveSubTab = ref('active'); // 'active' 或 'deleted'
const bbFilters = ref({ search: '', file_type: '', status: '', uploader_name: ''});

// -- 编辑/创建模态框状态 --
const showBBEditModal = ref(false);
const editingBBReport = ref(null);

// 表单数据 - 优化文档上传表单
const reportForm = ref({
  name: '',
  type: '',
  category: 'general', // 新增分类字段
  startDate: '',
  endDate: '',
  description: '',
  uploaderId: '',
  includes: {
    charts: true,
    data: true,
    summary: false,
    recommendations: false
  }
});

// 统计数据
const stats = ref([
  { icon: 'fas fa-file-alt', value: 156, label: '总报表数' },
  { icon: 'fas fa-calendar-day', value: 5, label: '今日生成' },
  { icon: 'fas fa-download', value: 8, label: '本月下载' },
  { icon: 'fas fa-clock', value: 3, label: '待处理' }
]);

// 文档统计数据
const documentStats = ref([
  { icon: 'fas fa-file-text', value: 0, label: '总文档数' },
  { icon: 'fas fa-calendar-day', value: 0, label: '今日上传' },
  { icon: 'fas fa-download', value: 0, label: '总下载量' },
  { icon: 'fas fa-folder', value: 0, label: '文档分类' }
]);

// 人员数据
const allEmployees = ref([]);
const loadingEmployees = ref(false);

// 加载状态
const loading = ref({
  documents: false,
  upload: false,
  delete: false,
  config: false
});

// 通知系统
const notifications = ref([]);
const notificationId = ref(0);

// 显示通知
const showNotification = (message, type = 'info', duration = 3000) => {
  const id = ++notificationId.value;
  const notification = {
    id,
    message,
    type,
    visible: true
  };
  
  notifications.value.push(notification);
  
  // 自动移除通知
  setTimeout(() => {
    removeNotification(id);
  }, duration);
};

// 移除通知
const removeNotification = (id) => {
  const index = notifications.value.findIndex(n => n.id === id);
  if (index > -1) {
    notifications.value.splice(index, 1);
  }
};

// 报表数据 (原模拟数据) - 将被BB报表API数据替代
const reports = ref([]); 

// 文档数据 - 从API获取
const documents = ref([]);
const totalDocuments = ref(0);

// 获取上传配置
const fetchUploadConfig = async () => {
  loading.value.config = true;
  try {
    const response = await documentAPI.getUploadConfig();
    
    if (response.success) {
      uploadConfig.value = response.upload_config;
      } else {
      }
  } catch (error) {
    console.error('❌ 获取上传配置失败:', error);
  } finally {
    loading.value.config = false;
  }
};

// 获取文档分类
const fetchDocumentCategories = async () => {
  try {
    const response = await documentAPI.getCategories();
    
    if (response.success) {
      // 更新分类选项
      documentCategories.value = response.categories.map(cat => ({
        value: cat,
        label: getCategoryLabel(cat)
      }));
      }
  } catch (error) {
    console.error('❌ 获取文档分类失败:', error);
  }
};

// 获取分类标签
const getCategoryLabel = (category) => {
  const categoryMap = {
    'general': '通用文档',
    'reports': '报告文档',
    'manuals': '操作手册',
    'contracts': '合同文档',
    'images': '图像文件',
    'technical': '技术文档',
    'safety': '安全规程',
    'specification': '技术规格',
    'training': '培训材料',
    'quality': '质量管理'
  };
  return categoryMap[category] || category;
};

// 获取文档列表 - 使用新的API格式
const fetchDocuments = async () => {
  loading.value.documents = true;
  try {
    const params = {
      page: currentPage.value,
      per_page: itemsPerPage.value
    };
    
    // 添加筛选条件
    if (categoryFilter.value) params.category = categoryFilter.value;
    if (statusFilter.value) params.status = statusFilter.value;
    if (searchInput.value) params.search = searchInput.value;
    
    const response = await documentAPI.getList(params);
    
    if (response.success) {
      // 转换API数据格式为前端格式
      documents.value = (response.documents || []).map((doc, index) => {
        // 统一获取文件名，兼容 remote_path/file_url/url
        const rawFileName = doc.filename || doc.file_name || extractFileName(doc.remote_path || doc.file_url || doc.url || '');
        // 去掉日期和 uuid 前缀，例如 20240620_550e8400-e29b-41d4-a716-446655440000_
        const cleanedFileName = rawFileName.replace(/^[0-9]{8}_[a-f0-9-]+[_\.]/i, '');
        return {
          id: doc.id || index + 1,
          // 如果后端没有提供 title/name，则使用解析后的文件名
          name: doc.title || doc.name || cleanedFileName || '未知文档',
          fileName: rawFileName || cleanedFileName,
          type: doc.doc_type || doc.type || doc.category || 'general',
          category: doc.category || doc.doc_type || doc.type || 'general',
          status: doc.status || 'published',
          createTime: doc.upload_time ? new Date(doc.upload_time).toLocaleString('zh-CN') : new Date().toLocaleString('zh-CN'),
          description: doc.description || '从服务器获取的文档',
          size: doc.file_size ? formatFileSize(doc.file_size) : '未知大小',
          downloads: doc.downloads || doc.download_count || 0,
          uploader: doc.uploaded_by || '系统管理员',
          uploaderId: doc.uploaded_by || 'system',
          fileUrl: (() => {
            if (doc.file_url) return doc.file_url;
            if (doc.url) return doc.url;
            // 若后端只给 remote_path，则拼接成可访问 URL
            if (doc.remote_path) {
              // 提取 /wd/ 之后的相对路径
              const idx = doc.remote_path.indexOf('/wd/');
              if (idx !== -1) {
                const relative = doc.remote_path.substring(idx);
                return `http://117.72.82.85:8000${relative}`;
              }
            }
            return '';
          })(),
          remotePath: doc.remote_path || ''
        };
      });
      
      totalDocuments.value = response.pagination?.total || response.documents?.length || 0;
      showNotification(`成功加载 ${documents.value.length} 个文档`, 'success');
      
      // 更新统计数据
      documentStats.value[0].value = totalDocuments.value; // 总文档数
      
      // 今日上传数
      const todayStr = new Date().toISOString().split('T')[0];
      const todayUploads = documents.value.filter(d => {
        // createTime 是本地化字符串，upload_time 可能更可靠
        const raw = (d.rawUploadTime || d.upload_time || '').toString();
        return raw.startsWith(todayStr);
      }).length;
      documentStats.value[1].value = todayUploads;
      
      // 累计下载量
      const totalDownloadsCalc = documents.value.reduce((sum, d) => sum + (d.downloads || 0), 0);
      documentStats.value[2].value = totalDownloadsCalc;
      
      documentStats.value[3].value = documentCategories.value.length; // 分类数量
      
    } else {
      throw new Error(response.message || '获取文档列表失败');
    }
  } catch (error) {
    console.error('❌ 获取文档列表失败:', error);
    showNotification('获取文档列表失败: ' + error.message, 'error');
    
    // 使用模拟数据作为后备
    documents.value = getDefaultDocuments();
  } finally {
    loading.value.documents = false;
  }
};

// 文件类型验证
const validateFileType = (file) => {
  const fileName = file.name.toLowerCase();
  const extension = fileName.split('.').pop();
  
  return uploadConfig.value.allowed_extensions.includes(extension);
};

// 文件大小验证
const validateFileSize = (file) => {
  return file.size <= uploadConfig.value.max_file_size;
};

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

// 新增: 从路径或URL中提取文件名并进行URL解码
const extractFileName = (pathOrUrl) => {
  if (!pathOrUrl) return '';
  try {
    const decoded = decodeURIComponent(pathOrUrl);
    const segments = decoded.split('/').filter(Boolean);
    return segments.pop() || '';
  } catch (err) {
    // 若 decodeURIComponent 失败，则直接拆分
    const segments = pathOrUrl.split('/').filter(Boolean);
    return segments.pop() || '';
  }
};

// 获取默认文档数据（后备数据）
const getDefaultDocuments = () => {
  return [
    {
      id: 1,
      name: '风机维护操作手册',
      fileName: '风机维护操作手册.pdf',
      type: 'manuals',
      category: 'manuals',
      status: 'published',
      createTime: '2024-01-15 14:30',
      description: '详细的风机维护操作指南和安全规程',
      size: '15.2 MB',
      downloads: 145,
      uploader: '张工程师',
      uploaderId: 1,
      fileUrl: '',
      remotePath: '/var/www/hy/wd/manuals/sample.pdf'
    }
  ];
};

// 计算属性
const currentStats = computed(() => {
  return activeTab.value === 'reports' ? stats.value : documentStats.value;
});

const currentData = computed(() => {
  if (activeTab.value === 'reports') {
    return bbReports.value; // **MODIFIED**: Use bbReports data
  }
  return documents.value;
});

const filteredReports = computed(() => {
  // **MODIFIED**: This computed now handles both BB Reports and Documents
  if (activeTab.value === 'reports') {
    // BB报表的筛选逻辑已在后端实现，前端仅作展示
    return bbReports.value;
  }
  
  // 文档模块的本地筛选逻辑保持不变
  return documents.value.filter(item => {
    const matchesSearch = !searchInput.value || 
      item.name.toLowerCase().includes(searchInput.value.toLowerCase()) ||
      item.description.toLowerCase().includes(searchInput.value.toLowerCase());
    
    const matchesCategory = !categoryFilter.value || 
      (activeTab.value === 'documents' && item.category === categoryFilter.value);
    const matchesStatus = !statusFilter.value || item.status === statusFilter.value;
    const matchesDate = !dateFilter.value || item.createTime.includes(dateFilter.value);
    
    return matchesSearch && matchesCategory && matchesStatus && matchesDate;
  });
});

const paginatedReports = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredReports.value.slice(start, end);
});

const totalPages = computed(() => {
  if (activeTab.value === 'reports') {
    return bbPagination.value.pages || 1; // **MODIFIED**: Use bbPagination
  }
  return Math.ceil(filteredReports.value.length / itemsPerPage.value);
});

// 方法
const fetchEmployees = async () => {
  loadingEmployees.value = true;
  try {
    const response = await employeeAPI.getAll();
    
    if (response.success) {
      allEmployees.value = response.data.map(employee => ({
        ...employee,
        displayName: `${employee.name} - ${employee.position}`
      }));
      } else {
      throw new Error('获取员工数据失败');
    }
  } catch (error) {
    console.error('❌ 获取员工数据失败:', error);
    // 使用默认数据作为后备
    allEmployees.value = [
      { id: 1, name: '张工程师', position: '高级工程师', displayName: '张工程师 - 高级工程师' },
      { id: 2, name: '李技术员', position: '技术员', displayName: '李技术员 - 技术员' },
      { id: 3, name: '王主管', position: '部门主管', displayName: '王主管 - 部门主管' },
      { id: 4, name: '陈工程师', position: '工程师', displayName: '陈工程师 - 工程师' },
      { id: 5, name: '刘培训师', position: '培训师', displayName: '刘培训师 - 培训师' },
      { id: 6, name: '赵质检员', position: '质检员', displayName: '赵质检员 - 质检员' }
    ];
  } finally {
    loadingEmployees.value = false;
  }
};

const switchTab = (tab) => {
  activeTab.value = tab;
  currentPage.value = 1; // 重置页码
  // 清空筛选条件
  searchInput.value = '';
  categoryFilter.value = '';
  statusFilter.value = '';
  dateFilter.value = '';
  
  // **MODIFIED**: Fetch data based on the new active tab
  if (tab === 'documents') {
    fetchDocuments().catch(error => {
      console.error('获取文档失败:', error);
    });
  } else if (tab === 'reports') {
    bbActiveSubTab.value = 'active'; // 默认显示活动报表
    bbPagination.value.page = 1; // 重置BB报表页码
    fetchBBReports().catch(error => {
      console.error('获取报表失败:', error);
    });
  }
};

const openCreateModal = () => {
  // **MODIFIED**: Reset the correct form based on tab
  if (activeTab.value === 'reports') {
    bbReportForm.value = {
      id: null,
      title: '',
      file: null,
      file_type: '',
      description: '',
      uploader_name: ''
    };
    const fileInput = document.getElementById('bbReportFile');
    if(fileInput) fileInput.value = '';
  } else {
    resetForm(); // Keep old reset logic for documents tab
  }
  createReportModal.value = true;
};

const closeCreateModal = () => {
  createReportModal.value = false;
  resetForm();
};

const openDetailModal = (item) => {
  reportDetailModal.value = true;
  // 这里可以设置选中的报表或文档详情
};

const closeDetailModal = () => {
  reportDetailModal.value = false;
};

const resetForm = () => {
  reportForm.value = {
    name: '',
    type: '',
    category: 'general',
    startDate: '',
    endDate: '',
    description: '',
    uploaderId: '',
    includes: {
      charts: true,
      data: true,
      summary: false,
      recommendations: false
    }
  };
};

// 优化的文档上传功能
const createReport = async () => {
  // **MODIFIED**: Route to the correct handler
  if (activeTab.value === 'reports') {
    await handleBBReportUpload();
  } else {
    // 文档上传 - 完全对齐后端API
    if (!reportForm.value.name || !reportForm.value.category) {
      showNotification('请填写文档名称和选择分类', 'error');
      return;
    }
    
    // 获取文件
    const fileInput = document.getElementById('documentFile');
    const file = fileInput && fileInput.files[0];
    
    if (!file) {
      showNotification('请选择要上传的文件', 'error');
      return;
    }
    
    // 验证文件类型
    if (!validateFileType(file)) {
      showNotification(`不支持的文件类型。支持的格式：${uploadConfig.value.allowed_extensions.join(', ')}`, 'error');
      return;
    }
    
    // 验证文件大小
    if (!validateFileSize(file)) {
      showNotification(`文件大小不能超过 ${uploadConfig.value.max_file_size_mb}MB`, 'error');
      return;
    }
    
    loading.value.upload = true;
    
    try {
      console.log('📤 开始上传文档...', {
        fileName: file.name,
        fileSize: formatFileSize(file.size),
        fileType: file.type,
        category: reportForm.value.category
      });
      
      // 创建FormData - 对齐后端API格式
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', reportForm.value.category);
      formData.append('description', reportForm.value.description || reportForm.value.name);
      // 新增：上传人信息
      let uploaderName = 'system';
      if (reportForm.value.uploaderId) {
        formData.append('uploader_id', reportForm.value.uploaderId);
        // 根据员工列表找到姓名
        const emp = allEmployees.value.find(e => String(e.id) === String(reportForm.value.uploaderId));
        if (emp && emp.name) {
          uploaderName = emp.name;
        }
      }
      formData.append('uploaded_by', uploaderName);
      
      // 调用上传API
      const response = await documentAPI.upload(formData);
      
      if (response.success) {
        showNotification('文档上传成功！', 'success');
        
        // 显示上传结果详情
        const fileInfo = response.file_info;
        if (fileInfo) {
          showNotification(`文件已保存到: ${fileInfo.remote_path || '服务器'}`, 'info', 5000);
          showNotification(`访问地址: ${fileInfo.file_url || '待确认'}`, 'info', 8000);
        }
        
        // 关闭模态框
        closeCreateModal();
        
        // 重新获取文档列表
        await fetchDocuments();
        
      } else {
        throw new Error(response.message || '上传失败');
      }
    } catch (error) {
      console.error('❌ 文档上传失败:', error);
      showNotification('文档上传失败: ' + error.message, 'error');
      
      // 详细错误信息
      if (error.message.includes('HTTP')) {
        showNotification('请检查后端服务是否正常运行', 'warning', 5000);
      } else if (error.message.includes('network')) {
        showNotification('网络连接失败，请检查网络设置', 'warning', 5000);
      }
    } finally {
      loading.value.upload = false;
    }
  }
};

const downloadReport = async (item) => {
  try {
    if (activeTab.value === 'reports') {
      // BB报表下载 - 使用url字段
      if (!item.url) {
        showNotification('文件URL不存在，无法下载', 'error');
        return;
      }
      
      console.log('📥 开始下载BB报表...', {
        id: item.id,
        title: item.title,
        url: item.url
      });
      
      // 尝试直接下载
      try {
        const link = document.createElement('a');
        link.href = item.url;
        link.download = item.title || `report_${item.id}`;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification('开始下载报表', 'success');
        console.log('✅ 下载链接已创建');
      } catch (downloadError) {
        console.error('❌ 直接下载失败，尝试新窗口打开:', downloadError);
        
        // 后备方案：新窗口打开
        window.open(item.url, '_blank');
        showNotification('报表已在新窗口打开', 'info');
      }
    } else if (activeTab.value === 'documents') {
      // 检查文件URL是否存在
      if (!item.fileUrl || item.fileUrl === '#') {
        showNotification('文件URL不存在，无法下载', 'error');
        return;
      }
      
      // 创建下载链接
      const downloadUrl = item.fileUrl;
      // 尝试下载
      try {
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = item.fileName || item.name;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // 调用后端记录下载
        try {
          if (item.id) {
            await documentAPI.download(item.id);
          }
        } catch (err) {
          }
        
        // 本地更新下载次数
        item.downloads++;
        documentStats.value[2].value++;
        showNotification('开始下载文档', 'success');
        
      } catch (downloadError) {
        console.error('❌ 下载失败:', downloadError);
        // 复制链接到剪贴板作为备选方案
        try {
          await navigator.clipboard.writeText(downloadUrl);
          showNotification(`下载链接已复制到剪贴板: ${downloadUrl}`, 'info', 5000);
        } catch (clipboardError) {
          showNotification(`请手动访问下载链接: ${downloadUrl}`, 'warning', 8000);
        }
      }
      
    } else {
      // 报表下载（模拟）
      item.downloads++;
      showNotification('开始下载报表', 'success');
    }
  } catch (error) {
    console.error('❌ 下载失败:', error);
    showNotification('下载失败: ' + error.message, 'error');
  }
};

// 优化的删除功能
const deleteReport = async (item) => {
  // **MODIFIED**: Route to correct delete handler
  if (activeTab.value === 'reports') {
    // For BB Reports, this main button does soft-delete
    await softDeleteBBReport(item);
    return;
  }

  const itemType = '文档';
  if (!confirm(`确定要删除这个${itemType}吗？`)) {
    return;
  }
  
  loading.value.delete = true;
  
  try {
    if (activeTab.value === 'documents') {
      if (!item.id) {
        throw new Error('文档ID不存在');
      }
      
      const response = await documentAPI.delete(item.id, { force: true });
      
      if (response.success) {
        showNotification('文档删除成功！', 'success');
        
        // 重新获取文档列表
        await fetchDocuments();
      } else {
        throw new Error(response.message || '删除失败');
      }
    } else {
      // 报表删除（本地操作）
      const index = reports.value.findIndex(r => r.id === item.id);
    if (index > -1) {
      reports.value.splice(index, 1);
        showNotification('报表删除成功！', 'success');
      }
    }
  } catch (error) {
    console.error('❌ 删除失败:', error);
    showNotification('删除失败: ' + error.message, 'error');
  } finally {
    loading.value.delete = false;
  }
};

const refreshData = async () => {
  if (activeTab.value === 'reports') {
    await fetchBBReports();
  } else if (activeTab.value === 'documents') {
    await fetchDocuments();
  }
  
  showNotification('数据刷新成功', 'success');
};

const exportAll = () => {
  };

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    if (activeTab.value === 'reports') {
      bbPagination.value.page = page;
      fetchBBReports();
    } else {
      currentPage.value = page;
    }
  }
};

const getStatusText = (status) => {
  if (activeTab.value === 'reports') {
  const statusMap = {
    completed: '已完成',
    processing: '处理中',
    pending: '待处理',
    failed: '失败'
  };
  return statusMap[status] || status;
  } else {
    const statusMap = {
      published: '已发布',
      draft: '草稿',
      reviewing: '审核中',
      archived: '已归档'
    };
    return statusMap[status] || status;
  }
};

const getStatusClass = (status) => {
  return `status-${status}`;
};

const getTypeText = (type) => {
  if (activeTab.value === 'reports') {
  const typeMap = {
    power: '功率分析',
    fault: '故障预测',
    maintenance: '维护报告',
    performance: '性能评估'
  };
  return typeMap[type] || type;
  } else {
    return getCategoryLabel(type);
  }
};

// 根据文件扩展名获取图标
const getFileIcon = (fileName) => {
  if (!fileName) return 'fas fa-file';
  
  const extension = fileName.toLowerCase().split('.').pop();
  const iconMap = {
    // PDF 文档
    'pdf': 'fas fa-file-pdf',
    
    // Word 文档
    'doc': 'fas fa-file-word',
    'docx': 'fas fa-file-word',
    
    // Excel 文档
    'xls': 'fas fa-file-excel',
    'xlsx': 'fas fa-file-excel',
    
    // PowerPoint 文档
    'ppt': 'fas fa-file-powerpoint',
    'pptx': 'fas fa-file-powerpoint',
    
    // 文本文档
    'txt': 'fas fa-file-alt',
    'rtf': 'fas fa-file-alt',
    
    // 图片文件
    'jpg': 'fas fa-file-image',
    'jpeg': 'fas fa-file-image',
    'png': 'fas fa-file-image',
    'gif': 'fas fa-file-image',
    'bmp': 'fas fa-file-image',
    'svg': 'fas fa-file-image',
    
    // 压缩文件
    'zip': 'fas fa-file-archive',
    'rar': 'fas fa-file-archive',
    '7z': 'fas fa-file-archive',
    
    // 音频文件
    'mp3': 'fas fa-file-audio',
    'wav': 'fas fa-file-audio',
    'wma': 'fas fa-file-audio',
    
    // 视频文件
    'mp4': 'fas fa-file-video',
    'avi': 'fas fa-file-video',
    'mov': 'fas fa-file-video',
    'wmv': 'fas fa-file-video',
    
    // 代码文件
    'js': 'fas fa-file-code',
    'html': 'fas fa-file-code',
    'css': 'fas fa-file-code',
    'php': 'fas fa-file-code',
    'py': 'fas fa-file-code',
    'java': 'fas fa-file-code',
    'cpp': 'fas fa-file-code',
    'c': 'fas fa-file-code'
  };
  
  return iconMap[extension] || 'fas fa-file';
};

// 根据文件扩展名获取图标颜色
const getFileIconColor = (fileName) => {
  if (!fileName) return '#6b7a99';
  
  const extension = fileName.toLowerCase().split('.').pop();
  const colorMap = {
    // PDF - 红色
    'pdf': '#dc2626',
    
    // Word - 蓝色
    'doc': '#2563eb',
    'docx': '#2563eb',
    
    // Excel - 绿色
    'xls': '#16a34a',
    'xlsx': '#16a34a',
    
    // PowerPoint - 橙色
    'ppt': '#ea580c',
    'pptx': '#ea580c',
    
    // 文本 - 灰色
    'txt': '#6b7280',
    'rtf': '#6b7280',
    
    // 图片 - 紫色
    'jpg': '#9333ea',
    'jpeg': '#9333ea',
    'png': '#9333ea',
    'gif': '#9333ea',
    'bmp': '#9333ea',
    'svg': '#9333ea',
    
    // 压缩文件 - 黄色
    'zip': '#ca8a04',
    'rar': '#ca8a04',
    '7z': '#ca8a04',
    
    // 音频 - 粉色
    'mp3': '#db2777',
    'wav': '#db2777',
    'wma': '#db2777',
    
    // 视频 - 青色
    'mp4': '#0891b2',
    'avi': '#0891b2',
    'mov': '#0891b2',
    'wmv': '#0891b2',
    
    // 代码 - 深绿
    'js': '#059669',
    'html': '#059669',
    'css': '#059669',
    'php': '#059669',
    'py': '#059669',
    'java': '#059669',
    'cpp': '#059669',
    'c': '#059669'
  };
  
  return colorMap[extension] || '#6b7a99';
};

// 获取文件扩展名
const getFileExtension = (fileName) => {
  if (!fileName) return '';
  const extension = fileName.toLowerCase().split('.').pop();
  return extension ? extension.toUpperCase() : '';
};

// 获取通知图标
const getNotificationIcon = (type) => {
  const iconMap = {
    success: 'fas fa-check-circle',
    error: 'fas fa-exclamation-circle',
    warning: 'fas fa-exclamation-triangle',
    info: 'fas fa-info-circle'
  };
  return iconMap[type] || 'fas fa-info-circle';
};

// 测试文件链接是否可用
const testFileUrl = async (url) => {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    return false;
  }
};

// 修复文件URL（如果需要）
const fixFileUrl = (originalUrl) => {
  if (!originalUrl) return null;
  
  // 如果URL包含 /videos/ 路径，替换为 /wd/
  if (originalUrl.includes('/videos/')) {
    const fixedUrl = originalUrl.replace('/videos/', '/wd/');
    return fixedUrl;
  }
  
  return originalUrl;
};

const testBBReportAPI = async () => {
  try {
    console.log('🧪 开始测试BB报表API连接...');
    
    // 测试获取报表列表
    const response = await bbReportAPI.getAll({ page: 1, per_page: 5 });
    
    if (response.success) {
      console.log('✅ BB报表API连接正常:', {
        dataCount: response.data?.length || 0,
        pagination: response.pagination
      });
      showNotification('BB报表API连接正常', 'success');
    } else {
      console.warn('⚠️ BB报表API返回错误:', response.message);
      showNotification(`BB报表API错误: ${response.message}`, 'warning');
    }
  } catch (error) {
    console.error('❌ BB报表API连接失败:', error);
    showNotification(`BB报表API连接失败: ${error.message}`, 'error');
  }
};

/**
 * 获取BB报表列表
 */
const fetchBBReports = async () => {
  bbLoading.value = true;
  
  try {
    const params = {
      page: bbPagination.value.page,
      per_page: bbPagination.value.per_page,
      ...bbFilters.value
    };

    // 移除空值参数
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key];
      }
    });

    console.log('🔍 获取BB报表参数:', params);

    let response;
    if (bbActiveSubTab.value === 'active') {
      response = await bbReportAPI.getAll(params);
    } else {
      response = await bbReportAPI.getDeleted(params);
    }
    
    console.log('📡 BB报表API响应:', response);
    
    if (response.success) {
      // 处理返回的数据，确保字段正确
      bbReports.value = (response.data || []).map(r => ({
        id: r.id,
        title: r.title,
        url: r.url,
        file_type: r.file_type,
        description: r.description,
        uploader_name: r.uploader_name,
        downloads: r.downloads || 0,
        created_at: r.created_at,
        // 前端显示用的字段
        createTime: r.created_at ? new Date(r.created_at).toLocaleString('zh-CN') : '未知时间',
        // 文件大小（如果有的话）
        size: r.file_size ? formatFileSize(r.file_size) : 'N/A'
      }));
      
      // 更新分页信息
      if (response.pagination) {
        bbPagination.value = {
          ...bbPagination.value,
          ...response.pagination
        };
      }
      
      // 更新统计数据
      if (bbActiveSubTab.value === 'active') {
        stats.value[0].value = response.pagination?.total || bbReports.value.length;
      }
      
      console.log('✅ BB报表数据获取成功:', {
        count: bbReports.value.length,
        pagination: response.pagination,
        reports: bbReports.value
      });
    } else {
      console.error('❌ BB报表API返回失败:', response);
      throw new Error(response.message || '获取BB报表失败');
    }
  } catch (error) {
    console.error('❌ 获取BB报表失败:', error);
    console.error('❌ 错误详情:', {
      message: error.message,
      response: error.response,
      status: error.response?.status,
      data: error.response?.data
    });
    
    showNotification(`获取报表失败: ${error.message}`, 'error');
    bbReports.value = [];
    
    // 重置分页信息
    bbPagination.value = {
      page: 1,
      per_page: 10,
      total: 0,
      pages: 1
    };
  } finally {
    bbLoading.value = false;
  }
};

/**
 * BB报表文件上传处理
 */
const handleBBReportUpload = async () => {
  // 验证必填字段
  if (!bbReportForm.value.title || !bbReportForm.value.title.trim()) {
    showNotification('报表标题为必填项', 'error');
    return;
  }
  
  if (!bbReportForm.value.file) {
    showNotification('请选择要上传的文件', 'error');
    return;
  }

  // 验证文件类型和大小
  const file = bbReportForm.value.file;
  const allowedExtensions = ['txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', '7z', 'md'];
  const fileExtension = file.name.toLowerCase().split('.').pop();
  
  if (!allowedExtensions.includes(fileExtension)) {
    showNotification(`不支持的文件类型。支持的格式：${allowedExtensions.join(', ')}`, 'error');
    return;
  }
  
  const maxFileSize = 50 * 1024 * 1024; // 50MB
  if (file.size > maxFileSize) {
    showNotification('文件大小不能超过50MB', 'error');
    return;
  }

  // 构建FormData
  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', bbReportForm.value.title.trim());
  
  // 可选字段
  if (bbReportForm.value.file_type && bbReportForm.value.file_type.trim()) {
    formData.append('file_type', bbReportForm.value.file_type.trim());
  }
  
  if (bbReportForm.value.description && bbReportForm.value.description.trim()) {
    formData.append('description', bbReportForm.value.description.trim());
  }
  
  if (bbReportForm.value.uploader_name && bbReportForm.value.uploader_name.trim()) {
    formData.append('uploader_name', bbReportForm.value.uploader_name.trim());
  }

  loading.value.upload = true;
  
  try {
    console.log('📤 开始上传BB报表...', {
      fileName: file.name,
      fileSize: formatFileSize(file.size),
      title: bbReportForm.value.title,
      fileType: bbReportForm.value.file_type
    });
    
    const response = await bbReportAPI.upload(formData);
    
    if (response.success) {
      showNotification('报表上传成功！', 'success');
      
      // 显示上传结果详情
      if (response.data) {
        console.log('✅ 上传成功，返回数据:', response.data);
        showNotification(`文件已保存，访问地址: ${response.data.url || '待确认'}`, 'info', 5000);
      }
      
      // 关闭模态框并重置表单
      closeCreateModal();
      
      // 重新获取报表列表
      await fetchBBReports();
    } else {
      throw new Error(response.message || '上传失败');
    }
  } catch (error) {
    console.error('❌ BB报表上传失败:', error);
    showNotification(`上传失败: ${error.message}`, 'error');
    
    // 详细错误信息
    if (error.message.includes('HTTP')) {
      showNotification('请检查后端服务是否正常运行', 'warning', 5000);
    } else if (error.message.includes('network')) {
      showNotification('网络连接失败，请检查网络设置', 'warning', 5000);
    }
  } finally {
    loading.value.upload = false;
  }
};

/**
 * 更新BB报表信息
 */
const handleUpdateBBReport = async () => {
  if (!editingBBReport.value) {
    showNotification('没有要更新的报表数据', 'error');
    return;
  }
  
  // 验证必填字段
  if (!editingBBReport.value.title || !editingBBReport.value.title.trim()) {
    showNotification('报表标题为必填项', 'error');
    return;
  }
  
  loading.value.upload = true;
  
  try {
    const { id, title, file_type, description, uploader_name } = editingBBReport.value;
    
    // 构建更新数据，只包含有值的字段
    const payload = {};
    if (title && title.trim()) payload.title = title.trim();
    if (file_type && file_type.trim()) payload.file_type = file_type.trim();
    if (description && description.trim()) payload.description = description.trim();
    if (uploader_name && uploader_name.trim()) payload.uploader_name = uploader_name.trim();
    
    console.log('📝 开始更新BB报表...', {
      id,
      payload
    });
    
    const response = await bbReportAPI.update(id, payload);
    
    if (response.success) {
      showNotification('报表更新成功！', 'success');
      
      // 显示更新结果详情
      if (response.data) {
        console.log('✅ 更新成功，返回数据:', response.data);
      }
      
      // 关闭模态框并重置编辑状态
      showBBEditModal.value = false;
      editingBBReport.value = null;
      
      // 重新获取报表列表
      await fetchBBReports();
    } else {
      throw new Error(response.message || '更新失败');
    }
  } catch (error) {
    console.error('❌ BB报表更新失败:', error);
    showNotification(`更新失败: ${error.message}`, 'error');
    
    // 详细错误信息
    if (error.message.includes('HTTP')) {
      showNotification('请检查后端服务是否正常运行', 'warning', 5000);
    } else if (error.message.includes('network')) {
      showNotification('网络连接失败，请检查网络设置', 'warning', 5000);
    }
  } finally {
    loading.value.upload = false;
  }
};

/**
 * 软删除BB报表 (移入回收站)
 */
const softDeleteBBReport = async (report) => {
  if (!report || !report.id) {
    showNotification('无效的报表数据', 'error');
    return;
  }
  
  if (!confirm(`确定要将报表 "${report.title}" 移入回收站吗？`)) return;
  
  loading.value.delete = true;
  
  try {
    console.log('🗑️ 开始软删除BB报表...', {
      id: report.id,
      title: report.title
    });
    
    const response = await bbReportAPI.delete(report.id, false); // force=false，软删除
    
    if (response.success) {
      showNotification('报表已移入回收站', 'success');
      console.log('✅ 软删除成功');
      
      // 重新获取报表列表
      await fetchBBReports();
    } else {
      throw new Error(response.message || '删除失败');
    }
  } catch (error) {
    console.error('❌ BB报表软删除失败:', error);
    showNotification(`删除失败: ${error.message}`, 'error');
  } finally {
    loading.value.delete = false;
  }
};

/**
 * 从回收站恢复BB报表
 */
const restoreBBReport = async (report) => {
  if (!report || !report.id) {
    showNotification('无效的报表数据', 'error');
    return;
  }
  
  if (!confirm(`确定要恢复报表 "${report.title}" 吗？`)) return;
  
  loading.value.delete = true;
  
  try {
    console.log('🔄 开始恢复BB报表...', {
      id: report.id,
      title: report.title
    });
    
    const response = await bbReportAPI.restore(report.id);
    
    if (response.success) {
      showNotification('报表已恢复', 'success');
      console.log('✅ 恢复成功');
      
      // 重新获取回收站列表
      await fetchBBReports();
    } else {
      throw new Error(response.message || '恢复失败');
    }
  } catch (error) {
    console.error('❌ BB报表恢复失败:', error);
    showNotification(`恢复失败: ${error.message}`, 'error');
  } finally {
    loading.value.delete = false;
  }
};

/**
 * 永久删除BB报表
 */
const forceDeleteBBReport = async (report) => {
  if (!report || !report.id) {
    showNotification('无效的报表数据', 'error');
    return;
  }
  
  if (!confirm(`警告：即将永久删除报表 "${report.title}"，此操作不可恢复！确定吗？`)) return;
  
  loading.value.delete = true;
  
  try {
    console.log('💀 开始永久删除BB报表...', {
      id: report.id,
      title: report.title
    });
    
    const response = await bbReportAPI.delete(report.id, true); // force=true，永久删除
    
    if (response.success) {
      showNotification('报表已永久删除', 'success');
      console.log('✅ 永久删除成功');
      
      // 重新获取回收站列表
      await fetchBBReports();
    } else {
      throw new Error(response.message || '永久删除失败');
    }
  } catch (error) {
    console.error('❌ BB报表永久删除失败:', error);
    showNotification(`永久删除失败: ${error.message}`, 'error');
  } finally {
    loading.value.delete = false;
  }
};

watch(bbFilters, fetchBBReports, { deep: true });



// 生命周期
onMounted(() => {
  // 确保FontAwesome图标库已加载
  if (!document.querySelector('link[href*="font-awesome"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css';
    document.head.appendChild(link);
  }
  
  // 获取上传配置
  fetchUploadConfig()
    .then(() => fetchDocumentCategories())
    .then(() => fetchEmployees())
    .then(() => {
      // **MODIFIED**: Fetch initial data based on the default active tab
      if (activeTab.value === 'documents') {
        return fetchDocuments();
      } else {
        return fetchBBReports();
      }
    })
    .catch(error => {
      console.error('初始化失败:', error);
    });
});



/**
 * 获取BB报表文件类型图标
 */
const getBBReportIcon = (fileType) => {
  if (!fileType) return 'fas fa-file-alt';
  
  const iconMap = {
    '功率分析': 'fas fa-chart-line',
    '故障预测': 'fas fa-exclamation-triangle',
    '运行日报': 'fas fa-calendar-day',
    '月度报告': 'fas fa-calendar-alt',
    '年度报告': 'fas fa-calendar-check',
    '维护记录': 'fas fa-tools',
    '安全检查': 'fas fa-shield-alt',
    '性能评估': 'fas fa-tachometer-alt',
    '数据分析': 'fas fa-chart-bar',
    '技术文档': 'fas fa-file-code',
    '操作手册': 'fas fa-book',
    '培训材料': 'fas fa-graduation-cap'
  };
  
  return iconMap[fileType] || 'fas fa-file-alt';
};

/**
 * 获取BB报表文件类型图标颜色
 */
const getBBReportIconColor = (fileType) => {
  if (!fileType) return '#6b7a99';
  
  const colorMap = {
    '功率分析': '#3b82f6', // 蓝色
    '故障预测': '#ef4444', // 红色
    '运行日报': '#10b981', // 绿色
    '月度报告': '#8b5cf6', // 紫色
    '年度报告': '#f59e0b', // 黄色
    '维护记录': '#6b7280', // 灰色
    '安全检查': '#dc2626', // 深红色
    '性能评估': '#059669', // 深绿色
    '数据分析': '#0891b2', // 青色
    '技术文档': '#7c3aed', // 深紫色
    '操作手册': '#ea580c', // 橙色
    '培训材料': '#db2777'  // 粉色
  };
  
  return colorMap[fileType] || '#6b7a99';
};



// 生命周期
onMounted(() => {
  // 确保FontAwesome图标库已加载
  if (!document.querySelector('link[href*="font-awesome"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css';
    document.head.appendChild(link);
  }
  
  // 获取上传配置
  fetchUploadConfig()
    .then(() => fetchDocumentCategories())
    .then(() => fetchEmployees())
    .then(() => {
      // **MODIFIED**: Fetch initial data based on the default active tab
      if (activeTab.value === 'documents') {
        return fetchDocuments();
      } else {
        return fetchBBReports();
      }
    })
    .catch(error => {
      console.error('初始化失败:', error);
    });
});


/**
 * 打开BB报表编辑模态框
 */
const openBBEditModal = (report) => {
  editingBBReport.value = { ...report };
  showBBEditModal.value = true;
};

</script>

<template>
  <div class="ai-prediction-page">
    <!-- 通知系统 -->
    <div class="notifications-container">
      <div 
        v-for="notification in notifications" 
        :key="notification.id"
        :class="['notification', `notification-${notification.type}`]"
        v-show="notification.visible"
      >
        <i :class="getNotificationIcon(notification.type)"></i>
        <span>{{ notification.message }}</span>
        <button @click="removeNotification(notification.id)" class="notification-close">
          <i class="fas fa-times"></i>
        </button>
      </div>
    </div>

    <!-- 背景装饰元素 -->
    <div class="background-decoration">
      <div class="floating-shape shape-1"></div>
      <div class="floating-shape shape-2"></div>  
      <div class="floating-shape shape-3"></div>
    </div>

    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 顶部标题 -->
      <div class="ai-section-header">
        <span class="ai-section-title">
            <i class="fas fa-chart-bar"></i>
          报表文档
        </span>
          </div>

      <!-- 标签页切换 -->
      <div class="tab-container">
        <div class="tab-nav">
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'reports' }"
            @click="switchTab('reports')"
          >
            <i class="fas fa-chart-line"></i>
            报表系统
            </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'documents' }"
            @click="switchTab('documents')"
          >
            <i class="fas fa-file-text"></i>
            文档列表
            </button>
        </div>
      </div>
      
      <!-- BB报表子标签页 -->
      <div v-if="activeTab === 'reports'" class="sub-tab-nav">
        <button 
          class="sub-tab-btn" 
          :class="{ active: bbActiveSubTab === 'active' }"
          @click="bbActiveSubTab = 'active'; fetchBBReports();">
          <i class="fas fa-list-ul"></i> 报表列表
        </button>
        <button 
          class="sub-tab-btn" 
          :class="{ active: bbActiveSubTab === 'deleted' }"
          @click="bbActiveSubTab = 'deleted'; fetchBBReports();">
          <i class="fas fa-trash-alt"></i> 回收站
          <span v-if="(bbPagination && bbPagination.total > 0) && bbActiveSubTab === 'deleted'" class="badge">{{ bbPagination.total || 0 }}</span>
        </button>
      </div>


      <div class="content-columns">
        <!-- 左侧内容 -->
        <section class="content-left">
      <!-- 统计卡片 -->
          <div class="panel">
            <div class="panel-title">
              <i class="fas fa-chart-pie"></i>
              {{ activeTab === 'reports' ? '报表统计' : '文档统计' }}
              <div class="title-decoration"></div>
            </div>
            <div class="stats-grid-mini">
              <div v-for="stat in currentStats" :key="stat.label" class="stat-card-mini">
                <div class="stat-icon-mini">
            <i :class="stat.icon"></i>
          </div>
                <div class="stat-content-mini">
                  <div class="stat-value-mini">{{ stat.value }}</div>
                  <div class="stat-label-mini">{{ stat.label }}</div>
                </div>
          </div>
        </div>
      </div>

          <!-- 筛选控制 -->
          <div class="panel">
            <div class="panel-title">
              <i class="fas fa-filter"></i>
              筛选控制
              <div class="title-decoration"></div>
            </div>
            <div class="filter-controls">
              <div class="search-box-mini">
            <i class="fas fa-search"></i>
            <input 
              type="text" 
                  :placeholder="activeTab === 'reports' ? '搜索报表...' : '搜索文档...'" 
              :value="activeTab === 'reports' ? bbFilters.search : searchInput"
              @input="e => { if (activeTab === 'reports') bbFilters.search = e.target.value; else searchInput = e.target.value; }"
            >
          </div>
              <div class="filter-group-mini">
                <label>类型:</label>
                <select 
                  :value="activeTab === 'reports' ? bbFilters.file_type : categoryFilter"
                  @change="e => { if (activeTab === 'reports') bbFilters.file_type = e.target.value; else categoryFilter = e.target.value; }">
              <option value="">全部类型</option>
                  <option v-if="activeTab !== 'reports'" v-for="cat in documentCategories" :key="cat.value" :value="cat.value">
                    {{ cat.label }}
                  </option>
                  <template v-if="activeTab === 'reports'">
                    <option value="功率分析">功率分析</option>
                    <option value="故障预测">故障预测</option>
                    <option value="运行日报">运行日报</option>
                  </template>
            </select>
          </div>
              <div class="filter-group-mini">
                <label>上传人:</label>
                <input 
                  type="text" 
                  :value="activeTab === 'reports' ? bbFilters.uploader_name : ''"
                  @input="e => { if (activeTab === 'reports') bbFilters.uploader_name = e.target.value; }"
                  placeholder="搜索上传人"
                >
              </div>
              <div class="filter-group-mini">
                <label>状态:</label>
            <select
              :value="activeTab === 'reports' ? bbFilters.status : statusFilter"
              @change="e => { if (activeTab === 'reports') bbFilters.status = e.target.value; else statusFilter = e.target.value; }">
              <option value="">全部状态</option>
                  <template v-if="activeTab === 'reports'">
                    <option value="draft">草稿</option>
                    <option value="reviewing">审核中</option>
                    <option value="published">已发布</option>
                    <option value="archived">已归档</option>
                  </template>
                  <template v-else>
                    <option value="published">已发布</option>
                    <option value="draft">草稿</option>
                    <option value="reviewing">审核中</option>
                    <option value="archived">已归档</option>
                  </template>
            </select>
          </div>
              <div class="filter-actions">
                <button class="btn-mini btn-primary" @click="openCreateModal">
                  <i class="fas fa-plus"></i>
                  {{ activeTab === 'reports' ? '上传报表' : '上传文档' }}
                </button>
                <button class="btn-mini btn-secondary" @click="refreshData">
                  <i class="fas fa-sync-alt"></i>
                  刷新
                </button>
          </div>
        </div>
          </div>

          <!-- 操作面板 -->
          <div class="panel">
            <div class="panel-title">
              <i class="fas fa-cogs"></i>
              操作面板
              <div class="title-decoration"></div>
            </div>
            <div class="operation-controls">
              <button v-if="activeTab === 'reports'" class="operation-btn" @click="testBBReportAPI">
                <i class="fas fa-vial"></i>
                <span>测试API</span>
              </button>
              <button class="operation-btn" @click="exportAll">
            <i class="fas fa-file-export"></i>
                <span>批量导出</span>
              </button>
              <button class="operation-btn" @click="refreshData">
                <i class="fas fa-sync-alt"></i>
                <span>刷新数据</span>
              </button>
              <button class="operation-btn" @click="openCreateModal">
                <i class="fas fa-plus"></i>
                <span>{{ activeTab === 'reports' ? '新建报表' : '上传文档' }}</span>
          </button>
        </div>
      </div>
        </section>

        <!-- 右侧内容 -->
        <section class="content-right">
      <!-- 报表列表 -->
          <div class="panel">
            <div class="panel-title">
              <i class="fas fa-list"></i>
              {{ activeTab === 'reports' ? '报表列表' : '文档列表' }}
              <div class="title-decoration"></div>
            </div>
            <div class="panel-subtitle">
              共 {{ activeTab === 'reports' ? (bbPagination && bbPagination.total ? bbPagination.total : 0) : filteredReports.length }} 个{{ activeTab === 'reports' ? '报表' : '文档' }}
            </div>
            
      <div class="reports-container">
        <div class="reports-grid">
          <div 
            v-for="report in paginatedReports" 
            :key="report.id" 
            class="report-card"
            @click="openDetailModal(report)"
          >
            <div class="report-header">
              <div class="report-type" :class="report.type">
                      <i v-if="activeTab === 'reports'" :class="getBBReportIcon(report.file_type)" :style="{ color: getBBReportIconColor(report.file_type) }"></i>
                      <i v-else :class="getFileIcon(report.fileName)" :style="{ color: getFileIconColor(report.fileName) }"></i>
                {{ activeTab === 'reports' ? (report.file_type || '报表') : getTypeText(report.type) }}
              </div>
              <div v-if="activeTab !== 'reports'" class="report-status" :class="getStatusClass(report.status)">
                {{ getStatusText(report.status) }}
              </div>
            </div>
            <div class="report-content">
                    <h3 class="report-title">
                      {{ report.title || report.name }}
                      <span v-if="activeTab === 'documents' && report.fileName" class="file-extension-badge">
                        {{ getFileExtension(report.fileName) }}
                      </span>
                    </h3>
              <p class="report-description">{{ report.description }}</p>
              <div class="report-meta">
                <span class="meta-item">
                  <i class="fas fa-clock"></i>
                  {{ report.createTime }}
                </span>
                <span class="meta-item">
                  <i class="fas fa-user"></i>
                  {{ report.uploader_name || '未知用户' }}
                </span>
                <span class="meta-item">
                  <i class="fas fa-download"></i>
                  {{ report.downloads || 0 }} 次
                </span>
              </div>
            </div>
            <div class="report-actions" @click.stop>
              <!-- BB报表回收站的特殊按钮 -->
              <template v-if="activeTab === 'reports' && bbActiveSubTab === 'deleted'">
                  <button class="action-btn" @click="restoreBBReport(report)" title="恢复">
                    <i class="fas fa-undo"></i>
                  </button>
                  <button class="action-btn" @click="forceDeleteBBReport(report)" title="永久删除">
                    <i class="fas fa-trash-alt"></i>
                  </button>
              </template>
              <!-- 正常模式下的按钮 -->
              <template v-else>
                <button class="action-btn" @click="downloadReport(report)" title="下载">
                  <i class="fas fa-download"></i>
                </button>
                 <button v-if="activeTab === 'reports'" class="action-btn" @click="openBBEditModal(report)" title="编辑">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn" @click="deleteReport(report)" :title="activeTab === 'reports' ? '移至回收站' : '删除'">
                  <i class="fas fa-trash"></i>
                </button>
              </template>
            </div>
                  
                  <!-- 上传人/创建人信息 -->
                  <div class="report-creator">
                    <span v-if="activeTab === 'reports' && report.uploader_name" class="creator-info">
                      <i class="fas fa-user-circle"></i>
                      {{ report.uploader_name }}
                    </span>
                    <span v-else-if="activeTab === 'documents' && report.uploader" class="creator-info">
                      <i class="fas fa-user-circle"></i>
                      {{ report.uploader }}
                    </span>
                    <span v-else-if="activeTab === 'reports' && report.creator" class="creator-info">
                      <i class="fas fa-robot"></i>
                      {{ report.creator }}
                    </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination" v-if="totalPages > 1">
        <button 
          class="page-btn" 
          @click="goToPage(currentPage - 1)"
          :disabled="currentPage === 1"
        >
          <i class="fas fa-chevron-left"></i>
          上一页
        </button>
        <div class="page-numbers">
          <button 
            v-for="page in totalPages" 
            :key="page"
            class="page-number"
            :class="{ active: page === currentPage }"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>
        </div>
        <button 
          class="page-btn" 
          @click="goToPage(currentPage + 1)"
          :disabled="currentPage === totalPages"
        >
          下一页
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
          </div>
        </section>
      </div>
    </main>

      <!-- 创建报表模态框 -->
    <div v-if="createReportModal" class="modal-overlay" @click="closeCreateModal">
      <div class="modal-content" @click.stop>
          <div class="modal-header">
          <h3>{{ activeTab === 'reports' ? '上传新报表' : '上传新文档' }}</h3>
            <button class="close-btn" @click="closeCreateModal">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="createReport">
              <!-- BB报表上传表单 -->
              <template v-if="activeTab === 'reports'">
                <div class="form-group">
                  <label for="bbTitle">报表标题</label>
                  <input type="text" id="bbTitle" v-model="bbReportForm.title" required>
                </div>
                 <div class="form-group">
                  <label for="bbFile">选择文件</label>
                  <input type="file" id="bbReportFile" @change="e => { bbReportForm.file = e.target.files[0]; }" required>
                </div>
                <div class="form-group">
                  <label for="bbFileType">报告类别 (可选)</label>
                  <input type="text" id="bbFileType" v-model="bbReportForm.file_type" placeholder="如：功率分析">
                </div>
                <div class="form-group">
                  <label for="bbUploader">上传人 (可选)</label>
                  <input type="text" id="bbUploader" v-model="bbReportForm.uploader_name" placeholder="如：张三">
                </div>
                <div class="form-group">
                  <label for="bbDescription">描述 (可选)</label>
                  <textarea id="bbDescription" v-model="bbReportForm.description" rows="3"></textarea>
                </div>
              </template>
              
              <!-- 原文档上传表单 -->
              <template v-else>
                <div class="form-group">
                  <label for="reportName">文档名称</label>
                  <input type="text" id="reportName" placeholder="请输入文档名称" v-model="reportForm.name" required>
                </div>
                <div class="form-group">
                    <label for="documentFile">选择文档文件</label>
                    <input 
                      type="file" 
                      id="documentFile" 
                      :accept="uploadConfig.allowed_extensions.map(ext => '.' + ext).join(',')"
                      required
                    >
                    <div class="file-info">
                      <small>
                        <i class="fas fa-info-circle"></i>
                        支持格式：{{ uploadConfig.allowed_extensions.join(', ') }}
                      </small>
                      <small>
                        <i class="fas fa-weight-hanging"></i>
                        最大文件大小：{{ uploadConfig.max_file_size_mb }}MB
                      </small>
                    </div>
                </div>
                <div class="form-group">
                  <label for="documentCategory">文档分类</label>
                  <select id="documentCategory" v-model="reportForm.category" required>
                    <option value="">请选择文档分类</option>
                    <option v-for="cat in documentCategories" :key="cat.value" :value="cat.value">
                      {{ cat.label }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="uploaderId">上传人</label>
                  <select id="uploaderId" v-model="reportForm.uploaderId" :disabled="loadingEmployees">
                    <option value="">{{ loadingEmployees ? '加载中...' : '请选择上传人' }}</option>
                    <option v-for="employee in allEmployees" :key="employee.id" :value="employee.id">
                      {{ employee.displayName }}
                    </option>
                  </select>
                  <div v-if="loadingEmployees" class="loading-hint">
                    <i class="fas fa-spinner fa-spin"></i>
                    正在加载员工数据...
                  </div>
                </div>
                <div class="form-group">
                  <label for="description">文档描述</label>
                  <textarea 
                    id="description" 
                    placeholder="请输入文档描述（可选）" 
                    rows="3"
                    v-model="reportForm.description"
                  ></textarea>
                </div>
              </template>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeCreateModal">取消</button>
            <button 
              type="button" 
              class="btn btn-primary" 
              @click="createReport"
              :disabled="loading.upload"
            >
              <i v-if="loading.upload" class="fas fa-spinner fa-spin"></i>
              <i v-else class="fas fa-plus"></i>
              {{ loading.upload ? '处理中...' : (activeTab === 'reports' ? '确认上传' : '上传文档') }}
            </button>
          </div>
        </div>
      </div>

    <!-- BB报表编辑模态框 -->
    <div v-if="showBBEditModal" class="modal-overlay" @click="showBBEditModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>编辑报表信息</h3>
          <button class="close-btn" @click="showBBEditModal = false"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body" v-if="editingBBReport">
          <div class="form-group">
            <label>标题</label>
            <input type="text" v-model="editingBBReport.title">
          </div>
          <div class="form-group">
            <label>报告类别</label>
            <input type="text" v-model="editingBBReport.file_type" placeholder="如：功率分析">
          </div>
          <div class="form-group">
            <label>上传人</label>
            <input type="text" v-model="editingBBReport.uploader_name" placeholder="如：张三">
          </div>
          <div class="form-group">
            <label>描述</label>
            <textarea v-model="editingBBReport.description" rows="4"></textarea>
          </div>
        </div>
        <div class="modal-footer">
           <button class="btn btn-secondary" @click="showBBEditModal = false">取消</button>
           <button class="btn btn-primary" @click="handleUpdateBBReport" :disabled="loading.upload">
             <i v-if="loading.upload" class="fas fa-spinner fa-spin"></i>
             保存更新
            </button>
        </div>
      </div>
    </div>

      <!-- 报表详情模态框 -->
    <div v-if="reportDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-content large" @click.stop>
          <div class="modal-header">
            <h3>报表详情</h3>
            <button class="close-btn" @click="closeDetailModal">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <div class="report-detail-content">
              <p>报表详情内容将在这里显示...</p>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeDetailModal">关闭</button>
            <button type="button" class="btn btn-primary">
              <i class="fas fa-download"></i>
              下载报表
            </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import '@/assets/css/report-management.css';

/* 子标签页样式 */
.sub-tab-nav {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
  padding-left: 20px;
  border-bottom: 1px solid #e5e7eb;
}
.sub-tab-btn {
  padding: 8px 16px;
  border: none;
  background: transparent;
  color: #6b7280;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.3s ease;
}
.sub-tab-btn.active {
  color: #3b82f6;
  border-bottom-color: #3b82f6;
}
.sub-tab-btn .badge {
  background-color: #ef4444;
  color: white;
  border-radius: 50%;
  padding: 2px 6px;
  font-size: 10px;
  margin-left: 6px;
  vertical-align: top;
}

/* 强制应用报表卡片尺寸 */
.report-card {
  height: 75px !important;
  min-height: 75px !important;
  max-height: 75px !important;
  padding: 15px 18px !important;
  font-size: 13px !important;
  background: #ffffff !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
}

.report-header {
  background: transparent !important;
}

.report-content {
  background: transparent !important;
  flex: 1 !important;
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  min-width: 0 !important;
}

.report-meta {
  background: transparent !important;
}

.report-actions {
  background: transparent !important;
  display: flex !important;
  gap: 4px !important;
  opacity: 0 !important;
  transition: opacity 0.2s ease !important;
  margin-right: 8px !important;
}

.report-card:hover .report-actions {
  opacity: 1 !important;
}

.report-title {
  font-size: 14px !important;
  margin: 0 !important;
  background: transparent !important;
}

.report-description {
  font-size: 12px !important;
  margin: 0 !important;
  background: transparent !important;
}

.meta-item {
  font-size: 11px !important;
  background: transparent !important;
}

.action-btn {
  width: 36px !important;
  height: 36px !important;
  font-size: 16px !important;
}

/* 新增样式 - 与AI页面保持一致 */
.stats-grid-mini {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.stat-card-mini {
  background: #f8fafc;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
}

.stat-card-mini:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.stat-icon-mini {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
}

.stat-content-mini {
  flex: 1;
}

.stat-value-mini {
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
  line-height: 1;
}

.stat-label-mini {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.filter-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-box-mini {
  position: relative;
}

.search-box-mini i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
  font-size: 14px;
}

.search-box-mini input {
  width: 100%;
  padding: 10px 12px 10px 36px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #1e293b;
  transition: all 0.2s ease;
}

.search-box-mini input:focus {
  outline: none;
  border-color: #4e8cff;
  box-shadow: 0 0 0 2px rgba(78, 140, 255, 0.1);
}

.filter-group-mini {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-group-mini label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.filter-group-mini select {
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #1e293b;
  transition: all 0.2s ease;
}

.filter-group-mini select:focus {
  outline: none;
  border-color: #4e8cff;
  box-shadow: 0 0 0 2px rgba(78, 140, 255, 0.1);
}

.filter-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.btn-mini {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-mini.btn-primary {
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  color: white;
}

.btn-mini.btn-primary:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
}

.btn-mini.btn-secondary {
  background: #f8fafc;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.btn-mini.btn-secondary:hover {
  background: #f1f5f9;
  color: #4e8cff;
  border-color: #cbd5e1;
}

.operation-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.operation-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  color: #374151;
}

.operation-btn:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #4e8cff;
  transform: translateY(-1px);
}

.operation-btn i {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

/* 标签页切换样式 */
.tab-container {
  margin-bottom: 24px;
}

.tab-nav {
  display: flex;
  background: #ffffff;
  border-radius: 8px;
  padding: 4px;
  box-shadow: 0 1px 4px rgba(78,140,255,0.04);
  border: 1px solid #e8f0ff;
  gap: 4px;
}

.tab-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #6b7a99;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.tab-btn:hover {
  background: #f8fafc;
  color: #4e8cff;
}

.tab-btn.active {
  background: linear-gradient(135deg, #4e8cff 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(78,140,255,0.2);
}

.tab-btn.active::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s ease;
}

.tab-btn.active:hover::before {
  left: 100%;
}

.tab-btn i {
  font-size: 16px;
}

/* 文件上传输入框样式 */
input[type="file"] {
  padding: 8px 12px !important;
  border: 2px dashed #e2e8f0 !important;
  border-radius: 6px !important;
  background: #f8fafc !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
}

input[type="file"]:hover {
  border-color: #4e8cff !important;
  background: #f0f6ff !important;
}

input[type="file"]:focus {
  outline: none !important;
  border-color: #4e8cff !important;
  box-shadow: 0 0 0 2px rgba(78, 140, 255, 0.1) !important;
}

/* 让浏览器原生"选择文件"按钮可见并美化 */
input[type="file"]::file-selector-button,
input[type="file"]::-webkit-file-upload-button {
  padding: 8px 16px;
  margin-right: 12px;
  border: none;
  border-radius: 6px;
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

input[type="file"]::file-selector-button:hover,
input[type="file"]::-webkit-file-upload-button:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
}

input[type="file"]::file-selector-button:active,
input[type="file"]::-webkit-file-upload-button:active {
  transform: scale(0.97);
}

/* 加载提示样式 */
.loading-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #6b7a99;
  display: flex;
  align-items: center;
  gap: 6px;
}

.loading-hint i {
  color: #4e8cff;
}

/* 禁用状态的选择框样式 */
select:disabled {
  background-color: #f8fafc !important;
  color: #94a3b8 !important;
  cursor: not-allowed !important;
}

/* 文档图标样式 */
.report-type i {
  font-size: 31.5px;
  margin-right: 8px;
  transition: all 0.2s ease;
}

/* 文档类型标签特殊样式 */
.report-type {
  position: relative;
  overflow: hidden;
}

.report-type i[style*="color"] {
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.8));
}

/* 文档卡片悬停时图标效果 */
.report-card:hover .report-type i[style*="color"] {
  transform: scale(1.1);
  filter: drop-shadow(0 0 4px rgba(255, 255, 255, 0.9));
}

/* 不同文件类型的背景渐变 */
.report-type:has(i[style*="#dc2626"]) {
  background: linear-gradient(135deg, rgba(220, 38, 38, 0.1), rgba(220, 38, 38, 0.05));
}

.report-type:has(i[style*="#2563eb"]) {
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(37, 99, 235, 0.05));
}

.report-type:has(i[style*="#16a34a"]) {
  background: linear-gradient(135deg, rgba(22, 163, 74, 0.1), rgba(22, 163, 74, 0.05));
}

.report-type:has(i[style*="#ea580c"]) {
  background: linear-gradient(135deg, rgba(234, 88, 12, 0.1), rgba(234, 88, 12, 0.05));
}

.report-type:has(i[style*="#9333ea"]) {
  background: linear-gradient(135deg, rgba(147, 51, 234, 0.1), rgba(147, 51, 234, 0.05));
}

/* 文件扩展名标签样式 */
.file-extension-badge {
  display: inline-block;
  margin-left: 8px;
  padding: 2px 6px;
  background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
  color: #475569;
  font-size: 10px;
  font-weight: 600;
  border-radius: 4px;
  border: 1px solid #cbd5e1;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.report-card:hover .file-extension-badge {
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
  color: #334155;
  border-color: #94a3b8;
  transform: scale(1.05);
}

/* 上传人/创建人信息样式 */
.report-creator {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.creator-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16.5px;
  color: #64748b;
  background: #f8fafc;
  padding: 6px 10px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.creator-info i {
  font-size: 18px;
  color: #94a3b8;
}

.report-card:hover .creator-info {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #475569;
}

.report-card:hover .creator-info i {
  color: #64748b;
}

/* 通知系统样式 */
.notifications-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.notification {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(10px);
  max-width: 400px;
  animation: slideInRight 0.3s ease;
  font-size: 14px;
  font-weight: 500;
}

.notification-success {
  background: rgba(16, 185, 129, 0.9);
  color: white;
  border-left: 4px solid #10b981;
}

.notification-error {
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border-left: 4px solid #ef4444;
}

.notification-warning {
  background: rgba(245, 158, 11, 0.9);
  color: white;
  border-left: 4px solid #f59e0b;
}

.notification-info {
  background: rgba(59, 130, 246, 0.9);
  color: white;
  border-left: 4px solid #3b82f6;
}

.notification-close {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
  margin-left: auto;
}

.notification-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* 加载状态按钮样式 */
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn:disabled:hover {
  transform: none;
  box-shadow: 0 2px 8px rgba(78,140,255,0.2);
}

/* 文件信息提示样式 */
.file-info {
  margin-top: 8px;
  padding: 12px;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.file-info small {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #64748b;
}

.file-info i {
  color: #4e8cff;
  font-size: 11px;
}

/* 表单分组样式优化 */
.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #1e293b;
  transition: all 0.2s ease;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4e8cff;
  box-shadow: 0 0 0 2px rgba(78, 140, 255, 0.1);
}

/* 文件上传输入框特殊样式 */
.form-group input[type="file"] {
  padding: 12px;
  border: 2px dashed #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  cursor: pointer;
  transition: all 0.2s ease;
}

.form-group input[type="file"]:hover {
  border-color: #4e8cff;
  background: #f0f6ff;
}

.form-group input[type="file"]:focus {
  border-color: #4e8cff;
  box-shadow: 0 0 0 2px rgba(78, 140, 255, 0.1);
}

/* 日期范围输入样式 */
.date-range {
  display: flex;
  align-items: center;
  gap: 12px;
}

.date-range input {
  flex: 1;
}

.date-range span {
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
}

/* 复选框组样式 */
.checkbox-group {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 8px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: background-color 0.2s ease;
}

.checkbox-item:hover {
  background: #f8fafc;
}

.checkbox-item input[type="checkbox"] {
  width: 16px;
  height: 16px;
  margin: 0;
}

.checkmark {
  font-size: 14px;
  color: #374151;
}

/* 模态框样式优化 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-primary {
  background: linear-gradient(135deg, #4e8cff, #2563eb);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(78, 140, 255, 0.3);
}

.btn-secondary {
  background: #f8fafc;
  color: #6b7280;
  border: 1px solid #e2e8f0;
}

.btn-secondary:hover {
  background: #f1f5f9;
  color: #4e8cff;
  border-color: #cbd5e1;
}
/* ------- 让弹窗 footer 固定在底部，始终可见 ------- */
.modal-content {
  /* 原有 width / max-height 等保持不变，只增加 flex 布局 */
  display: flex;
  flex-direction: column;
}

.modal-body {
  /* 让主体区域自适应并可滚动，避免把 footer 挤出视口 */
  flex: 1 1 auto;
  overflow-y: auto;
}

.modal-footer {
  /* 防止被挤缩 */
  flex-shrink: 0;
}
</style> 