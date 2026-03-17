const express = require('express');
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');
const multer = require('multer');
const XLSX = require('xlsx');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('crypto');

const app = express();
const PORT = 5010;

// 配置
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

// 创建必要的目录
fs.mkdir(DATA_DIR, { recursive: true }).catch(console.error);
fs.mkdir(UPLOAD_DIR, { recursive: true }).catch(console.error);

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 文件上传配置
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// 数据库连接
let db;
async function initDatabase() {
    try {
        // 检查数据库文件是否存在，不存在则创建空文件
        try {
            await fs.access(DB_FILE);
        } catch {
            // 文件不存在，创建空的 JSON 文件
            await fs.writeFile(DB_FILE, JSON.stringify({
                recipes: [],
                ingredients: [],
                versions: []
            }, null, 2));
        }

        const adapter = new JSONFile(DB_FILE);
        db = new Low(adapter, {
            recipes: [],
            ingredients: [],
            versions: []
        });

        // 读取数据库
        await db.read();

        // 确保所有集合存在
        if (!db.data.recipes) db.data.recipes = [];
        if (!db.data.ingredients) db.data.ingredients = [];
        if (!db.data.versions) db.data.versions = [];

        // 添加示例原料
        if (db.data.ingredients.length === 0) {
            db.data.ingredients = [
                { id: 1, name: '鱼糜', category: '主料', unit: 'g', cost_per_unit: 0.0155, supplier: 'XX供应商', status: '正常' },
                { id: 2, name: '淀粉', category: '辅料', unit: 'g', cost_per_unit: 0.0023, supplier: 'XX供应商', status: '正常' },
                { id: 3, name: '食盐', category: '调味料', unit: 'g', cost_per_unit: 0.0001, supplier: 'XX供应商', status: '正常' },
                { id: 4, name: '料酒', category: '调味料', unit: 'ml', cost_per_unit: 0.0005, supplier: 'XX供应商', status: '正常' },
                { id: 5, name: '鸡蛋', category: '辅料', unit: '个', cost_per_unit: 0.01, supplier: 'XX供应商', status: '正常' },
                { id: 6, name: '裹粉', category: '辅料', unit: 'g', cost_per_unit: 0.003, supplier: 'XX供应商', status: '正常' },
                { id: 7, name: '蟹味素', category: '调味料', unit: 'g', cost_per_unit: 0.01, supplier: 'XX供应商', status: '正常' },
                { id: 8, name: '植物油', category: '辅料', unit: 'ml', cost_per_unit: 0.0003, supplier: 'XX供应商', status: '正常' }
            ];
            await db.write();
        }

        console.log('✅ 数据库初始化完成');
        console.log(`📦 已加载 ${db.data.ingredients.length} 种原料`);
        console.log(`📝 已加载 ${db.data.recipes.length} 个配方`);
        return db;
    } catch (err) {
        console.error('数据库初始化失败:', err);
        process.exit(1);
    }
}

// API 路由

// 获取所有配方
app.get('/api/recipes', (req, res) => {
    const { category, status, search } = req.query;

    let recipes = db.data.recipes;

    if (category) {
        recipes = recipes.filter(r => r.category === category);
    }

    if (status) {
        recipes = recipes.filter(r => r.status === status);
    }

    if (search) {
        const searchLower = search.toLowerCase();
        recipes = recipes.filter(r =>
            r.name.toLowerCase().includes(searchLower) ||
            (r.notes && r.notes.toLowerCase().includes(searchLower))
        );
    }

    // 按更新时间排序
    recipes.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    res.json(recipes);
});

// 获取单个配方详情
app.get('/api/recipes/:id', (req, res) => {
    const recipeId = parseInt(req.params.id);

    const recipe = db.data.recipes.find(r => r.id === recipeId);

    if (!recipe) {
        res.status(404).json({ error: '配方不存在' });
        return;
    }

    // 查找原料和工艺信息
    const ingredients = recipe.ingredients || [];
    const process = recipe.process || [];

    res.json({
        ...recipe,
        ingredients,
        process
    });
});

// 创建新配方
app.post('/api/recipes', (req, res) => {
    const { name, category, subcategory, status, notes, tags, ingredients, process } = req.body;

    if (!name || !category) {
        res.status(400).json({ error: '配方名称和分类为必填项' });
        return;
    }

    const now = new Date().toISOString();

    const newRecipe = {
        id: Date.now(),
        name,
        category,
        subcategory: subcategory || null,
        version: 'v1.0.0',
        status: status || '草稿',
        notes: notes || null,
        tags: tags || [],
        ingredients: ingredients || [],
        process: process || [],
        created_by: 'admin',
        created_at: now,
        updated_at: now
    };

    db.data.recipes.push(newRecipe);

    // 保存版本
    db.data.versions.push({
        id: Date.now(),
        recipe_id: newRecipe.id,
        version: 'v1.0.0',
        changes: '创建配方',
        changed_by: 'admin',
        changed_at: now
    });

    db.write();

    res.status(201).json({ id: newRecipe.id, message: '配方创建成功' });
});

// 更新配方
app.put('/api/recipes/:id', (req, res) => {
    const recipeId = parseInt(req.params.id);
    const { name, category, subcategory, status, notes, tags, ingredients, process } = req.body;

    const recipeIndex = db.data.recipes.findIndex(r => r.id === recipeId);

    if (recipeIndex === -1) {
        res.status(404).json({ error: '配方不存在' });
        return;
    }

    const now = new Date().toISOString();

    // 更新配方
    db.data.recipes[recipeIndex] = {
        ...db.data.recipes[recipeIndex],
        name,
        category,
        subcategory: subcategory || null,
        status: status || '草稿',
        notes: notes || null,
        tags: tags || [],
        ingredients: ingredients || [],
        process: process || [],
        updated_at: now
    };

    // 保存版本
    db.data.versions.push({
        id: Date.now(),
        recipe_id: recipeId,
        version: req.body.version || 'v1.0.1',
        changes: '更新配方',
        changed_by: 'admin',
        changed_at: now
    });

    db.write();

    res.json({ message: '配方更新成功' });
});

// 删除配方
app.delete('/api/recipes/:id', (req, res) => {
    const recipeId = parseInt(req.params.id);

    const recipeIndex = db.data.recipes.findIndex(r => r.id === recipeId);

    if (recipeIndex === -1) {
        res.status(404).json({ error: '配方不存在' });
        return;
    }

    // 删除配方
    db.data.recipes.splice(recipeIndex, 1);

    // 删除相关版本记录
    db.data.versions = db.data.versions.filter(v => v.recipe_id !== recipeId);

    db.write();

    res.json({ message: '配方删除成功' });
});

// 获取版本历史
app.get('/api/recipes/:id/versions', (req, res) => {
    const recipeId = parseInt(req.params.id);
    const versions = db.data.versions.filter(v => v.recipe_id === recipeId);
    versions.sort((a, b) => new Date(b.changed_at) - new Date(a.changed_at));
    res.json(versions);
});

// 获取原料列表
app.get('/api/ingredients', (req, res) => {
    const { category, search } = req.query;

    let ingredients = db.data.ingredients;

    if (category) {
        ingredients = ingredients.filter(i => i.category === category);
    }

    if (search) {
        const searchLower = search.toLowerCase();
        ingredients = ingredients.filter(i => i.name.toLowerCase().includes(searchLower));
    }

    ingredients.sort((a, b) => a.name.localeCompare(b.name));

    res.json(ingredients);
});

// 创建原料
app.post('/api/ingredients', (req, res) => {
    const { name, category, unit, cost_per_unit, supplier } = req.body;

    if (!name) {
        res.status(400).json({ error: '原料名称为必填项' });
        return;
    }

    const newIngredient = {
        id: Date.now(),
        name,
        category: category || null,
        unit: unit || null,
        cost_per_unit: cost_per_unit || 0,
        supplier: supplier || null,
        status: '正常'
    };

    db.data.ingredients.push(newIngredient);
    db.write();

    res.status(201).json({ id: newIngredient.id, message: '原料创建成功' });
});

// 配方对比
app.post('/api/recipes/compare', (req, res) => {
    const { recipeIds } = req.body;

    if (!recipeIds || recipeIds.length < 2) {
        res.status(400).json({ error: '请至少选择两个配方进行对比' });
        return;
    }

    const recipes = recipeIds.map(id => {
        const recipe = db.data.recipes.find(r => r.id === parseInt(id));
        if (!recipe) throw new Error(`配方 ${id} 不存在`);
        return recipe;
    });

    res.json({ recipes });
});

// 导出配方为 Excel
app.get('/api/recipes/:id/export', (req, res) => {
    const recipeId = parseInt(req.params.id);

    const recipe = db.data.recipes.find(r => r.id === recipeId);

    if (!recipe) {
        res.status(500).json({ error: '配方不存在' });
        return;
    }

    // 创建 Excel 工作簿
    const wb = XLSX.utils.book_new();

    // 配方信息
    const recipeData = [
        ['配方名称', recipe.name],
        ['分类', recipe.category],
        ['子分类', recipe.subcategory || '-'],
        ['版本', recipe.version],
        ['状态', recipe.status],
        ['创建时间', recipe.created_at],
        ['备注', recipe.notes || '-']
    ];
    const wsRecipe = XLSX.utils.aoa_to_sheet(recipeData);
    XLSX.utils.book_append_sheet(wb, wsRecipe, '配方信息');

    // 原料清单
    const ingredientData = [
        ['序号', '原料名称', '用量', '单位', '成本', '备注']
    ];

    const ingredients = recipe.ingredients || [];
    ingredients.forEach((ing, index) => {
        const ingredientName = ing.ingredient_name || getIngredientName(ing.ingredient_id);
        ingredientData.push([
            index + 1,
            ingredientName,
            ing.amount,
            ing.unit,
            ing.cost,
            ing.remarks || '-'
        ]);
    });

    const wsIngredients = XLSX.utils.aoa_to_sheet(ingredientData);
    XLSX.utils.book_append_sheet(wb, wsIngredients, '原料清单');

    // 导出文件
    const fileName = `${recipe.name}_${recipe.version}.xlsx`;
    const filePath = path.join(UPLOAD_DIR, fileName);
    XLSX.writeFile(wb, filePath);

    res.download(filePath, fileName, (err) => {
        if (err) {
            res.status(500).json({ error: '文件导出失败' });
        }
        // 删除临时文件
        fs.unlink(filePath).catch(console.error);
    });
});

// 获取原料名称
function getIngredientName(ingredientId) {
    const ingredient = db.data.ingredients.find(i => i.id === parseInt(ingredientId));
    return ingredient ? ingredient.name : '未知原料';
}

// 启动服务
async function startServer() {
    await initDatabase();

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 配方管理系统已启动`);
        console.log(`📝 系统地址: http://9.128.213.66:${PORT}/index.html`);
        console.log(`📝 本地访问: http://localhost:${PORT}/index.html`);
        console.log(`🐟 已内置示例原料数据`);
    });
}

startServer();
