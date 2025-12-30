# 🧠 基于现有系统的AI知识库架构图

> **版本**: v1.0  
> **更新时间**: 2025年1月20日  
> **基于系统**: 风力发电机智能监控与维护系统  
> **技术整合**: Flask + MySQL + 现有AI模型 + 向量知识库

## 📐 整合架构总览

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                            🎯 Vue.js前端展示层 (现有)                                    │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│  实时仪表盘  │  告警管理  │  人员管理  │  维护工单  │  🆕智能问答  │  🆕知识检索        │
└─────────────────┬───────────────────────────────────────────────────────────────────────┘
                  │ HTTP/WebSocket (现有通信)
                  ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                          🚀 Flask API网关层 (扩展)                                       │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│  现有路由管理  │  身份验证  │  跨域处理  │  🆕知识库API  │  🆕向量检索API  │  日志记录   │
└─────────────────┬───────────────────────────────────────────────────────────────────────┘
                  │ RESTful API (扩展现有)
                  ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                    🧠 AI算法服务层 (现有+新增)                                           │
├─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┤
│ 🔧 故障诊断     │ 🔋 寿命预测     │ ⚡ 功率预测     │ 🔍 图像检测     │ 🆕智能知识问答  │
│ (现有CNN)       │ (现有LSTM)      │ (现有RF)        │ (现有YOLO)      │                 │
│                 │                 │                 │                 │                 │
│ 轴承故障识别    │ RUL剩余寿命     │ 功率输出预测    │ 设备异常检测    │ RAG问答系统     │
│ >95%准确率      │ >90%准确率      │ 96.7%准确率     │ >85% mAP       │ 知识检索+生成   │
│                 │                 │                 │                 │                 │
│ POST /predict   │ POST /predict   │ POST /predict   │ POST /detect    │ POST /ask       │
│ GET /health     │ GET /health     │ GET /health     │ GET /health     │ GET /search     │
└─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┘
                  │                 │                 │                 │
                  ▼                 ▼                 ▼                 ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                        🔧 知识处理中间件层 (新增)                                        │
├─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┤
│   📄文档处理器  │  🎯向量化引擎   │  🔍检索引擎     │  💭对话管理器   │  🤖LLM调用器    │
│                 │                 │                 │                 │                 │
│ • PDF/Word解析  │ • 文本Embedding │ • 向量相似度    │ • 会话历史      │ • OpenAI API    │
│ • 内容分块      │ • BGE-M3模型    │ • 混合检索      │ • 上下文管理    │ • 本地大模型    │
│ • 元数据提取    │ • 批量向量化    │ • 结果排序      │ • 多轮对话      │ • 提示工程      │
│ • OCR识别       │ • 增量更新      │ • 语义搜索      │ • 个性化配置    │ • 结果生成      │
│                 │                 │                 │                 │                 │
│ • python-docx   │ • SentenceT     │ • FAISS本地     │ • Flask-Session │ • MCP集成       │
│ • PyPDF2        │ • HuggingFace   │ • 余弦相似度    │ • Redis存储     │ • ask_qa现有    │
│ • 现有upload    │ • OpenAI API    │ • BM25文本      │ • 线程安全      │ • 流式输出      │
└─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┘
                  │                 │                 │                 │
                  ▼                 ▼                 ▼                 ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                      📊 数据存储层 (现有+扩展)                                           │
├─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┤
│ 💾 MySQL业务库  │ 🗃️ 向量数据库   │ 📁 文档存储     │ 🧠 模型文件     │ ⚡ Redis缓存    │
│ (现有数据库)    │ (新增)          │ (扩展现有)      │ (现有)          │ (现有)          │
│                 │                 │                 │                 │                 │
│ • 风机信息      │ • 文档向量      │ • 技术文档      │ • fault_cnn_    │ • 向量缓存      │
│ • 员工管理      │ • 知识片段      │ • 维修手册      │   model.pth     │ • 查询历史      │
│ • 告警记录      │ • 元数据映射    │ • 操作指南      │ • best.pt       │ • 会话状态      │
│ • 工单管理      │ • 向量索引      │ • 故障案例      │ • model_*.pkl   │ • 计算结果      │
│ • 维护历史      │ • 相似度缓存    │ • 培训资料      │ • lifespan_     │ • 热点数据      │
│ • 🆕知识库元数据│ • 🆕检索记录    │ • 🆕上传文件    │   model.pth     │                 │
│                 │                 │                 │                 │                 │
│ 复用现有连接    │ • FAISS         │ • 本地文件      │ • 现有模型管理  │ • 现有Redis     │
│ SQLAlchemy ORM  │ • Chroma        │ • 云端存储      │ • 版本控制      │ • 连接池复用    │
│ PyMySQL驱动     │ • Qdrant        │ • Document表    │ • 热加载        │ • 集群支持      │
└─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┘
                  │                 │                 │                 │
                  ▼                 ▼                 ▼                 ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                        🌐 基础设施层 (复用现有)                                          │
├─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┤
│ 🖥️ 计算资源     │ 📡 网络通信     │ 🔒 安全防护     │ 📋 日志审计     │ 🔄 备份恢复     │
│ (现有)          │ (现有)          │ (现有)          │ (现有)          │ (现有)          │
│                 │                 │                 │                 │                 │
│ • 现有CPU/GPU   │ • HTTP/HTTPS    │ • 现有身份认证  │ • 现有操作日志  │ • 现有数据备份  │
│ • 内存管理      │ • WebSocket     │ • 权限控制      │ • 错误日志      │ • 向量索引备份  │
│ • 存储空间      │ • 负载均衡      │ • 数据加密      │ • 🆕知识库日志  │ • 知识库备份    │
│ • 现有容器化    │ • 服务发现      │ • 防火墙        │ • 检索性能日志  │ • 版本回滚      │
└─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┘
```

## 🔄 知识库数据流架构

```
                          📥 风电领域知识源
                                 │
        ┌────────────────────────┼────────────────────────┐
        │                        │                        │
        ▼                        ▼                        ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ 🔧 技术文档  │    │ 📊 运维数据  │    │ 🧠 专家知识  │
│              │    │              │    │              │
│• 设备手册    │    │• 告警历史    │    │• 故障案例    │
│• 维修指南    │    │• 维修记录    │    │• 解决方案    │
│• 操作规程    │    │• 巡检数据    │    │• 经验总结    │
│• 技术标准    │    │• 性能数据    │    │• 培训资料    │
│• 现有Document│    │• 现有MySQL   │    │• 手动录入    │
└──────────────┘    └──────────────┘    └──────────────┘
        │                        │                        │
        └────────────────────────┼────────────────────────┘
                                 ▼
                    ┌─────────────────────────┐
                    │  📝 现有文档处理系统    │
                    │  (扩展现有upload)       │
                    │                         │
                    │• 复用document_upload_bp │
                    │• 扩展Document模型       │
                    │• 格式识别与转换         │
                    │• 文本提取与清洗         │
                    │• 元数据提取             │
                    └─────────────────────────┘
                                 ▼
                    ┌─────────────────────────┐
                    │  ✂️ 智能分块处理        │
                    │  (新增中间件)           │
                    │                         │
                    │• 语义分块               │
                    │• 固定长度分块           │
                    │• 重叠滑窗分块           │
                    │• 基于现有AI模型优化     │
                    │• 风电专业术语识别       │
                    └─────────────────────────┘
                                 ▼
                    ┌─────────────────────────┐
                    │  🎯 向量化引擎          │
                    │  (新增向量化服务)       │
                    │                         │
                    │• BGE-M3中文优化         │
                    │• 批量向量化             │
                    │• 增量更新机制           │
                    │• GPU加速支持            │
                    │• 与现有AI模型协同       │
                    └─────────────────────────┘
                                 ▼
        ┌────────────────────────┼────────────────────────┐
        │                        │                        │
        ▼                        ▼                        ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ 🗃️ FAISS向量│    │ 📚 MySQL元数据│    │ 📁 文件存储  │
│   索引库     │    │   关联表     │    │   (现有)     │
│              │    │              │    │              │
│• 高维向量    │    │• 文档ID映射  │    │• 原始文档    │
│• 快速检索    │    │• 分块信息    │    │• 处理后文档  │
│• 本地部署    │    │• 向量ID对应  │    │• 上传记录    │
│• 增量更新    │    │• 复用现有表  │    │• Document表  │
│• 持久化存储  │    │• 扩展字段    │    │• 文件管理    │
└──────────────┘    └──────────────┘    └──────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────┐
│                 🔍 智能检索引擎 (新增核心)                   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 用户问题 → 查询理解 → 向量检索 → 结果排序 → 上下文构建     │
│    ↓         ↓         ↓         ↓         ↓               │
│ 意图识别 → 查询扩展 → 相似度计算 → 混合检索 → RAG生成      │
│                                                             │
│ • 整合现有ask_wind_turbine_qa功能                          │
│ • 利用现有MCP.simple_chat模块                              │
│ • 扩展为完整RAG系统                                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │  🤖 智能问答系统        │
                    │  (扩展现有MCP)          │
                    │                         │
                    │• RAG增强生成            │
                    │• 多轮对话               │
                    │• 上下文理解             │
                    │• 专业术语解释           │
                    │• 故障诊断建议           │
                    │• 与现有AI模型联动       │
                    └─────────────────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │  📱 前端界面集成        │
                    │  (扩展现有Vue.js)       │
                    │                         │
                    │• 知识库检索界面         │
                    │• 智能问答对话框         │
                    │• 文档管理界面           │
                    │• 与现有模块整合         │
                    │• 统一用户体验           │
                    └─────────────────────────┘
```

## 🛠️ 技术整合方案

### 📦 新增Python依赖
```python
# 在现有requirements.txt基础上新增:
sentence-transformers>=2.2.2    # 文本向量化
faiss-cpu>=1.7.4               # 向量相似度检索
langchain>=0.1.0               # RAG框架支持
python-docx>=0.8.11            # Word文档处理
PyPDF2>=3.0.1                 # PDF文档处理
jieba>=0.42.1                  # 中文分词
beautifulsoup4>=4.12.0         # HTML处理
tiktoken>=0.5.0                # Token计数

# 已有依赖复用:
# Flask, SQLAlchemy, PyMySQL, Redis等
```

### 🗄️ 数据库表扩展
```sql
-- 扩展现有Document表
ALTER TABLE Document ADD COLUMN kb_status ENUM('pending', 'processed', 'failed') DEFAULT 'pending';
ALTER TABLE Document ADD COLUMN chunk_count INT DEFAULT 0;
ALTER TABLE Document ADD COLUMN vector_count INT DEFAULT 0;
ALTER TABLE Document ADD COLUMN kb_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- 新增知识库元数据表
CREATE TABLE knowledge_chunks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    document_id INT,
    chunk_index INT,
    content TEXT,
    content_hash VARCHAR(64),
    vector_id VARCHAR(50),
    token_count INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES Document(document_id),
    INDEX idx_document_chunk (document_id, chunk_index),
    INDEX idx_hash (content_hash)
);

-- 新增检索记录表
CREATE TABLE search_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_query TEXT,
    retrieved_chunks JSON,
    response_time_ms INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at)
);
```

### 🔧 Flask路由扩展
```python
# 新增知识库路由 (knowledge_base_routes.py)
@knowledge_base_bp.route('/upload-and-process', methods=['POST'])
def upload_and_process_document():
    """上传文档并处理为向量"""
    pass

@knowledge_base_bp.route('/search', methods=['POST'])  
def semantic_search():
    """语义搜索接口"""
    pass

@knowledge_base_bp.route('/ask', methods=['POST'])
def intelligent_qa():
    """智能问答接口 (扩展现有ask_wind_turbine_qa)"""
    pass

# 在app.py中注册
from routes.knowledge_base_routes import knowledge_base_bp
app.register_blueprint(knowledge_base_bp, url_prefix='/api/kb')
```

## 🎯 核心功能实现

### 📄 文档处理流水线
```python
class DocumentProcessor:
    """扩展现有Document处理"""
    
    def __init__(self):
        self.db = db  # 复用现有数据库连接
        
    def process_document(self, document_id):
        """处理上传的文档"""
        # 1. 从现有Document表获取文件
        # 2. 解析文档内容
        # 3. 智能分块
        # 4. 向量化
        # 5. 存储到FAISS + MySQL
        pass
```

### 🔍 检索引擎整合
```python
class HybridRetriever:
    """混合检索引擎"""
    
    def __init__(self):
        self.faiss_index = faiss.read_index("knowledge_base.index")
        self.db = db  # 复用现有数据库
        self.redis = redis  # 复用现有Redis
        
    def search(self, query, top_k=5):
        """混合检索:向量+关键词"""
        # 1. 向量相似度检索
        # 2. 传统关键词检索  
        # 3. 结果融合排序
        # 4. 缓存热门查询
        pass
```

### 🤖 RAG问答系统
```python  
class WindTurbineRAG:
    """风电专业RAG问答 (扩展现有MCP)"""
    
    def __init__(self):
        self.retriever = HybridRetriever()
        # 复用现有ask_wind_turbine_qa逻辑
        
    def ask(self, question, conversation_id=None):
        """RAG增强问答"""
        # 1. 知识检索
        # 2. 上下文构建
        # 3. LLM生成 (集成现有MCP)
        # 4. 结果后处理
        pass
```

## 🚀 部署架构

### 🐳 容器化部署 (扩展现有)
```yaml
# docker-compose.yml 扩展
version: '3.8'
services:
  # 现有服务保持不变
  backend:
    # 现有Flask应用
    volumes:
      - ./knowledge_base:/app/knowledge_base  # 新增知识库目录
    environment:
      - KNOWLEDGE_BASE_ENABLED=true
      
  # 新增向量数据库服务
  vector-db:
    image: milvus/milvus:v2.3.0
    # 或使用本地FAISS (无需额外服务)
    
  # 复用现有MySQL和Redis
  mysql:
    # 现有MySQL配置
  redis:
    # 现有Redis配置
```

### 📊 性能监控整合
```python
# 扩展现有监控
@app.route('/api/health')  
def health_check():
    """扩展现有健康检查"""
    health_status = {
        # 现有检查项...
        "knowledge_base": {
            "vector_count": get_vector_count(),
            "index_size": get_index_size(),
            "last_update": get_last_update_time()
        }
    }
    return jsonify(health_status)
```

## 💡 集成优势

### ✅ 复用现有资源
- **数据库**: 扩展现有MySQL，无需额外数据库
- **缓存**: 复用Redis连接池和集群
- **文档**: 扩展现有Document表和上传功能
- **认证**: 使用现有用户认证和权限系统
- **日志**: 集成现有日志系统
- **监控**: 扩展现有健康检查和性能监控

### 🎯 业务场景整合
- **故障诊断**: 知识库提供故障案例和解决方案
- **维修工单**: 自动关联相关技术文档和历史案例
- **告警处理**: 智能推荐处理方案和专家经验
- **员工培训**: 提供技术资料检索和问答
- **专家系统**: 结合现有AI模型提供综合诊断建议

### 🔧 技术协同
- **AI模型**: 与现有4个AI模型协同工作
- **数据流**: 利用现有传感器数据丰富知识库
- **接口**: 统一的API设计和错误处理
- **部署**: 集成到现有Docker容器化方案

这个架构充分利用了您现有的技术栈和业务逻辑，最小化开发成本的同时最大化功能价值！ 