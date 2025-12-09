const sqlite3 = require('sqlite3');
const path = require('path');
const fs = require('fs');
const DBPATH = path.join(__dirname, 'data', 'users.db');
if (!fs.existsSync(path.join(__dirname, 'data'))) fs.mkdirSync(path.join(__dirname, 'data'));
const db = new sqlite3.Database(DBPATH);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullname TEXT,
    country_of_origin TEXT,
    country_of_residence TEXT,
    purpose TEXT,
    preferred_language TEXT,
    extra JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

module.exports = {
  insertUser: (user) => new Promise((resolve, reject) => {
    const q = `INSERT INTO users (fullname,country_of_origin,country_of_residence,purpose,preferred_language,extra) VALUES (?,?,?,?,?,?)`;
    db.run(q, [user.fullname, user.country_of_origin, user.country_of_residence, user.purpose, user.preferred_language, JSON.stringify(user.extra || {})], function(err) {
      if (err) return reject(err);
      resolve(this.lastID);
    });
  }),
  getUser: (id) => new Promise((resolve, reject) => {
    db.get(`SELECT * FROM users WHERE id = ?`, [id], (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  }),
  getAllUsers: () => new Promise((resolve, reject) => {
    db.all(`SELECT * FROM users`, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  })
};
