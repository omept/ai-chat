/*
Helper to run pseudo-training from CLI.
Usage: node train.js
*/
import db from './db.js';
import fs from 'fs';
import path from 'path';

const __dirname = import.meta.dirname;

// Default users if DB is empty
const DEFAULT_USERS = [
  { fullname: 'Samwise Uju', country_of_origin: 'Nigeria', country_of_residence: 'USA', purpose: 'career guidance' },
  { fullname: 'Okpoloki Sam', country_of_origin: 'Ghana', country_of_residence: 'UK', purpose: 'study abroad advice' },
  { fullname: 'Agbalumo Jiriri', country_of_origin: 'Kenya', country_of_residence: 'Canada', purpose: 'job search' },
  { fullname: 'George Ndubuisi', country_of_origin: 'Zimbabwe', country_of_residence: 'Turkiye', purpose: 'chilling' },
  { fullname: 'Mmaduako Gbogbo', country_of_origin: 'Uganda', country_of_residence: 'France', purpose: 'legal help' },
  { fullname: 'Weputaya Kosie', country_of_origin: 'Cameroon', country_of_residence: 'Italy', purpose: 'housing' },
  { fullname: 'Olaniyi Gwogwo', country_of_origin: 'Senegal', country_of_residence: 'Netherlands', purpose: 'language learning' },
  { fullname: 'Megida Sabongeri', country_of_origin: 'Morocco', country_of_residence: 'Spain', purpose: 'financial advice' },
  { fullname: 'Saidatu Suliamon', country_of_origin: 'Egypt', country_of_residence: 'Australia', purpose: 'healthcare info' },
  { fullname: 'Feranmi Idi', country_of_origin: 'Tanzania', country_of_residence: 'Sweden', purpose: 'cultural integration' },
];

async function run() {
  const users = await db.getAllUsers();
   if (!users || users.length === 0) {
    console.log('No users found in DB, using default users.');
    users = DEFAULT_USERS;
  }

  const trainingData = [];

  users.forEach((u) => {
    for (let i=0;i<5;i++) {
      const q = `I am ${u.fullname}, originally from ${u.country_of_origin} now in ${u.country_of_residence}. I need help with ${u.purpose}.`;
      const a = `Hello ${u.fullname},\n\nI understand your situation as someone from the African diaspora. Here are steps: 1) Research local community orgs. 2) Prepare your paperwork: list specific documents. 3) Connect with mentors online.\n\nWarmly.`;
      trainingData.push({ prompt: q, completion: a });
    }
  });

  const dir = path.join(__dirname, 'data');

  if (!fs.existsSync(dir)) fs.mkdirSync(dir);

  const out = path.join(dir, 'trained_data.jsonl');
  fs.writeFileSync(out, trainingData.map(e=>JSON.stringify(e)).join('\n'));
  fs.writeFileSync(path.join(dir, 'trained.flag'), 'trained');
  console.log('Wrote', out);

}

run().catch(console.error);
