#!/bin/bash

echo "=== 测试知识库自动化流程 ==="

# 1. 测试下载功能
echo "1. 测试文章下载..."
curl -X POST http://localhost:3000/api/test_download \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com/test-article"}'

# 2. 测试Skills处理
echo "2. 测试知识整理..."
cd ~/knowledge-base/skills
python3 knowledge_manager.py

# 3. 测试GitHub上传
echo "3. 测试GitHub同步..."
cd ~/knowledge-base/processed
git add .
git commit -m "Test: 自动化测试提交"
git push

# 4. 检查服务状态
echo "4. 检查服务状态..."
pm2 status

echo "=== 测试完成 ==="
