const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');

const DATA_PATH = path.join(__dirname, '..', 'Data', 'suggestions.json');

function readData(){
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}
function writeData(arr){
  fs.writeFileSync(DATA_PATH, JSON.stringify(arr, null, 2));
}

router.get('/', (req, res) => {
  const q = (req.query.query || '').toLowerCase();
  const data = readData();
  const filtered = data.filter(d => d.label.toLowerCase().includes(q));
  res.json(filtered);
});

router.post('/', (req, res) => {
  const body = req.body;
  if(!body || !body.label) return res.status(400).json({error:'label required'});
  const data = readData();
  const newItem = { id: nanoid(6), label: body.label, type: body.type || 'user' };
  data.push(newItem);
  writeData(data);

  // broadcast to ws clients if available
  const wss = req.app.locals.wss;
  if (wss) {
    const message = JSON.stringify({ type: 'suggestion_added', payload: newItem });
    wss.clients.forEach(client => {
      if (client.readyState === 1) client.send(message);
    });
  }

  res.json(newItem);
});

module.exports = router;
