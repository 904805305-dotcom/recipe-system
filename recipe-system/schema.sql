-- 水产研发配方管理系统数据库设计

-- 配方表
CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,  -- 调理腌制、裹粉、裹粉裹浆预炸、鱼糜制品
    subcategory TEXT,        -- 二级分类
    version TEXT DEFAULT 'v1.0.0',
    status TEXT DEFAULT '草稿',  -- 草稿、已发布、已归档
    total_cost REAL DEFAULT 0,
    total_weight REAL DEFAULT 0,
    created_by TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    tags TEXT  -- JSON 格式存储标签
);

-- 原料表
CREATE TABLE IF NOT EXISTS ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    category TEXT,  -- 主料、辅料、调味料、添加剂
    unit TEXT,      -- g, kg, ml, L
    cost_per_unit REAL DEFAULT 0,
    supplier TEXT,
    status TEXT DEFAULT '正常'
);

-- 配方原料关联表
CREATE TABLE IF NOT EXISTS recipe_ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_id INTEGER NOT NULL,
    ingredient_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    unit TEXT NOT NULL,
    cost REAL DEFAULT 0,
    remarks TEXT,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id),
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);

-- 配方工艺表
CREATE TABLE IF NOT EXISTS recipe_process (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_id INTEGER NOT NULL,
    step_no INTEGER NOT NULL,
    action TEXT NOT NULL,
    description TEXT,
    time_min REAL,
    temperature REAL,
    humidity REAL,
    remarks TEXT,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id)
);

-- 版本历史表
CREATE TABLE IF NOT EXISTS recipe_versions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_id INTEGER NOT NULL,
    version TEXT NOT NULL,
    changes TEXT,
    changed_by TEXT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_recipes_category ON recipes(category);
CREATE INDEX IF NOT EXISTS idx_recipes_status ON recipes(status);
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_recipe ON recipe_ingredients(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_process_recipe ON recipe_process(recipe_id);
