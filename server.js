import express from 'express';
import bodyParser from 'body-parser';
import fetch from 'node-fetch';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import dotenv from 'dotenv';
import { getUser, insertUser } from './db.js';
import { pseudoTrain } from './train.js';


dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = import.meta.dirname;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cors());

const OPENAI_KEY = process.env.OPENAI_API_KEY || null;
const BASE_MODEL = process.env.BASE_MODEL || 'gpt-4.1-nano';
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

function mockBaseResponse(user) {
  return `Hello ${user.fullname},\n\nI’m glad you reached out. Based on your purpose (${user.purpose}) and background from ${user.country_of_origin}, here are 3 clear next steps:\n1) Research local resources in ${user.country_of_residence}.\n2) Network with diaspora communities.\n3) Prepare your documents.\n\nWarmly,\nYour AI Assistant`;
}

async function callOpenAI(systemPrompt, messages) {
  if (!OPENAI_KEY) return { text: "(mock) No OPENAI_API_KEY provided. Set OPENAI_API_KEY to use real LLM.", raw: null };
  const url = 'https://api.openai.com/v1/chat/completions';
  const body = {
    model: BASE_MODEL,
    messages: [{ role: 'system', content: systemPrompt }, ...messages],
    temperature: 0.7,
    max_tokens: 600
  };
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_KEY}`
    },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  const text = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : JSON.stringify(data);
  return { text };
}

// Save user info
app.post('/collect', async (req, res) => {
  try {
    const user = req.body;
    if (!user || !user.fullname) return res.status(400).json({ error: 'missing user fullname' });
    const id = await insertUser(user);
    res.json({ ok: true, id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.post('/generate', async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await getUser(userId);
    if (!user) return res.status(404).json({ error: 'user not found' });
    if (!OPENAI_KEY) {
      const text = mockBaseResponse(user);
      return res.json({ model: 'base-mock', text });
    }
    const lang = user.preferred_language || "English";
    const system = `You are a helpful yet unhinged warm assistant. Follow these rules: address user by name, tailor to African diaspora experiences, give actionable steps, warm supportive tone, and in simple clear ${lang}.`;
    const prompt = `User info:\nFullname: ${user.fullname}\nOrigin: ${user.country_of_origin}\nResidence: ${user.country_of_residence}\nPurpose: ${user.purpose}\nPreferred Language: ${user.preferred_language}\n\nWrite a personalized message of ~200-350 words, address the user by name, include 3 actionable steps, and keep tone warm.`;
    const resp = await callOpenAI(system, [{ role: 'user', content: prompt }]);
    res.json({ model: 'base', text: resp.text, raw: resp.raw });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Pseudo-training endpoint
app.post('/train', async (req, res) => {
  try {

    const message = await pseudoTrain();
    const outPath = path.join(DATA_DIR, 'trained_data.jsonl');

    res.json({ ok: true, message, path: outPath });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.post('/generate-trained', async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await getUser(userId);
    if (!user) return res.status(404).json({ error: 'user not found' });
    const trainedPath = path.join(DATA_DIR, 'trained_data.jsonl');
    const trainedFlag = fs.existsSync(path.join(DATA_DIR, 'trained.flag'));
    let fewShot = '';
    if (trainedFlag && fs.existsSync(trainedPath)) {
      const lines = fs.readFileSync(trainedPath, 'utf8').trim().split('\n').slice(0, 6);
      lines.forEach((ln, idx) => {
        try {
          const obj = JSON.parse(ln);
          fewShot += `Example ${idx + 1} - Q: ${obj.prompt}\nA: ${obj.completion}\n\n`;
        } catch (e) { }
      });
    }
    const lang = user.preferred_language || "English";
    if (!OPENAI_KEY) {
      const text = `(mock trained) Hello ${user.fullname}, this is a trained-ish response. Based on your purpose ${user.purpose}, here are 3 targeted steps: 1) ... 2) ... 3) ... \n(Enable OPENAI_API_KEY to get real outputs in ${lang})`;
      return res.json({ model: 'trained-mock', text });
    }
    const system = `You are a helpful yet unhinged warm assistant following the training style: address user by name, African diaspora framing, actionable steps, warm tone, and in simple ${lang}.`;
    const prompt = `${fewShot}\nNow produce a personalized message for ${user.fullname} (origin: ${user.country_of_origin}, residence: ${user.country_of_residence}) who needs help with: ${user.purpose}. Include 3 concrete next steps.`;
    const resp = await callOpenAI(system, [{ role: 'user', content: prompt }]);
    res.json({ model: 'trained', text: resp.text, raw: resp.raw });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.get('/health-servercheck', (req, res) => {
  res.json({ status: 'ok' });
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('Server listening on', PORT);
});
