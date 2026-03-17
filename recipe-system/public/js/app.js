// 配方管理系统前端逻辑

const API_BASE = '/api';
let recipes = [];
let ingredients = [];

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadRecipes();
    loadIngredients();
    loadStats();

    // 搜索监听
    document.getElementById('searchInput').addEventListener('input', filterRecipes);
    document.getElementById('categoryFilter').addEventListener('change', filterRecipes);
    document.getElementById('statusFilter').addEventListener('change', filterRecipes);
});

// 加载配方列表
async function loadRecipes() {
    try {
        const response = await fetch(`${API_BASE}/recipes`);
        recipes = await response.json();
        displayRecipes(recipes);
    } catch (error) {
        console.error('加载配方失败:', error);
        showError('加载配方失败，请刷新页面重试');
    }
}

// 加载原料列表
async function loadIngredients() {
    try {
        const response = await fetch(`${API_BASE}/ingredients`);
        ingredients = await response.json();
    } catch (error) {
        console.error('加载原料失败:', error);
    }
}

// 加载统计数据
async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/recipes`);
        const recipes = await response.json();

        const stats = {
            total: recipes.length,
            published: recipes.filter(r => r.status === '已发布').length,
            draft: recipes.filter(r => r.status === '草稿').length,
            categories: {}
        };

        recipes.forEach(r => {
            stats.categories[r.category] = (stats.categories[r.category] || 0) + 1;
        });

        displayStats(stats);
    } catch (error) {
        console.error('加载统计失败:', error);
    }
}

// 显示配方列表
function displayRecipes(recipes) {
    const container = document.getElementById('recipeList');
    const emptyState = document.getElementById('emptyState');

    if (recipes.length === 0) {
        container.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    container.style.display = 'grid';
    emptyState.style.display = 'none';

    container.innerHTML = recipes.map(recipe => `
        <div class="recipe-card" onclick="viewRecipe(${recipe.id})">
            <div class="recipe-card-header">
                <div class="recipe-card-title">${escapeHtml(recipe.name)}</div>
                <span class="badge badge-${getStatusClass(recipe.status)}">${recipe.status}</span>
            </div>
            <div class="recipe-card-meta">
                <span>📁 ${recipe.category}</span>
                <span>📅 ${formatDate(recipe.created_at)}</span>
            </div>
            ${recipe.subcategory ? `<div class="recipe-card-meta"><span>🏷️ ${escapeHtml(recipe.subcategory)}</span></div>` : ''}
            ${recipe.notes ? `<div style="color: #666; font-size: 13px; margin-top: 10px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${escapeHtml(recipe.notes)}</div>` : ''}
            <div class="recipe-card-actions">
                <button class="btn btn-sm btn-secondary" onclick="event.stopPropagation(); editRecipe(${recipe.id})">✏️ 编辑</button>
                <button class="btn btn-sm btn-secondary" onclick="event.stopPropagation(); exportRecipe(${recipe.id})">📥 导出</button>
                <button class="btn btn-sm btn-danger" onclick="event.stopPropagation(); deleteRecipe(${recipe.id})">🗑️ 删除</button>
            </div>
        </div>
    `).join('');
}

// 显示统计数据
function displayStats(stats) {
    const container = document.getElementById('stats');

    container.innerHTML = `
        <div style="text-align: center; padding: 20px; background: #f8f9fa; border-radius: 8px;">
            <div style="font-size: 32px; font-weight: bold; color: #667eea;">${stats.total}</div>
            <div style="color: #666; margin-top: 5px;">总配方数</div>
        </div>
        <div style="text-align: center; padding: 20px; background: #d4edda; border-radius: 8px;">
            <div style="font-size: 32px; font-weight: bold; color: #155724;">${stats.published}</div>
            <div style="color: #155724; margin-top: 5px;">已发布</div>
        </div>
        <div style="text-align: center; padding: 20px; background: #fff3cd; border-radius: 8px;">
            <div style="font-size: 32px; font-weight: bold; color: #856404;">${stats.draft}</div>
            <div style="color: #856404; margin-top: 5px;">草稿</div>
        </div>
        <div style="text-align: center; padding: 20px; background: #d1ecf1; border-radius: 8px;">
            <div style="font-size: 32px; font-weight: bold; color: #0c5460;">${Object.keys(stats.categories).length}</div>
            <div style="color: #0c5460; margin-top: 5px;">分类数</div>
        </div>
    `;
}

// 筛选配方
function filterRecipes() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const status = document.getElementById('statusFilter').value;

    let filtered = recipes.filter(recipe => {
        const matchSearch = !search ||
            recipe.name.toLowerCase().includes(search) ||
            (recipe.notes && recipe.notes.toLowerCase().includes(search));
        const matchCategory = !category || recipe.category === category;
        const matchStatus = !status || recipe.status === status;

        return matchSearch && matchCategory && matchStatus;
    });

    displayRecipes(filtered);
}

// 查看配方详情
async function viewRecipe(id) {
    try {
        const response = await fetch(`${API_BASE}/recipes/${id}`);
        const recipe = await response.json();

        // 创建详情页面
        const detailHtml = `
            <!DOCTYPE html>
            <html lang="zh-CN">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>${escapeHtml(recipe.name)} - 配方详情</title>
                <link rel="stylesheet" href="css/style.css">
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>${escapeHtml(recipe.name)}</h1>
                        <p>${escapeHtml(recipe.category)} ${recipe.subcategory ? ' / ' + escapeHtml(recipe.subcategory) : ''}</p>
                    </div>

                    <div class="card">
                        <div class="card-title" style="margin-bottom: 20px;">基本信息</div>
                        <div class="recipe-detail-header">
                            <div>
                                <div class="info-item"><span class="info-label">配方名称</span><span class="info-value">${escapeHtml(recipe.name)}</span></div>
                                <div class="info-item"><span class="info-label">产品分类</span><span class="info-value">${escapeHtml(recipe.category)}</span></div>
                                <div class="info-item"><span class="info-label">子分类</span><span class="info-value">${recipe.subcategory ? escapeHtml(recipe.subcategory) : '-'}</span></div>
                                <div class="info-item"><span class="info-label">版本</span><span class="info-value">${recipe.version}</span></div>
                            </div>
                            <div>
                                <div class="info-item"><span class="info-label">状态</span><span class="info-value"><span class="badge badge-${getStatusClass(recipe.status)}">${recipe.status}</span></span></div>
                                <div class="info-item"><span class="info-label">创建人</span><span class="info-value">${escapeHtml(recipe.created_by)}</span></div>
                                <div class="info-item"><span class="info-label">创建时间</span><span class="info-value">${formatDate(recipe.created_at)}</span></div>
                                <div class="info-item"><span class="info-label">更新时间</span><span class="info-value">${formatDate(recipe.updated_at)}</span></div>
                            </div>
                        </div>
                        ${recipe.notes ? `<div class="form-group"><label class="form-label">备注</label><div style="padding: 15px; background: #f8f9fa; border-radius: 8px;">${escapeHtml(recipe.notes)}</div></div>` : ''}
                        ${recipe.tags && recipe.tags.length ? `<div class="form-group"><label class="form-label">标签</label><div>${recipe.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div></div>` : ''}
                    </div>

                    <div class="card">
                        <div class="card-title" style="margin-bottom: 20px;">📦 原料清单</div>
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>序号</th>
                                    <th>原料名称</th>
                                    <th>用量</th>
                                    <th>单位</th>
                                    <th>成本</th>
                                    <th>备注</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${recipe.ingredients.map((ing, index) => `
                                    <tr>
                                        <td>${index + 1}</td>
                                        <td>${escapeHtml(ing.ingredient_name)}</td>
                                        <td>${ing.amount}</td>
                                        <td>${escapeHtml(ing.unit)}</td>
                                        <td>¥${ing.cost.toFixed(2)}</td>
                                        <td>${ing.remarks ? escapeHtml(ing.remarks) : '-'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>

                    <div class="card">
                        <div class="card-title" style="margin-bottom: 20px;">🔄 工艺流程</div>
                        ${recipe.process.map(proc => `
                            <div style="padding: 15px; margin-bottom: 15px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #667eea;">
                                <div style="font-weight: 600; margin-bottom: 8px;">步骤 ${proc.step_no}: ${escapeHtml(proc.action)}</div>
                                ${proc.description ? `<div style="margin-bottom: 8px;">${escapeHtml(proc.description)}</div>` : ''}
                                <div style="font-size: 13px; color: #666;">
                                    ${proc.time_min ? `⏱️ 时间: ${proc.time_min}分钟 ` : ''}
                                    ${proc.temperature ? `🌡️ 温度: ${proc.temperature}°C ` : ''}
                                    ${proc.humidity ? `💧 湿度: ${proc.humidity}%` : ''}
                                </div>
                                ${proc.remarks ? `<div style="margin-top: 8px; color: #666; font-size: 13px;">备注: ${escapeHtml(proc.remarks)}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>

                    <div style="display: flex; gap: 10px; justify-content: center; margin-bottom: 30px;">
                        <button class="btn btn-primary" onclick="window.close()">关闭</button>
                        <button class="btn btn-secondary" onclick="editRecipe(${recipe.id})">编辑配方</button>
                        <button class="btn btn-secondary" onclick="exportRecipe(${recipe.id})">导出 Excel</button>
                    </div>
                </div>
            </body>
            </html>
        `;

        const newWindow = window.open('', '_blank');
        newWindow.document.write(detailHtml);
        newWindow.document.close();
    } catch (error) {
        console.error('加载配方详情失败:', error);
        showError('加载配方详情失败');
    }
}

// 显示创建配方模态框
function showCreateModal() {
    document.getElementById('modalTitle').textContent = '新建配方';
    document.getElementById('recipeForm').reset();
    document.getElementById('recipeId').value = '';
    document.getElementById('ingredientList').innerHTML = '';
    document.getElementById('processList').innerHTML = '';

    addIngredientRow();
    addProcessRow();

    document.getElementById('recipeModal').classList.add('show');
}

// 编辑配方
async function editRecipe(id) {
    try {
        const response = await fetch(`${API_BASE}/recipes/${id}`);
        const recipe = await response.json();

        document.getElementById('modalTitle').textContent = '编辑配方';
        document.getElementById('recipeId').value = recipe.id;
        document.getElementById('recipeName').value = recipe.name;
        document.getElementById('recipeCategory').value = recipe.category;
        document.getElementById('recipeSubcategory').value = recipe.subcategory || '';
        document.getElementById('recipeStatus').value = recipe.status;
        document.getElementById('recipeTags').value = recipe.tags ? recipe.tags.join(', ') : '';
        document.getElementById('recipeNotes').value = recipe.notes || '';

        // 加载原料
        document.getElementById('ingredientList').innerHTML = '';
        recipe.ingredients.forEach(ing => {
            addIngredientRow(ing);
        });

        // 加载工艺
        document.getElementById('processList').innerHTML = '';
        recipe.process.forEach(proc => {
            addProcessRow(proc);
        });

        document.getElementById('recipeModal').classList.add('show');
    } catch (error) {
        console.error('加载配方失败:', error);
        showError('加载配方失败');
    }
}

// 保存配方
async function saveRecipe(event) {
    event.preventDefault();

    const recipeId = document.getElementById('recipeId').value;
    const isEdit = !!recipeId;

    // 收集配方数据
    const recipeData = {
        name: document.getElementById('recipeName').value,
        category: document.getElementById('recipeCategory').value,
        subcategory: document.getElementById('recipeSubcategory').value,
        status: document.getElementById('recipeStatus').value,
        tags: document.getElementById('recipeTags').value.split(',').map(t => t.trim()).filter(t => t),
        notes: document.getElementById('recipeNotes').value,
        ingredients: collectIngredients(),
        process: collectProcess()
    };

    try {
        const url = isEdit ? `${API_BASE}/recipes/${recipeId}` : `${API_BASE}/recipes`;
        const method = isEdit ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(recipeData)
        });

        if (response.ok) {
            closeModal();
            loadRecipes();
            loadStats();
            showSuccess(isEdit ? '配方更新成功' : '配方创建成功');
        } else {
            const error = await response.json();
            showError(error.error || '保存失败');
        }
    } catch (error) {
        console.error('保存配方失败:', error);
        showError('保存失败，请重试');
    }
}

// 收集原料数据
function collectIngredients() {
    const rows = document.querySelectorAll('.ingredient-row');
    return Array.from(rows).map(row => ({
        ingredient_id: parseInt(row.querySelector('.ingredient-select').value),
        amount: parseFloat(row.querySelector('.ingredient-amount').value),
        unit: row.querySelector('.ingredient-unit').value,
        cost: parseFloat(row.querySelector('.ingredient-cost').value) || 0,
        remarks: row.querySelector('.ingredient-remarks').value
    }));
}

// 收集工艺数据
function collectProcess() {
    const rows = document.querySelectorAll('.process-row');
    return Array.from(rows).map(row => ({
        action: row.querySelector('.process-action').value,
        description: row.querySelector('.process-description').value,
        time_min: parseFloat(row.querySelector('.process-time').value) || null,
        temperature: parseFloat(row.querySelector('.process-temp').value) || null,
        humidity: parseFloat(row.querySelector('.process-humidity').value) || null,
        remarks: row.querySelector('.process-remarks').value
    }));
}

// 添加原料行
function addIngredientRow(data = {}) {
    const container = document.getElementById('ingredientList');
    const row = document.createElement('div');
    row.className = 'ingredient-row';
    row.style.cssText = 'display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr 2fr auto; gap: 10px; margin-bottom: 10px; align-items: center;';

    row.innerHTML = `
        <select class="form-control ingredient-select form-control-sm" required>
            <option value="">选择原料</option>
            ${ingredients.map(ing => `
                <option value="${ing.id}" ${data.ingredient_id === ing.id ? 'selected' : ''}>${escapeHtml(ing.name)}</option>
            `).join('')}
        </select>
        <input type="number" class="form-control ingredient-amount form-control-sm" value="${data.amount || ''}" placeholder="用量" required step="0.1">
        <input type="text" class="form-control ingredient-unit form-control-sm" value="${data.unit || ''}" placeholder="单位" required>
        <input type="number" class="form-control ingredient-cost form-control-sm" value="${data.cost || ''}" placeholder="成本" step="0.01">
        <input type="text" class="form-control ingredient-remarks form-control-sm" value="${data.remarks || ''}" placeholder="备注">
        <button type="button" class="btn btn-sm btn-danger" onclick="this.parentElement.remove()">删除</button>
    `;

    container.appendChild(row);
}

// 添加工艺行
function addProcessRow(data = {}) {
    const container = document.getElementById('processList');
    const row = document.createElement('div');
    row.className = 'process-row';
    row.style.cssText = 'display: grid; grid-template-columns: 2fr 3fr 1fr 1fr 1fr 2fr auto; gap: 10px; margin-bottom: 10px; align-items: center;';

    row.innerHTML = `
        <input type="text" class="form-control process-action form-control-sm" value="${data.action || ''}" placeholder="操作名称" required>
        <input type="text" class="form-control process-description form-control-sm" value="${data.description || ''}" placeholder="详细描述">
        <input type="number" class="form-control process-time form-control-sm" value="${data.time_min || ''}" placeholder="时间(分钟)" step="0.1">
        <input type="number" class="form-control process-temp form-control-sm" value="${data.temperature || ''}" placeholder="温度(°C)" step="0.1">
        <input type="number" class="form-control process-humidity form-control-sm" value="${data.humidity || ''}" placeholder="湿度(%)" step="0.1">
        <input type="text" class="form-control process-remarks form-control-sm" value="${data.remarks || ''}" placeholder="备注">
        <button type="button" class="btn btn-sm btn-danger" onclick="this.parentElement.remove()">删除</button>
    `;

    container.appendChild(row);
}

// 关闭模态框
function closeModal() {
    document.getElementById('recipeModal').classList.remove('show');
}

// 显示配方对比模态框
function showCompareModal() {
    document.getElementById('compareContent').innerHTML = `
        <div style="margin-bottom: 20px;">
            <label class="form-label">选择配方进行对比</label>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div>
                    <select id="compare1" class="form-control" required>
                        <option value="">选择第一个配方</option>
                        ${recipes.map(r => `<option value="${r.id}">${escapeHtml(r.name)} (${r.category})</option>`).join('')}
                    </select>
                </div>
                <div>
                    <select id="compare2" class="form-control" required>
                        <option value="">选择第二个配方</option>
                        ${recipes.map(r => `<option value="${r.id}">${escapeHtml(r.name)} (${r.category})</option>`).join('')}
                    </select>
                </div>
            </div>
        </div>
        <div style="text-align: center;">
            <button class="btn btn-primary" onclick="performCompare()">开始对比</button>
        </div>
    `;
    document.getElementById('compareModal').classList.add('show');
}

// 执行配方对比
async function performCompare() {
    const id1 = document.getElementById('compare1').value;
    const id2 = document.getElementById('compare2').value;

    if (!id1 || !id2 || id1 === id2) {
        showError('请选择两个不同的配方');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/recipes/compare`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ recipeIds: [id1, id2] })
        });

        const data = await response.json();
        displayCompareResult(data.recipes);
    } catch (error) {
        console.error('配方对比失败:', error);
        showError('配方对比失败');
    }
}

// 显示对比结果
function displayCompareResult(recipes) {
    const [r1, r2] = recipes;

    document.getElementById('compareContent').innerHTML = `
        <div style="margin-bottom: 20px;">
            <h3>配方对比</h3>
        </div>
        <table class="table">
            <thead>
                <tr>
                    <th>项目</th>
                    <th>${escapeHtml(r1.name)}</th>
                    <th>${escapeHtml(r2.name)}</th>
                    <th>差异</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>分类</td>
                    <td>${escapeHtml(r1.category)}</td>
                    <td>${escapeHtml(r2.category)}</td>
                    <td>${r1.category === r2.category ? '✅' : '❌'}</td>
                </tr>
                <tr>
                    <td>原料数量</td>
                    <td>${r1.ingredients.length}</td>
                    <td>${r2.ingredients.length}</td>
                    <td>${r1.ingredients.length === r2.ingredients.length ? '✅' : '❌'}</td>
                </tr>
                <tr>
                    <td>工艺步骤</td>
                    <td>${r1.process.length}</td>
                    <td>${r2.process.length}</td>
                    <td>${r1.process.length === r2.process.length ? '✅' : '❌'}</td>
                </tr>
            </tbody>
        </table>
        <div style="text-align: center; margin-top: 20px;">
            <button class="btn btn-secondary" onclick="closeCompareModal()">关闭</button>
        </div>
    `;
}

// 关闭对比模态框
function closeCompareModal() {
    document.getElementById('compareModal').classList.remove('show');
}

// 导出配方
async function exportRecipe(id) {
    try {
        const response = await fetch(`${API_BASE}/recipes/${id}/export`);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `配方_${id}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showSuccess('配方导出成功');
    } catch (error) {
        console.error('导出失败:', error);
        showError('导出失败，请重试');
    }
}

// 删除配方
async function deleteRecipe(id) {
    if (!confirm('确定要删除这个配方吗？')) return;

    try {
        const response = await fetch(`${API_BASE}/recipes/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadRecipes();
            loadStats();
            showSuccess('配方删除成功');
        } else {
            showError('删除失败');
        }
    } catch (error) {
        console.error('删除配方失败:', error);
        showError('删除失败，请重试');
    }
}

// 工具函数
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
}

function getStatusClass(status) {
    switch (status) {
        case '已发布': return 'success';
        case '草稿': return 'warning';
        case '已归档': return 'info';
        default: return 'info';
    }
}

function showError(message) {
    alert('❌ ' + message);
}

function showSuccess(message) {
    alert('✅ ' + message);
}
