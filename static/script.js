// 全局变量
let selectedTags = [];
let excludedTags = []; // 排斥标签
let currentCategory = 'solo_quiet';
let activityData = null;

// DOM 元素
const tagButtons = document.querySelectorAll('.tag-btn');
const recommendBtn = document.getElementById('recommendBtn');
const loading = document.getElementById('loading');
const resultSection = document.getElementById('resultSection');
const activitiesList = document.getElementById('activitiesList');
const errorDiv = document.getElementById('error');
const toggleHistoryBtn = document.getElementById('toggleHistory');
const historyList = document.getElementById('historyList');

// 标签选择事件（单击）
tagButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const tag = btn.dataset.tag;
        
        // 如果已经是排斥标签，先移除排斥状态
        if (btn.classList.contains('excluded')) {
            excludedTags = excludedTags.filter(t => t !== tag);
            btn.classList.remove('excluded');
            return;
        }
        
        if (selectedTags.includes(tag)) {
            // 取消选择
            selectedTags = selectedTags.filter(t => t !== tag);
            btn.classList.remove('selected');
        } else {
            // 选择标签
            selectedTags.push(tag);
            btn.classList.add('selected');
        }
    });
    
    // 双击设置为排斥标签
    btn.addEventListener('dblclick', (e) => {
        e.preventDefault();
        const tag = btn.dataset.tag;
        
        // 如果已经是选中状态，先取消选中
        if (btn.classList.contains('selected')) {
            selectedTags = selectedTags.filter(t => t !== tag);
            btn.classList.remove('selected');
        }
        
        if (excludedTags.includes(tag)) {
            // 取消排斥
            excludedTags = excludedTags.filter(t => t !== tag);
            btn.classList.remove('excluded');
            console.log(`取消排斥: ${tag}`);
        } else {
            // 设置为排斥
            excludedTags.push(tag);
            btn.classList.add('excluded');
            console.log(`设置为排斥: ${tag}`);
        }
    });
});

// 获取推荐
recommendBtn.addEventListener('click', async () => {
    // 获取所有选中的标签
    const selectedButtons = document.querySelectorAll('.tag-btn.selected');
    const selectedTags = Array.from(selectedButtons).map(btn => btn.dataset.tag);
    
    // 获取所有排斥标签
    const excludedButtons = document.querySelectorAll('.tag-btn.excluded');
    const excludedTags = Array.from(excludedButtons).map(btn => btn.dataset.tag);
    
    console.log('选中的标签:', selectedTags);
    console.log('选中数量:', selectedTags.length);
    console.log('排斥标签:', excludedTags);
    console.log('排斥数量:', excludedTags.length);
    
    // 验证输入
    if (selectedTags.length === 0) {
        showError('请至少选择一个标签（基础属性或兴趣爱好）');
        return;
    }
    
    const location = document.getElementById('location').value.trim();
    if (!location) {
        showError('请输入你所在的城市/区域');
        // 滚动到位置输入框
        document.getElementById('location').focus();
        return;
    }
    
    const budget = '不限'; // 预算现在通过标签选择
    const preferences = document.getElementById('preferences').value.trim();
    
    console.log('开始请求API...');
    
    // 显示加载状态
    showLoading();
    hideError();
    hideResult();
    
    // 禁用按钮
    recommendBtn.disabled = true;
    recommendBtn.textContent = '正在生成推荐...';
    
    try {
        console.log('发送请求到 /api/recommend');
        
        const response = await fetch('/api/recommend', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                tags: selectedTags,
                excluded_tags: excludedTags, // 添加排斥标签
                budget: budget,
                location: location,
                preferences: preferences
            })
        });
        
        console.log('收到响应，状态码:', response.status);
        
        const data = await response.json();
        console.log('响应数据:', data);
        
        if (!response.ok) {
            throw new Error(data.error || '请求失败');
        }
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        console.log('开始显示结果...');
        
        // 显示结果
        displayActivities(data);
        
        console.log('结果显示完成');
        
    } catch (err) {
        console.error('错误:', err);
        showError(err.message || '获取推荐失败，请稍后重试');
    } finally {
        hideLoading();
        // 恢复按钮
        recommendBtn.disabled = false;
        recommendBtn.textContent = '获取推荐';
    }
});

// 显示活动列表
function displayActivities(data) {
    if (!data || !data.activities) {
        showError('抱歉，未能找到合适的活动推荐');
        return;
    }
    
    activityData = data;
    
    // 显示用户画像总结
    if (data.profile_summary) {
        document.getElementById('profileSummary').textContent = data.profile_summary;
        document.getElementById('profileSummary').classList.remove('hidden');
    }
    
    // 显示当前分类的活动
    displayCategory(currentCategory);
    
    resultSection.classList.remove('hidden');
    
    // 滚动到结果区域
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 显示指定分类的活动
function displayCategory(category) {
    currentCategory = category;
    
    // 更新标签页状态
    document.querySelectorAll('.tab-btn').forEach(btn => {
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    if (!activityData || !activityData.activities) {
        activitiesList.innerHTML = '<p style="text-align: center; color: #999;">暂无数据</p>';
        return;
    }
    
    const activities = activityData.activities[category];
    
    if (!activities || activities.length === 0) {
        activitiesList.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">该分类下暂无推荐活动</p>';
        return;
    }
    
    activitiesList.innerHTML = '';
    
    activities.forEach((activity, index) => {
        const card = document.createElement('div');
        card.className = 'activity-card';
        
        card.innerHTML = `
            <h3>${index + 1}. ${escapeHtml(activity.name)}</h3>
            <div class="activity-detail">
                <strong>📝 内容：</strong>${escapeHtml(activity.description)}
            </div>
            <div class="activity-detail">
                <strong>⏰ 时间：</strong>${escapeHtml(activity.time)}
            </div>
            <div class="activity-detail">
                <strong>💰 费用：</strong>${escapeHtml(activity.cost)}
            </div>
            <div class="activity-detail">
                <strong>🎒 准备：</strong>${escapeHtml(activity.preparation)}
            </div>
            <div class="activity-detail match-reason">
                <strong>✨ 匹配理由：</strong>${escapeHtml(activity.match_reason)}
            </div>
        `;
        
        activitiesList.appendChild(card);
    });
}

// 显示/隐藏历史记录
toggleHistoryBtn.addEventListener('click', () => {
    if (historyList.classList.contains('hidden')) {
        loadHistory();
        historyList.classList.remove('hidden');
    } else {
        historyList.classList.add('hidden');
    }
});

// 分类标签页切换事件
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const category = btn.dataset.category;
        displayCategory(category);
    });
});

// 加载历史记录
async function loadHistory() {
    try {
        const response = await fetch('/api/history');
        const history = await response.json();
        
        if (history.length === 0) {
            historyList.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">暂无历史记录</p>';
            return;
        }
        
        historyList.innerHTML = '';
        
        // 倒序显示（最新的在前）
        history.reverse().forEach((record, reverseIndex) => {
            const actualIndex = history.length - 1 - reverseIndex;
            const item = document.createElement('div');
            item.className = 'history-item';
            
            const date = new Date(record.timestamp);
            const timeStr = date.toLocaleString('zh-CN');
            
            item.innerHTML = `
                <div class="history-item-header">
                    <span class="history-time">${timeStr}</span>
                    <button class="delete-history-btn" data-index="${actualIndex}">删除</button>
                </div>
                <div><strong>位置：</strong>${escapeHtml(record.location)}</div>
                <div><strong>预算：</strong>${escapeHtml(record.budget)}</div>
                <div class="history-tags">
                    ${record.tags.map(tag => `<span class="history-tag">${escapeHtml(tag)}</span>`).join('')}
                </div>
            `;
            
            // 点击历史记录重新加载
            item.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-history-btn')) {
                    restoreFromHistory(record);
                }
            });
            
            historyList.appendChild(item);
        });
        
        // 绑定删除按钮事件
        document.querySelectorAll('.delete-history-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const index = parseInt(btn.dataset.index);
                await deleteHistory(index);
            });
        });
        
    } catch (err) {
        console.error('加载历史记录失败:', err);
    }
}

// 从历史记录恢复
function restoreFromHistory(record) {
    // 恢复标签
    selectedTags = [...record.tags];
    tagButtons.forEach(btn => {
        if (selectedTags.includes(btn.dataset.tag)) {
            btn.classList.add('selected');
        } else {
            btn.classList.remove('selected');
        }
    });
    
    // 恢复其他字段
    document.getElementById('budget').value = record.budget;
    document.getElementById('location').value = record.location;
    document.getElementById('preferences').value = record.preferences || '';
    
    // 显示结果
    if (record.result) {
        displayActivities(record.result);
    }
    
    // 滚动到表单顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 删除历史记录
async function deleteHistory(index) {
    if (!confirm('确定要删除这条历史记录吗？')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/history/${index}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadHistory(); // 重新加载列表
        }
    } catch (err) {
        console.error('删除失败:', err);
        alert('删除失败，请稍后重试');
    }
}

// 工具函数
function showLoading() {
    loading.classList.remove('hidden');
    recommendBtn.disabled = true;
}

function hideLoading() {
    loading.classList.add('hidden');
    recommendBtn.disabled = false;
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    errorDiv.classList.add('hidden');
}

function hideResult() {
    resultSection.classList.add('hidden');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 页面加载时检查是否有历史记录
window.addEventListener('load', () => {
    // 可以在这里添加初始化逻辑
});
