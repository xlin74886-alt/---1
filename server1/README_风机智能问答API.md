# 风机智能问答API接口文档

## 1. 接口描述

- **接口地址**：`/api/qa`
- **请求方法**：POST
- **功能说明**：
  提供专业的风机领域智能问答服务。用户提交风电相关问题，系统会自动结合知识库（上传文档内容）、数据库（如员工、文档元数据等）和大模型能力，返回专业、权威的中文答案。
  
  **支持两种对话模式：**
  - `mode = "db"`：仅使用数据库信息进行问答（不引用知识库文档片段）
  - `mode = "all"`（默认）：数据库+知识库，智能引用文档内容
  
  **支持短期记忆：**
  - 通过 `conversation_id` 参数，记忆最近10条问答，实现多轮上下文。
  - 返回结果中会包含 `conversation_id`，前端可复用该ID实现连续对话。

---

## 2. 请求参数

- **Content-Type**：`application/json`
- **请求体参数**：

| 参数名         | 类型   | 是否必填 | 说明           |
|----------------|--------|----------|----------------|
| question       | string | 是       | 用户提问内容   |
| mode           | string | 否       | 对话模式，`db` 仅用数据库，`all` 用数据库+知识库，默认`all` |
| conversation_id| string | 否       | 会话ID，支持短期记忆（建议前端保存并复用）|

**示例：**
```json
{
  "question": "风机齿轮箱温度过高怎么办？",
  "mode": "all",
  "conversation_id": "abc123..."
}
```

---

## 3. 返回结果

### 3.1 成功时

| 字段名         | 类型    | 说明                   |
|----------------|---------|------------------------|
| success        | bool    | 是否成功               |
| answer         | string  | AI生成的专业答案       |
| conversation_id| string  | 当前会话ID（用于记忆） |

**示例：**
```json
{
  "success": true,
  "answer": "针对风机齿轮箱温度过高，建议首先检查润滑油状态和冷却系统是否正常...",
  "conversation_id": "e2f1c7b8a9..."
}
```

### 3.2 失败时

| 字段名   | 类型    | 说明                   |
|----------|---------|------------------------|
| success  | bool    | 是否成功               |
| message  | string  | 错误信息               |

**示例：**
```json
{
  "success": false,
  "message": "问题不能为空"
}
```

---

## 4. 调用示例

### 4.1 Python requests 示例

```python
import requests

url = "http://localhost:5000/api/qa"
# 第一次提问（不带conversation_id）
resp1 = requests.post(url, json={"question": "风机齿轮箱温度过高怎么办？"})
print("首次AI答案:", resp1.json())
conv_id = resp1.json().get("conversation_id")
# 第二次提问（带上conversation_id，实现上下文记忆）
resp2 = requests.post(url, json={"question": "那应该如何预防？", "conversation_id": conv_id})
print("多轮AI答案:", resp2.json())
```

### 4.2 前端（uni-app/Vue等）示例

```js
let convId = null;
// 第一次提问
uni.request({
  url: 'http://localhost:5000/api/qa',
  method: 'POST',
  data: {
    question: '风机齿轮箱温度过高怎么办？'
  },
  success: (res) => {
    convId = res.data.conversation_id;
    console.log('首次AI答案:', res.data.answer)
    // 第二次提问，带上会话ID
    uni.request({
      url: 'http://localhost:5000/api/qa',
      method: 'POST',
      data: {
        question: '那应该如何预防？',
        conversation_id: convId
      },
      success: (res2) => {
        console.log('多轮AI答案:', res2.data.answer)
      }
    })
  }
})
```

---

## 5. 注意事项

1. **参数校验**：`question` 字段不能为空，否则会返回 `success: false` 和错误信息。
2. **mode参数**：
   - `mode = "db"` 只用数据库（适合只查结构化业务数据）
   - `mode = "all"` 用数据库+知识库（适合需要引用文档内容的智能问答）
   - 不传 `mode` 时，默认等同于 `all`
3. **conversation_id参数**：
   - 不传时系统自动分配新ID（新会话）
   - 前端如需多轮记忆，需保存并复用返回的`conversation_id`
   - 只记忆最近10条问答，超出会自动丢弃更早内容
4. **返回内容**：答案为AI生成，已结合知识库和数据库内容，专业性较强，但如需进一步核实可结合实际业务判断。
5. **知识库依赖**：上传的文档内容会自动被抽取并纳入知识库，问答时会优先引用相关文档片段（仅mode=all时）。
6. **数据库依赖**：如问题涉及员工、文档等实体，系统会自动检索数据库相关信息辅助回答。
7. **接口性能**：首次调用可能略慢（模型加载、向量检索等），后续会加速。
8. **安全性**：如需上线，建议增加权限校验、接口限流等措施。
9. **部署端口**：请确保前端请求的地址和端口与后端实际部署一致。

---

## 6. 常见问题

- **Q: 返回“获取回复失败，请稍后重试”？**  
  A: 可能是大模型API或数据库/知识库服务异常，请检查后端日志。

- **Q: 如何让AI引用我上传的文档？**  
  A: 上传文档后，系统会自动抽取内容并入知识库，相关问题会优先引用文档片段并附带链接（仅mode=all时）。

- **Q: 支持多轮对话吗？**  
  A: 支持短期记忆（最近10条问答），前端需保存并复用conversation_id。

---

如需更详细的二次开发说明、接口扩展、前端UI集成等文档，请随时联系开发者！ 