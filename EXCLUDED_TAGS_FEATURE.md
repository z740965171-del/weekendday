# 排斥标签功能说明

## ? 功能概述

新增了**双击标签设置为排斥标签**的功能，用户可以明确告诉AI哪些活动特征是自己绝对不接受的。

## ? 主要特性

### 1. 双击设置排斥
- **单击**：选择兴趣标签（紫色）
- **双击**：设置为排斥标签（红色删除线）
- **再次单击/双击**：取消选择或取消排斥

### 2. 视觉区分
| 状态 | 颜色 | 样式 | 说明 |
|------|------|------|------|
| 未选择 | 白色背景 | 灰色边框 | 默认状态 |
| 已选择 | 紫色渐变 | 无边框 | 感兴趣的标签 |
| 已排斥 | 红色渐变 | 删除线 | 绝对不接受的标签 |

### 3. 智能交互
- 如果标签已经是选中状态，双击会先取消选中，再设置为排斥
- 如果标签已经是排斥状态，单击会取消排斥
- 排斥标签和选中状态互斥，不能同时存在

## ? 使用流程

### 步骤 1：选择兴趣标签（单击）
```
例如：单击 "阅读"、"咖啡"、"摄影"
→ 这些标签变成紫色
```

### 步骤 2：设置排斥标签（双击）
```
例如：双击 "人多拥挤"、"剧烈运动"、"户外暴晒"
→ 这些标签变成红色带删除线
```

### 步骤 3：获取推荐
点击"获取推荐"按钮，AI会：
- ? 优先推荐符合兴趣标签的活动
- ? 严格避开所有排斥标签
- ? 在匹配理由中用自然语言解释

## ? 技术实现

### 前端 JavaScript

#### 1. 全局变量
```javascript
let selectedTags = [];   // 选中的标签
let excludedTags = [];   // 排斥的标签
```

#### 2. 单击事件
```javascript
btn.addEventListener('click', () => {
    const tag = btn.dataset.tag;
    
    // 如果已经是排斥标签，先移除排斥状态
    if (btn.classList.contains('excluded')) {
        excludedTags = excludedTags.filter(t => t !== tag);
        btn.classList.remove('excluded');
        return;
    }
    
    // 正常的选中/取消逻辑
    if (selectedTags.includes(tag)) {
        selectedTags = selectedTags.filter(t => t !== tag);
        btn.classList.remove('selected');
    } else {
        selectedTags.push(tag);
        btn.classList.add('selected');
    }
});
```

#### 3. 双击事件
```javascript
btn.addEventListener('dblclick', (e) => {
    e.preventDefault();
    const tag = btn.dataset.tag;
    
    // 如果已经是选中状态，先取消选中
    if (btn.classList.contains('selected')) {
        selectedTags = selectedTags.filter(t => t !== tag);
        btn.classList.remove('selected');
    }
    
    // 切换排斥状态
    if (excludedTags.includes(tag)) {
        excludedTags = excludedTags.filter(t => t !== tag);
        btn.classList.remove('excluded');
    } else {
        excludedTags.push(tag);
        btn.classList.add('excluded');
    }
});
```

#### 4. 发送请求
```javascript
const response = await fetch('/api/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        tags: selectedTags,
        excluded_tags: excludedTags,  // 新增
        budget: budget,
        location: location,
        preferences: preferences
    })
});
```

### 后端 Python

#### 1. 接收排斥标签
```python
@app.route('/api/recommend', methods=['POST'])
def recommend():
    data = request.json
    
    tags = data.get('tags', [])
    excluded_tags = data.get('excluded_tags', [])  # 获取排斥标签
    budget = data.get('budget', '不限')
    location = data.get('location', '')
    preferences = data.get('preferences', '')
    
    # 调用 Qwen API
    result = call_qwen_api(tags, excluded_tags, budget, location, preferences)
```

#### 2. 构建提示词
```python
【排斥/厌恶标签】
- **绝对不接受的活动特征**：{', '.join(excluded_tags) if excluded_tags else '无特别说明'}
```

#### 3. AI 输出要求
```
3. 所有推荐必须：
   - 严格符合体能强度
   - **严格避开所有排斥标签**
   - 现实可执行，不虚空
   
4. **重要输出规范**：
   - 在【匹配理由】中，**严禁**直接出现英文标签代码
   - 必须将标签转化为**自然、流畅的中文描述**
```

### CSS 样式

```css
.tag-btn.excluded {
    background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
    color: white;
    border-color: transparent;
    text-decoration: line-through;  /* 删除线 */
    opacity: 0.85;
}

.hint {
    background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
    padding: 12px 18px;
    border-radius: 8px;
    margin-bottom: 25px;
    color: #667eea;
    font-size: 0.95em;
    border-left: 4px solid #667eea;
}
```

## ? 使用示例

### 示例 1：文艺青年
```
? 兴趣标签（单击）：
- interest:reading（阅读）
- interest:coffee-dessert（咖啡/甜品）
- interest:exhibition（展览）

? 排斥标签（双击）：
- social:large-group（10人以上活动）
- scene:no-sun（拒绝户外暴晒）
- fitness:excellent（优秀体能）

AI 推荐方向：
- 独立书店阅读 + 手冲咖啡体验
- 文学主题展览
- 小型读书会（2-4人）
```

### 示例 2：运动达人
```
? 兴趣标签（单击）：
- interest:hiking（轻徒步）
- interest:cycling（骑行）
- interest:photography（摄影）

? 排斥标签（双击）：
- scene:indoor-preferred（优先室内）
- personality:very-introverted（极度内向）
- interest:script-murder（剧本杀）

AI 推荐方向：
- 郊野公园徒步 + 风光摄影
- 城市绿道骑行
- 登山俱乐部活动
```

### 示例 3：社交达人
```
? 兴趣标签（单击）：
- interest:board-games（桌游）
- interest:party（轰趴）
- interest:food-exploration（探店）

? 排斥标签（双击）：
- social:solo（只单人）
- scene:quiet-env（喜欢安静环境）
- interest:meditation（冥想/放松）

AI 推荐方向：
- 桌游吧聚会
- 主题轰趴派对
- 美食探店小组
```

## ? 视觉效果

### 标签状态变化

**默认状态：**
```
┌──────────┐
│  阅读     │  ← 白色背景，灰色边框
└──────────┘
```

**单击后（选中）：**
```
┌──────────┐
│  阅读     │  ← 紫色渐变背景，白色文字
└──────────┘
```

**双击后（排斥）：**
```
┌──────────┐
│ ~~阅读~~  │  ← 红色渐变背景，删除线
└──────────┘
```

## ? 控制台调试信息

打开浏览器控制台（F12），可以看到：

```javascript
选中的标签: ['age:23-28', 'interest:reading', 'interest:coffee']
选中数量: 3
排斥标签: ['social:large-group', 'scene:no-sun']
排斥数量: 2
开始请求API...
发送请求到 /api/recommend
收到响应，状态码: 200
响应数据: {...}
```

## ?? 注意事项

### 1. 互斥关系
- 一个标签不能同时是"选中"和"排斥"状态
- 双击时会自动处理冲突

### 2. 最少选择
- 至少需要选择 1 个兴趣标签
- 排斥标签可选，不是必填

### 3. 提示词优化
- AI 会将排斥标签转化为自然语言
- 不会在输出中出现 `social:large-group` 这样的代码
- 而是说"避免大型团体活动"

### 4. 历史记录
- 排斥标签也会保存到历史记录中
- 可以查看之前的排斥偏好

## ? 优势

### 1. 更精准的推荐
- AI 明确知道用户不喜欢什么
- 避免推荐用户排斥的活动类型

### 2. 提升用户体验
- 减少不相关的推荐
- 节省用户筛选时间

### 3. 灵活控制
- 可以随时添加/取消排斥标签
- 单击和双击操作简单直观

### 4. 视觉清晰
- 紫色 = 喜欢
- 红色删除线 = 讨厌
- 一目了然

## ? 移动端适配

在移动设备上：
- 单击：选择标签
- 长按（模拟双击）：设置为排斥标签
- 或者快速点击两次

## ? 未来扩展

可以考虑的功能：
1. **排斥强度分级**：轻微不喜欢 vs 绝对不接受
2. **智能推荐排斥**：根据用户历史自动建议排斥标签
3. **排斥原因记录**：让用户说明为什么排斥某个标签
4. **临时排斥**：仅本次推荐有效，不保存到历史

---

**功能完成！** 现在可以通过双击标签来设置排斥项了！?
