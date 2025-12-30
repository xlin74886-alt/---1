# BB 报表前端接口对接指南

## 1. 概述

本文档详细说明了如何在前端项目中对接 BB 报表管理系统的 API 接口。BB 报表模块提供了完整的报表上传、查询、更新、删除功能。

### 数据库字段结构
- `id`: 唯一标识ID
- `title`: 报表标题
- `url`: 文件的URL地址
- `file_type`: 报告类别（如"功率分析"、"故障预测"）
- `description`: 报表描述
- `created_at`: 创建时间

---

## 2. 基础配置

### 2.1 API 基础配置

```javascript
// 基础配置
const API_BASE_URL = 'http://localhost:5000/api'
const BB_API = {
  // 上传并创建报表
  UPLOAD: `${API_BASE_URL}/bb/upload`,
  // 获取所有报表
  LIST: `${API_BASE_URL}/bb`,
  // 获取单个报表
  DETAIL: (id) => `${API_BASE_URL}/bb/${id}`,
  // 更新报表
  UPDATE: (id) => `${API_BASE_URL}/bb/${id}`,
  // 删除报表
  DELETE: (id) => `${API_BASE_URL}/bb/${id}`
}
```

### 2.2 支持的请求方式

- **GET**: 获取数据
- **POST**: 创建数据（文件上传）
- **PUT**: 更新数据
- **DELETE**: 删除数据

---

## 3. 接口详细说明

### 3.1 上传并创建报表

**接口地址**: `POST /api/bb/upload`

**请求格式**: `multipart/form-data`

**表单字段**:
- `file` (文件，必填): 要上传的报表文件
- `title` (字符串，必填): 报表标题
- `file_type` (字符串，可选): 报告类别，如"功率分析"、"故障预测"
- `description` (字符串，可选): 报表描述

**前端代码示例**:
```javascript
// 使用 FormData 上传文件
async function uploadReport(file, title, fileType, description) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('title', title)
  if (fileType) formData.append('file_type', fileType)
  if (description) formData.append('description', description)

  try {
    const response = await fetch(BB_API.UPLOAD, {
      method: 'POST',
      body: formData
    })
    const result = await response.json()
    
    if (result.success) {
      console.log('报表上传成功：', result.data)
      return result.data
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('上传失败：', error.message)
    throw error
  }
}

// 使用示例
const fileInput = document.getElementById('fileInput')
const titleInput = document.getElementById('titleInput')
const fileTypeSelect = document.getElementById('fileTypeSelect')
const descriptionTextarea = document.getElementById('descriptionTextarea')

document.getElementById('uploadBtn').addEventListener('click', async () => {
  const file = fileInput.files[0]
  const title = titleInput.value
  const fileType = fileTypeSelect.value
  const description = descriptionTextarea.value

  if (!file || !title) {
    alert('请选择文件并填写标题')
    return
  }

  try {
    const report = await uploadReport(file, title, fileType, description)
    alert('报表上传成功！')
    // 刷新报表列表
    loadReportList()
  } catch (error) {
    alert('上传失败：' + error.message)
  }
})
```

**成功响应示例**:
```json
{
  "success": true,
  "message": "报表上传并创建成功",
  "data": {
    "id": 1,
    "title": "2024年第一季度功率分析报告",
    "url": "http://117.72.82.85:8000/wd/bb/20240725_103000_Q1_report.pdf",
    "file_type": "功率分析",
    "description": "详细分析报告。",
    "created_at": "2024-07-25T10:30:00.123456"
  }
}
```

### 3.2 获取所有报表

**接口地址**: `GET /api/bb`

**请求参数**: 无

**前端代码示例**:
```javascript
// 获取所有报表
async function getReportList() {
  try {
    const response = await fetch(BB_API.LIST)
    const result = await response.json()
    
    if (result.success) {
      console.log('报表列表：', result.data)
      return result.data
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('获取报表列表失败：', error.message)
    throw error
  }
}

// 渲染报表列表
function renderReportList(reports) {
  const container = document.getElementById('reportList')
  container.innerHTML = ''

  reports.forEach(report => {
    const reportCard = document.createElement('div')
    reportCard.className = 'report-card'
    reportCard.innerHTML = `
      <h3>${report.title}</h3>
      <p><strong>类别：</strong>${report.file_type || '未分类'}</p>
      <p><strong>描述：</strong>${report.description || '无描述'}</p>
      <p><strong>创建时间：</strong>${new Date(report.created_at).toLocaleString()}</p>
      <div class="actions">
        <button onclick="viewReport(${report.id})">查看</button>
        <button onclick="editReport(${report.id})">编辑</button>
        <button onclick="deleteReport(${report.id})">删除</button>
        <a href="${report.url}" target="_blank">下载</a>
      </div>
    `
    container.appendChild(reportCard)
  })
}

// 页面加载时获取报表列表
async function loadReportList() {
  try {
    const reports = await getReportList()
    renderReportList(reports)
  } catch (error) {
    alert('加载报表列表失败：' + error.message)
  }
}
```

**成功响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "2024年第一季度功率分析报告",
      "url": "http://117.72.82.85:8000/wd/bb/20240725_103000_Q1_report.pdf",
      "file_type": "功率分析",
      "description": "详细分析报告。",
      "created_at": "2024-07-25T10:30:00.123456"
    },
    {
      "id": 2,
      "title": "2024年第二季度故障预测",
      "url": "http://117.72.82.85:8000/wd/bb/20240725_104000_Q2_report.pdf",
      "file_type": "故障预测",
      "description": "预测报告。",
      "created_at": "2024-07-25T10:40:00.123456"
    }
  ]
}
```

### 3.3 获取单个报表详情

**接口地址**: `GET /api/bb/{id}`

**前端代码示例**:
```javascript
// 获取单个报表详情
async function getReportDetail(id) {
  try {
    const response = await fetch(BB_API.DETAIL(id))
    const result = await response.json()
    
    if (result.success) {
      console.log('报表详情：', result.data)
      return result.data
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('获取报表详情失败：', error.message)
    throw error
  }
}

// 查看报表详情
async function viewReport(id) {
  try {
    const report = await getReportDetail(id)
    
    // 显示详情弹窗
    const modal = document.getElementById('detailModal')
    modal.innerHTML = `
      <div class="modal-content">
        <h2>${report.title}</h2>
        <p><strong>类别：</strong>${report.file_type || '未分类'}</p>
        <p><strong>描述：</strong>${report.description || '无描述'}</p>
        <p><strong>创建时间：</strong>${new Date(report.created_at).toLocaleString()}</p>
        <p><strong>文件链接：</strong><a href="${report.url}" target="_blank">${report.url}</a></p>
        <button onclick="closeModal()">关闭</button>
      </div>
    `
    modal.style.display = 'block'
  } catch (error) {
    alert('获取报表详情失败：' + error.message)
  }
}
```

### 3.4 更新报表

**接口地址**: `PUT /api/bb/{id}`

**请求格式**: `application/json`

**前端代码示例**:
```javascript
// 更新报表
async function updateReport(id, data) {
  try {
    const response = await fetch(BB_API.UPDATE(id), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    const result = await response.json()
    
    if (result.success) {
      console.log('报表更新成功：', result.data)
      return result.data
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('更新报表失败：', error.message)
    throw error
  }
}

// 编辑报表
async function editReport(id) {
  try {
    const report = await getReportDetail(id)
    
    // 显示编辑表单
    const modal = document.getElementById('editModal')
    modal.innerHTML = `
      <div class="modal-content">
        <h2>编辑报表</h2>
        <form id="editForm">
          <div>
            <label>标题：</label>
            <input type="text" id="editTitle" value="${report.title}" required>
          </div>
          <div>
            <label>类别：</label>
            <select id="editFileType">
              <option value="">请选择</option>
              <option value="功率分析" ${report.file_type === '功率分析' ? 'selected' : ''}>功率分析</option>
              <option value="故障预测" ${report.file_type === '故障预测' ? 'selected' : ''}>故障预测</option>
            </select>
          </div>
          <div>
            <label>描述：</label>
            <textarea id="editDescription">${report.description || ''}</textarea>
          </div>
          <button type="submit">保存</button>
          <button type="button" onclick="closeModal()">取消</button>
        </form>
      </div>
    `
    modal.style.display = 'block'
    
    // 绑定表单提交事件
    document.getElementById('editForm').addEventListener('submit', async (e) => {
      e.preventDefault()
      
      const updateData = {
        title: document.getElementById('editTitle').value,
        file_type: document.getElementById('editFileType').value,
        description: document.getElementById('editDescription').value
      }
      
      try {
        await updateReport(id, updateData)
        alert('报表更新成功！')
        closeModal()
        loadReportList() // 刷新列表
      } catch (error) {
        alert('更新失败：' + error.message)
      }
    })
  } catch (error) {
    alert('获取报表信息失败：' + error.message)
  }
}
```

**请求体示例**:
```json
{
  "title": "2024年第一季度功率分析报告（修订版）",
  "description": "修订后的详细分析报告。"
}
```

### 3.5 删除报表

**接口地址**: `DELETE /api/bb/{id}`

**前端代码示例**:
```javascript
// 删除报表
async function deleteReport(id) {
  if (!confirm('确定要删除这个报表吗？删除后无法恢复！')) {
    return
  }
  
  try {
    const response = await fetch(BB_API.DELETE(id), {
      method: 'DELETE'
    })
    const result = await response.json()
    
    if (result.success) {
      console.log('报表删除成功')
      alert('报表删除成功！')
      loadReportList() // 刷新列表
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('删除报表失败：', error.message)
    alert('删除失败：' + error.message)
  }
}
```

---

## 4. 完整的前端页面示例

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BB 报表管理系统</title>
    <style>
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .upload-section { margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; }
        .report-card { border: 1px solid #ccc; padding: 15px; margin: 10px 0; }
        .actions button { margin-right: 10px; }
        .modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); }
        .modal-content { background: white; padding: 20px; margin: 10% auto; max-width: 500px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>BB 报表管理系统</h1>
        
        <!-- 上传区域 -->
        <div class="upload-section">
            <h2>上传新报表</h2>
            <form id="uploadForm">
                <div>
                    <label>选择文件：</label>
                    <input type="file" id="fileInput" required>
                </div>
                <div>
                    <label>报表标题：</label>
                    <input type="text" id="titleInput" required>
                </div>
                <div>
                    <label>报告类别：</label>
                    <select id="fileTypeSelect">
                        <option value="">请选择</option>
                        <option value="功率分析">功率分析</option>
                        <option value="故障预测">故障预测</option>
                    </select>
                </div>
                <div>
                    <label>报表描述：</label>
                    <textarea id="descriptionTextarea"></textarea>
                </div>
                <button type="submit">上传报表</button>
            </form>
        </div>
        
        <!-- 报表列表 -->
        <div>
            <h2>报表列表</h2>
            <button onclick="loadReportList()">刷新列表</button>
            <div id="reportList"></div>
        </div>
    </div>
    
    <!-- 弹窗 -->
    <div id="detailModal" class="modal"></div>
    <div id="editModal" class="modal"></div>
    
    <script>
        // 基础配置
        const API_BASE_URL = 'http://localhost:5000/api'
        const BB_API = {
          UPLOAD: `${API_BASE_URL}/bb/upload`,
          LIST: `${API_BASE_URL}/bb`,
          DETAIL: (id) => `${API_BASE_URL}/bb/${id}`,
          UPDATE: (id) => `${API_BASE_URL}/bb/${id}`,
          DELETE: (id) => `${API_BASE_URL}/bb/${id}`
        }
        
        // 这里放入上面的所有 JavaScript 函数
        // uploadReport, getReportList, renderReportList, loadReportList, 
        // getReportDetail, viewReport, updateReport, editReport, deleteReport
        
        // 页面加载完成后自动加载报表列表
        document.addEventListener('DOMContentLoaded', () => {
            loadReportList()
            
            // 绑定上传表单事件
            document.getElementById('uploadForm').addEventListener('submit', async (e) => {
                e.preventDefault()
                
                const file = document.getElementById('fileInput').files[0]
                const title = document.getElementById('titleInput').value
                const fileType = document.getElementById('fileTypeSelect').value
                const description = document.getElementById('descriptionTextarea').value

                if (!file || !title) {
                    alert('请选择文件并填写标题')
                    return
                }

                try {
                    await uploadReport(file, title, fileType, description)
                    alert('报表上传成功！')
                    document.getElementById('uploadForm').reset()
                    loadReportList()
                } catch (error) {
                    alert('上传失败：' + error.message)
                }
            })
        })
        
        function closeModal() {
            document.getElementById('detailModal').style.display = 'none'
            document.getElementById('editModal').style.display = 'none'
        }
    </script>
</body>
</html>
```

---

## 5. 注意事项

### 5.1 重要提醒

1. **文件上传格式**: 必须使用 `FormData` 格式，不能使用 JSON
2. **字段名称**: 严格按照后端接口的字段名，不要随意修改
3. **错误处理**: 所有接口调用都要做好错误处理
4. **用户体验**: 上传大文件时建议显示进度条
5. **数据验证**: 前端也要做基本的表单验证

### 5.2 常见问题

1. **CORS 跨域问题**: 确保后端已正确配置 CORS
2. **文件大小限制**: 默认最大 50MB
3. **支持的文件类型**: txt, pdf, png, jpg, jpeg, gif, doc, docx, xls, xlsx, ppt, pptx, zip, rar, 7z, md, csv

### 5.3 开发建议

1. **使用现代框架**: 建议使用 Vue.js、React 或 Angular 等现代前端框架
2. **状态管理**: 对于复杂应用，建议使用 Vuex 或 Redux 等状态管理工具
3. **UI 组件库**: 可以使用 Element UI、Ant Design 等 UI 组件库提升开发效率
4. **错误监控**: 建议集成错误监控工具，如 Sentry

---

## 6. 更新日志

- **v1.0.0** (2024-07-18): 初始版本，包含基础的增删改查功能
- 支持文件上传到云服务器
- 支持报表元数据管理
- 提供完整的 RESTful API 接口

---

如有问题，请联系后端开发团队或查看后端 API 文档。 