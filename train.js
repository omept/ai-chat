/*
Helper to run pseudo-training from CLI.
Usage: node train.js
*/
import { getTrainingUsers } from './db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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

export async function pseudoTrain() {

  const dir = path.join(__dirname, 'data');
  const out = path.join(dir, 'trained_data.jsonl');
  const flag = path.join(dir, 'trained.flag');

  if (fs.existsSync(out) && fs.existsSync(flag)) {
    const m = 'Pseudo training has been previously executed. Process cancelled.'
    terminalLogger(m)
    return m;
  };


  let users = await getTrainingUsers();
  if (!users || users.length === 0) {
    terminalLogger('No users found in DB, using default users.');
    users = DEFAULT_USERS;
  }

  const trainingData = [];

  users.forEach((u) => {
      const q = `I am ${u.fullname}, originally from ${u.country_of_origin} now in ${u.country_of_residence}. I need help with ${u.purpose}.`;
      const a = `Hello ${u.fullname},\n\nI understand your situation as someone from the African diaspora. Here are steps: 1) Research local community orgs. 2) Prepare your paperwork: list specific documents. 3) Connect with mentors online.\n\nWarmly.`;
      trainingData.push({ prompt: q, completion: a });
  });


  if (!fs.existsSync(dir)) fs.mkdirSync(dir);

  fs.writeFileSync(out, trainingData.map(e => JSON.stringify(e)).join('\n'));
  fs.writeFileSync(path.join(dir, 'trained.flag'), 'trained');
 
  if (process.argv[1] === fileURLToPath(import.meta.url)) {
    terminalLogger('Wrote', out);
    return
  }

  return 'Wrote ' + out;
}

function terminalLogger(...s){
   if (process.argv[1] === fileURLToPath(import.meta.url)) {
    console.log(s);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  pseudoTrain().catch(console.error);
}
