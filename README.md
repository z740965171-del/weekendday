# 周末活动推荐系统

一个基于 AI 的智能周末活动推荐网页应用，根据你的兴趣标签、预算和位置，为你推荐个性化的周末活动方案。

## ? 功能特点

- ? **智能标签选择**：支持多选兴趣标签（运动、美食、文化、户外等）
- ? **预算筛选**：可设置不同预算范围
- ? **位置感知**：根据所在城市/区域推荐附近活动
- ? **AI 驱动**：使用通义千问 API 生成个性化推荐
- ? **详细方案**：每个推荐包含时间、内容、费用、准备事项等
- ? **历史记录**：自动保存查询历史，方便回顾
- ? **响应式设计**：支持手机、平板、电脑访问

## ? 快速开始

### 1. 环境准备

确保已安装 Python 3.8+ 

### 2. 安装依赖

```bash
cd WeekendActivity
pip install -r requirements.txt
```

### 3. 配置 API Key

复制环境变量模板文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的通义千问 API Key：

```
DASHSCOPE_API_KEY=your_actual_api_key_here
SECRET_KEY=your-secret-key-here
```

**获取 API Key：**
- 访问 [阿里云 DashScope 控制台](https://dashscope.console.aliyun.com/)
- 注册/登录后创建 API Key
- 新用户有免费额度可用

### 4. 运行应用

```bash
python app.py
```

应用将在 `http://localhost:5000` 启动

### 5. 访问网页

打开浏览器访问：`http://localhost:5000`

## ? 使用说明

1. **选择兴趣标签**：点击你感兴趣的标签（可多选）
2. **设置预算**：选择合适的预算范围
3. **输入位置**：填写你所在的城市或区域
4. **其他偏好**（可选）：填写特殊要求，如"室内活动"、"适合一个人"等
5. **获取推荐**：点击按钮，等待 AI 生成推荐方案
6. **查看历史**：展开历史记录可查看之前的推荐

## ?? 技术架构

### 前端
- HTML5 + CSS3 + JavaScript（原生）
- 响应式设计，支持多设备
- 本地存储历史记录

### 后端
- Python Flask Web 框架
- 通义千问 API（qwen-plus 模型）
- JSON 文件存储历史数据

### 部署方案

#### 本地运行（开发阶段）
```bash
python app.py
```

#### 阿里云部署（生产环境）

**方案一：ECS 云服务器**
1. 购买阿里云 ECS 实例（最低配置即可）
2. 安装 Python 和依赖
3. 上传代码
4. 使用 Gunicorn + Nginx 部署

**方案二：函数计算 FC（推荐，成本更低）**
1. 创建函数计算应用
2. 配置 HTTP 触发器
3. 部署 Flask 应用
4. 按实际调用量付费，无流量时不收费

**方案三：容器服务**
1. 创建 Dockerfile
2. 推送到阿里云容器镜像服务
3. 部署到容器服务或 Serverless Kubernetes

## ? 项目结构

```
WeekendActivity/
├── app.py                 # Flask 主应用
├── requirements.txt       # Python 依赖
├── .env.example          # 环境变量模板
├── .gitignore            # Git 忽略文件
├── templates/
│   └── index.html        # 前端页面
├── static/
│   ├── style.css         # 样式文件
│   └── script.js         # 前端脚本
└── user_history.json     # 历史记录（自动生成）
```

## ? 自定义配置

### 修改推荐数量
在 `app.py` 的提示词中修改："推荐3个具体可行的周末活动方案"

### 添加新标签
在 `templates/index.html` 的 tags-container 中添加新的按钮：
```html
<button class="tag-btn" data-tag="新标签">? 新标签</button>
```

### 更换 AI 模型
在 `app.py` 中修改 model 参数：
```python
model='qwen-plus'  # 可改为 qwen-turbo, qwen-max 等
```

## ? 优化建议

1. **缓存机制**：对相同条件的请求增加缓存，减少 API 调用
2. **用户系统**：添加用户登录，云端同步历史记录
3. **活动收藏**：允许用户收藏喜欢的推荐
4. **分享功能**：支持将推荐分享给朋友
5. **地图集成**：接入高德地图显示活动地点
6. **评价系统**：用户对推荐进行评分，优化算法

## ? API 说明

### 获取推荐
- **URL**: `/api/recommend`
- **Method**: POST
- **Body**:
```json
{
  "tags": ["运动健身", "自然户外"],
  "budget": "100-300元",
  "location": "北京市朝阳区",
  "preferences": "希望是户外活动"
}
```

### 获取历史记录
- **URL**: `/api/history`
- **Method**: GET

### 删除历史记录
- **URL**: `/api/history/<index>`
- **Method**: DELETE

## ?? 注意事项

1. **API 费用**：通义千问 API 有免费额度，超出后按量计费
2. **响应时间**：AI 生成需要 5-15 秒，请耐心等待
3. **数据安全**：`.env` 文件不要提交到 Git
4. **隐私保护**：位置信息仅用于推荐，不会分享给第三方

## ? 贡献欢迎

欢迎提交 Issue 和 Pull Request！

## ? 许可证

MIT License

---

**享受你的周末时光！** ?
