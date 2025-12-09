/*
Optional helper to run pseudo-training from CLI.
Usage: node train.js
*/
const db = require('./db');
const fs = require('fs');
const path = require('path');
async function run() {
  const users = await db.getAllUsers();
  const examples = [];
  users.forEach((u) => {
    for (let i=0;i<5;i++) {
      const q = `I am ${u.fullname}, originally from ${u.country_of_origin} now in ${u.country_of_residence}. I need help with ${u.purpose}.`;
      const a = `Hello ${u.fullname},\n\nI understand your situation as someone from the African diaspora. Here are steps: 1) Research local community orgs. 2) Prepare your paperwork: list specific documents. 3) Connect with mentors online.\n\nWarmly.`;
      examples.push({ prompt: q, completion: a });
    }
  });
  const dir = path.join(__dirname, 'data');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  const out = path.join(dir, 'trained_data.jsonl');
  fs.writeFileSync(out, examples.map(e=>JSON.stringify(e)).join('\n'));
  fs.writeFileSync(path.join(dir, 'trained.flag'), 'trained');
  console.log('Wrote', out);
}
run().catch(console.error);
