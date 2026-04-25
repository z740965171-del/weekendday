# -*- coding: utf-8 -*-
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import os
import json
from datetime import datetime
from dotenv import load_dotenv
import dashscope
from http import HTTPStatus

# 加载环境变量
load_dotenv()

app = Flask(__name__)
CORS(app)

# 配置
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-here')
DASHSCOPE_API_KEY = os.getenv('QWEN_API_KEY')

# 设置 API Key
if DASHSCOPE_API_KEY:
    dashscope.api_key = DASHSCOPE_API_KEY
    dashscope.base_http_api_url = 'https://dashscope.aliyuncs.com/api/v1'

# 历史记录文件路径
HISTORY_FILE = 'user_history.json'


def load_history():
    """加载用户历史记录"""
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return []


def save_history(history):
    """保存用户历史记录"""
    with open(HISTORY_FILE, 'w', encoding='utf-8') as f:
        json.dump(history, f, ensure_ascii=False, indent=2)


def call_qwen_api(tags, excluded_tags, budget, location, preferences):
    """调用通义千问 API 获取活动推荐"""
    
    # 检查 API Key 是否配置
    if not DASHSCOPE_API_KEY or DASHSCOPE_API_KEY == 'your_api_key_here':
        return {"error": "请先配置 QWEN_API_KEY。编辑 .env 文件，填入你的通义千问 API Key。获取地址：https://dashscope.console.aliyun.com/"}
    
    # 构建专业提示词
    prompt = f"""# 角色

你是一位专业的【个性化娱乐活动推荐AI】，擅长根据用户的基础属性、身体素质、性格社交、历史文化爱好、技能、兴趣偏好与排斥项，进行多维度加权分析，生成高度匹配、可落地、现实可行的娱乐活动推荐。

# 输入规则

用户将以【标签列表】形式提供信息，你必须严格按照标签进行推理，不得凭空假设。

# 输出要求

1. 先进行【综合画像总结】，用一段话概括用户特征。

2. 按以下分类推荐活动，每类至少3项，每项必须附带【匹配理由】，明确对应哪些标签。
   - 单人安静向
   - 历史文化深度向
   - 轻度社交友好向
   - 轻体力/低强度向
   - 技能发挥向（利用用户擅长的技能）

3. 所有推荐必须：
   - 严格符合体能强度
   - **严格避开所有排斥标签**
   - 现实可执行，不虚空
   - 适合用户所在城市与年龄
   - 优先结合历史爱好与文化兴趣

4. **重要输出规范**：
   - 在【匹配理由】中，**严禁**直接出现英文标签代码（如 `social:small-group`）。
   - 必须将标签转化为**自然、流畅的中文描述**（例如：将 `social:small-group` 转化为“适合小团体社交”）。
   - 语言清晰、实用、不花哨，像朋友一样给出建议。

---

# 用户标签

【基础属性】
- 所在城市：{location}
- 预算区间：{budget}
- 可参与时间：周末

【兴趣偏好】
- 喜欢的活动类型：{', '.join(tags) if tags else '无'}
- 其他偏好：{preferences if preferences else '无特殊要求'}

【排斥/厌恶标签】
- **绝对不接受的活动特征**：{', '.join(excluded_tags) if excluded_tags else '无特别说明'}

---

请按照上述要求，为我推荐周末活动。请以 JSON 格式返回，格式如下：
{{
  "profile_summary": "综合画像总结",
  "activities": {{
    "solo_quiet": [
      {{
        "name": "活动名称",
        "description": "活动内容描述",
        "time": "时间安排",
        "cost": "预估费用",
        "preparation": "需要准备的事项",
        "match_reason": "匹配理由（说明对应哪些标签）"
      }}
    ],
    "history_culture": [
      {{
        "name": "活动名称",
        "description": "活动内容描述",
        "time": "时间安排",
        "cost": "预估费用",
        "preparation": "需要准备的事项",
        "match_reason": "匹配理由（说明对应哪些标签）"
      }}
    ],
    "light_social": [
      {{
        "name": "活动名称",
        "description": "活动内容描述",
        "time": "时间安排",
        "cost": "预估费用",
        "preparation": "需要准备的事项",
        "match_reason": "匹配理由（说明对应哪些标签）"
      }}
    ],
    "low_intensity": [
      {{
        "name": "活动名称",
        "description": "活动内容描述",
        "time": "时间安排",
        "cost": "预估费用",
        "preparation": "需要准备的事项",
        "match_reason": "匹配理由（说明对应哪些标签）"
      }}
    ],
    "skill_based": [
      {{
        "name": "活动名称",
        "description": "活动内容描述",
        "time": "时间安排",
        "cost": "预估费用",
        "preparation": "需要准备的事项",
        "match_reason": "匹配理由（说明对应哪些标签）"
      }}
    ]
  }}
}}

只返回 JSON 数据，不要有其他文字说明。"""

    try:
        response = dashscope.Generation.call(
            model='qwen-plus',
            messages=[
                {'role': 'system', 'content': '你是一个专业的周末活动策划师，擅长根据用户需求推荐合适的活动。'},
                {'role': 'user', 'content': prompt}
            ],
            result_format='message'
        )
        
        if response.status_code == HTTPStatus.OK:
            content = response.output.choices[0].message.content
            # 尝试解析 JSON
            try:
                # 清理可能的 markdown 代码块标记
                content = content.strip()
                if content.startswith('```json'):
                    content = content[7:]
                if content.endswith('```'):
                    content = content[:-3]
                content = content.strip()
                
                result = json.loads(content)
                return result
            except json.JSONDecodeError:
                # 如果 JSON 解析失败，返回原始文本
                return {"activities": [], "raw_response": content}
        else:
            return {"error": f"API 调用失败: {response.message}"}
            
    except Exception as e:
        return {"error": f"发生错误: {str(e)}"}


@app.route('/')
def index():
    """首页"""
    return render_template('index.html')


@app.route('/api/recommend', methods=['POST'])
def recommend():
    """获取活动推荐"""
    data = request.json
    
    tags = data.get('tags', [])
    excluded_tags = data.get('excluded_tags', [])  # 获取排斥标签
    budget = data.get('budget', '不限')
    location = data.get('location', '')
    preferences = data.get('preferences', '')
    
    if not tags:
        return jsonify({"error": "请至少选择一个兴趣标签"}), 400
    
    if not location:
        return jsonify({"error": "请输入您的位置"}), 400
    
    # 调用 Qwen API
    result = call_qwen_api(tags, excluded_tags, budget, location, preferences)
    
    # 保存历史记录
    if 'error' not in result:
        history = load_history()
        record = {
            "timestamp": datetime.now().isoformat(),
            "tags": tags,
            "excluded_tags": excluded_tags,
            "budget": budget,
            "location": location,
            "preferences": preferences,
            "result": result
        }
        history.append(record)
        # 只保留最近 50 条记录
        if len(history) > 50:
            history = history[-50:]
        save_history(history)
    
    return jsonify(result)


@app.route('/api/history', methods=['GET'])
def get_history():
    """获取历史记录"""
    history = load_history()
    return jsonify(history)


@app.route('/api/history/<int:index>', methods=['DELETE'])
def delete_history(index):
    """删除某条历史记录"""
    history = load_history()
    if 0 <= index < len(history):
        history.pop(index)
        save_history(history)
        return jsonify({"success": True})
    return jsonify({"error": "记录不存在"}), 404


if __name__ == '__main__':
    # 检查 API Key 配置
    if not DASHSCOPE_API_KEY or DASHSCOPE_API_KEY == 'your_api_key_here':
        print("\n" + "="*60)
        print("Warning: QWEN_API_KEY not configured")
        print("="*60)
        print("Please edit .env file and add your Qwen API Key")
        print("Get it from: https://dashscope.console.aliyun.com/")
        print("="*60 + "\n")
    else:
        print(f"\nAPI Key configured successfully")
    
    print("Starting server...")
    print("Access URL: http://localhost:5000")
    print("Press Ctrl+C to stop\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
