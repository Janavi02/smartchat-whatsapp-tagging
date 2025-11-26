const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const suggestions = require('./routes/suggestions');
const http = require('http');
const WebSocket = require('ws');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/suggestions', suggestions);

// health
app.get('/api/health', (req, res) => res.json({ ok: true }));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
app.locals.wss = wss;

wss.on('connection', (ws) => {
  console.log('WS client connected');
  ws.send(JSON.stringify({ type:'hello', payload:'connected' }));
  ws.on('message', (msg) => {
    // simply log
    console.log('ws recv:', msg.toString());
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`SmartChat backend listening on ${PORT}`);
});
