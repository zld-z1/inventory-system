// 这个文件运行在 Vercel 的服务器上，用户看不到，安全中转请求
export default async function handler(req, res) {
    // 允许跨域
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // 从 Vercel 环境变量中读取数据库地址（绝对不暴露给前端）
    const BIN_URL = process.env.BIN_URL;

    if (!BIN_URL) {
        return res.status(500).json({ error: '服务器未配置数据库地址' });
    }

    try {
        if (req.method === 'GET') {
            // 读取库存数据
            const response = await fetch(BIN_URL);
            const data = await response.json();
            return res.status(200).json(data);
        } else if (req.method === 'POST') {
            // 写入库存数据
            const { data } = req.body;
            const response = await fetch(BIN_URL, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();
            return res.status(200).json(result);
        } else {
            return res.status(405).json({ error: '方法不允许' });
        }
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}