const http = require('http');

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/execute') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
    });
    req.on('end', () => {
      const payload = JSON.parse(body || '{}');
      const result = {
        ok: true,
        task: payload.task || '',
        message: '模拟 Agent 已收到任务，插件骨架已连通。',
        steps: [
          '读取当前页面上下文',
          '生成简要执行计划',
          '返回结构化结果'
        ],
        timestamp: new Date().toISOString()
      };

      res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
      res.end(JSON.stringify(result));
    });
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('AI Browser Agent server is running');
});

server.listen(3001, '127.0.0.1', () => {
  console.log('Agent server listening on http://127.0.0.1:3001');
});
