#!/bin/bash

cd ~/knowledge-base

# 检查是否有新文件
if [[ -n $(git status --porcelain) ]]; then
    echo "发现新文章，正在同步到 GitHub..."
    
    # 添加所有更改
    git add .
    
    # 提交
    git commit -m "自动归档: $(date '+%Y-%m-%d %H:%M:%S')"
    
    # 推送
    git push origin main
    
    echo "✅ 同步完成"
else
    echo "没有新文件需要同步"
fi
