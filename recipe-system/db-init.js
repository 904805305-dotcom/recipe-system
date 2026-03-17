// 数据库连接
let db;
async function initDatabase() {
    try {
        // 检查数据库文件是否存在，不存在则创建空文件
        try {
            await fs.access(DB_FILE);
        } catch {
            // 文件不存在，创建空的 JSON 文件
            await fs.writeFile(DB_FILE, JSON.stringify({}, null, 2));
        }

        const adapter = new JSONFile(DB_FILE);
        db = new Low(adapter);

        // 读取数据库
        await db.read();

        // 初始化数据库结构
        if (!db.data) {
            db.data = {
                recipes: [],
                ingredients: [],
                versions: []
            };
        }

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
        }

        await db.write();
        console.log('✅ 数据库初始化完成');
        return db;
    } catch (err) {
        console.error('数据库初始化失败:', err);
        process.exit(1);
    }
}
