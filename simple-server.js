const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());

// 创建必要的目录
['raw', 'processed', 'logs'].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Git 自动同步函数
function syncToGitHub(callback) {
    console.log('🔄 正在同步到 GitHub...');
    
    exec('cd /root/knowledge-base && git add . && git commit -m "归档新文章" && git push origin main', 
        (error, stdout, stderr) => {
            if (error) {
                console.log('⚠️ Git同步失败:', error.message);
                if (callback) callback(false, error.message);
            } else {
                console.log('✅ 已同步到 GitHub');
                if (callback) callback(true, stdout);
            }
        });
}

// 文章归档接口
app.post('/api/archive', (req, res) => {
    const { url } = req.body;
    console.log(`📥 收到文章: ${url}`);
    
    // 创建临时Python脚本
    const scriptPath = '/tmp/archive_weixin.py';
    const pythonScript = `#!/usr/bin/env python3
import sys, json, requests, re, hashlib
from datetime import datetime
from bs4 import BeautifulSoup

url = sys.argv[1]
try:
    headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
    resp = requests.get(url, headers=headers, timeout=30)
    soup = BeautifulSoup(resp.text, 'html.parser')
    
    title = soup.find('h1')
    if not title:
        title = soup.find('title')
    title = title.text.strip() if title else '无标题'
    
    # 提取正文
    content = soup.find('div', {'id': 'js_content'})
    if not content:
        content = soup.find('article')
    text = content.text.strip()[:5000] if content else resp.text[:2000]
    
    # 保存文件
    article_id = hashlib.md5(url.encode()).hexdigest()[:8]
    filename = f"/root/knowledge-base/processed/{datetime.now().strftime('%Y%m%d_%H%M%S')}_{article_id}.md"
    
    md_content = f'''---
title: {title}
source: {url}
date: {datetime.now().isoformat()}
id: {article_id}
---

# {title}

> 原文链接: [{url}]({url})
> 归档时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

## 内容摘要
{text[:500]}

## 完整内容
{text}

---
*自动归档自微信文章*
'''
    
    with open(filename, 'w', encoding='utf-8') as f:
        f.write(md_content)
    
    print(json.dumps({'success': True, 'title': title, 'file': filename}))
except Exception as e:
    print(json.dumps({'success': False, 'error': str(e)}))
`;
    
    fs.writeFileSync(scriptPath, pythonScript);
    fs.chmodSync(scriptPath, '755');
    
    exec(`python3 ${scriptPath} "${url}"`, (error, stdout, stderr) => {
        fs.unlinkSync(scriptPath);
        if (error) {
            res.status(500).json({ success: false, error: stderr });
        } else {
            try {
                const result = JSON.parse(stdout);
                // 文章保存成功后，自动同步到 GitHub
                if (result.success) {
                    syncToGitHub();
                }
                res.json(result);
            } catch(e) {
                res.json({ success: true, output: stdout });
            }
        }
    });
});

// 手动触发 GitHub 同步的接口
app.post('/api/sync', (req, res) => {
    syncToGitHub((success, message) => {
        if (success) {
            res.json({ success: true, message: '同步成功' });
        } else {
            res.json({ success: false, message: '同步失败: ' + message });
        }
    });
});

// 查看知识库列表
app.get('/api/knowledge', (req, res) => {
    const processedPath = path.join(__dirname, 'processed');
    fs.readdir(processedPath, (err, files) => {
        if (err) return res.json({ files: [] });
        const mdFiles = files.filter(f => f.endsWith('.md')).map(f => ({
            name: f,
            path: `/knowledge/${f}`,
            size: fs.statSync(path.join(processedPath, f)).size,
            modified: fs.statSync(path.join(processedPath, f)).mtime
        }));
        res.json({ files: mdFiles, count: mdFiles.length });
    });
});

// 查看具体文章
app.get('/knowledge/:filename', (req, res) => {
    const filePath = path.join(__dirname, 'processed', req.params.filename);
    if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
    } else {
        res.status(404).send('文章不存在');
    }
});

// 健康检查
app.get('/health', (req, res) => {
    const processedCount = fs.readdirSync('processed').filter(f => f.endsWith('.md')).length;
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        service: 'knowledge-base',
        stats: {
            processed_articles: processedCount,
            raw_files: fs.readdirSync('raw').length
        }
    });
});

// 根路径
app.get('/', (req, res) => {
    res.json({
        name: '个人知识库系统',
        version: '2.0.0',
        endpoints: {
            'POST /api/archive': '归档文章',
            'GET /api/knowledge': '查看知识库列表',
            'POST /api/sync': '手动同步到 GitHub',
            'GET /knowledge/:filename': '查看具体文章',
            'GET /health': '健康检查'
        }
    });
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n✅ 知识库服务已启动`);
    console.log(`📍 监听地址: http://0.0.0.0:${PORT}`);
    console.log(`📚 可用端点:`);
    console.log(`   POST http://localhost:${PORT}/api/archive - 归档文章`);
    console.log(`   GET  http://localhost:${PORT}/api/knowledge - 查看知识库`);
    console.log(`   POST http://localhost:${PORT}/api/sync - 手动同步到 GitHub`);
    console.log(`   GET  http://localhost:${PORT}/health - 健康检查`);
    console.log(`\n💡 提示: 按 Ctrl+C 停止服务\n`);
});
