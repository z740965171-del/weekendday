# API 配置更新说明

## ? 更新内容

参考 `virtual_tryon.py` 的配置方式，统一了 API Key 的配置项名称和初始化方式。

## ? 主要修改

### 1. 配置项名称统一

**之前：**
```python
DASHSCOPE_API_KEY = os.getenv('DASHSCOPE_API_KEY')
```

**现在：**
```python
DASHSCOPE_API_KEY = os.getenv('QWEN_API_KEY')
```

**原因：**
- 与项目中其他应用（如 OOTD）保持一致
- 使用更通用的 `QWEN_API_KEY` 命名
- 便于统一管理多个应用的 API Key

### 2. DashScope SDK 初始化

**新增配置：**
```python
if DASHSCOPE_API_KEY:
    dashscope.api_key = DASHSCOPE_API_KEY
    dashscope.base_http_api_url = 'https://dashscope.aliyuncs.com/api/v1'
```

**说明：**
- 设置 API Key
- 明确指定 API 基础 URL
- 确保使用正确的服务端点

### 3. Flask 配置修正

**之前：**
```python
app.config['QWEN_API_KEY'] = os.getenv('QWEN_API_KEY', 'your-secret-key-here')
```

**现在：**
```python
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-here')
```

**原因：**
- `SECRET_KEY` 是 Flask 的标准配置项
- 用于 session 加密和安全功能
- `QWEN_API_KEY` 不应该放在 Flask config 中

## ? 修改的文件

### 1. app.py

**修改位置：**
- 第 18 行：Flask 配置
- 第 19 行：API Key 获取
- 第 22-24 行：DashScope 初始化
- 第 48 行：错误提示信息
- 第 257-260 行：启动时的警告信息

### 2. .env.example

**修改前：**
```env
DASHSCOPE_API_KEY=your_api_key_here
```

**修改后：**
```env
QWEN_API_KEY=your_api_key_here
```

### 3. .env

**修改前：**
```env
DASHSCOPE_API_KEY=your_api_key_here
```

**修改后：**
```env
QWEN_API_KEY=your_api_key_here
```

## ? 配置步骤

### 步骤 1：编辑 .env 文件

打开 `.env` 文件，确保配置如下：

```env
# 通义千问 API Key
# 获取方式：https://dashscope.console.aliyun.com/
QWEN_API_KEY=sk-your-actual-api-key-here

# Flask 密钥（用于 session 加密）
SECRET_KEY=your-secret-key-change-this-in-production
```

### 步骤 2：获取 API Key

1. 访问 https://dashscope.console.aliyun.com/
2. 注册/登录阿里云账号
3. 创建 API Key
4. 复制 Key 到 `.env` 文件中

### 步骤 3：重启应用

```bash
# 停止当前运行的应用（Ctrl+C）
# 重新启动
python app.py
```

### 步骤 4：验证配置

启动时应该看到：
```
API Key configured successfully
Starting server...
Access URL: http://localhost:5000
```

如果未配置，会看到：
```
============================================================
Warning: QWEN_API_KEY not configured
============================================================
Please edit .env file and add your Qwen API Key
Get it from: https://dashscope.console.aliyun.com/
============================================================
```

## ? 配置对比

| 项目 | 修改前 | 修改后 |
|------|--------|--------|
| 环境变量名 | `DASHSCOPE_API_KEY` | `QWEN_API_KEY` |
| Flask 配置 | `app.config['QWEN_API_KEY']` | `app.config['SECRET_KEY']` |
| SDK 初始化 | 仅设置 `api_key` | 设置 `api_key` + `base_http_api_url` |
| 错误提示 | "请配置 DASHSCOPE_API_KEY" | "请配置 QWEN_API_KEY" |

## ? 优势

### 1. 统一性
- 与项目中其他应用（OOTD）配置一致
- 便于维护和迁移
- 减少混淆

### 2. 规范性
- 使用 Flask 标准的 `SECRET_KEY` 配置
- 明确区分应用配置和 API 配置
- 符合最佳实践

### 3. 可靠性
- 明确指定 API 端点 URL
- 避免使用默认值可能带来的问题
- 更容易排查连接问题

## ?? 注意事项

### 1. 环境变量名称变更
如果你之前在系统中设置了 `DASHSCOPE_API_KEY` 环境变量，需要改为 `QWEN_API_KEY`。

### 2. .env 文件不要提交
确保 `.env` 文件在 `.gitignore` 中：
```gitignore
# 环境变量
.env
```

### 3. 生产环境配置
在生产环境中，建议通过系统环境变量或密钥管理服务设置 `QWEN_API_KEY`，而不是使用 `.env` 文件。

## ? 测试验证

### 测试 1：检查配置加载

```python
# 在 Python 控制台中测试
import os
from dotenv import load_dotenv
load_dotenv()
print(os.getenv('QWEN_API_KEY'))
```

应该输出你的 API Key（如果不是 `your_api_key_here`）。

### 测试 2：检查应用启动

```bash
python app.py
```

应该看到 "API Key configured successfully"。

### 测试 3：测试 API 调用

1. 启动应用
2. 访问 http://localhost:5000
3. 选择标签并填写位置
4. 点击"获取推荐"
5. 检查是否能正常返回结果

## ? 相关文档

- [README.md](README.md) - 项目总览
- [QUICKSTART.md](QUICKSTART.md) - 快速启动指南
- [CONFIG_GUIDE.md](CONFIG_GUIDE.md) - 配置详细说明

---

**配置更新完成！** 现在 API 配置更加规范和统一了！?
