module.exports = {
  apps: [{
    name: 'openclaw',
    script: 'npm',
    args: 'start',
    cwd: '/home/ubuntu/knowledge-base/openclaw',
    env: {
      NODE_ENV: 'production'
    }
  }, {
    name: 'webhook',
    script: 'python3',
    args: '-m http.server 8000',
    cwd: '/home/ubuntu/knowledge-base'
  }]
}
