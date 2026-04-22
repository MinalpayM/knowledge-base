#!/bin/bash

# 启动OpenClaw服务
cd ~/knowledge-base/openclaw
npm start &

# 启动Webhook监听
cd ~/knowledge-base
python3 -m http.server 8000 &

# 监控服务状态
echo "服务已启动"
echo "OpenClaw: http://localhost:3000"
echo "Webhook: http://localhost:8000/webhook"
