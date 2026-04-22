#!/bin/bash

# 检查磁盘空间
check_disk() {
    usage=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
    if [ $usage -gt 80 ]; then
        echo "⚠️ 磁盘空间不足: ${usage}%"
    fi
}

# 检查服务健康
check_health() {
    if curl -f http://localhost:3000/health > /dev/null 2>&1; then
        echo "✅ OpenClaw服务正常"
    else
        echo "❌ OpenClaw服务异常"
        pm2 restart openclaw
    fi
}

# 查看日志
view_logs() {
    echo "=== 最近10条处理记录 ==="
    tail -n 10 ~/knowledge-base/openclaw/logs/app.log
}

# 主循环
while true; do
    clear
    echo "=== 知识库系统监控面板 ==="
    echo "时间: $(date)"
    check_disk
    check_health
    view_logs
    sleep 30
done
