const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const crypto = require('crypto');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));

// VULN 1: hardcoded secret in source code
const API_SECRET = "S3cr3t-Pa55w0rd-DoNotCommit";

const db = new sqlite3.Database(':memory:');
db.serialize(() => {
  db.run("CREATE TABLE users (id INT, name TEXT, pass TEXT)");
  // VULN 2: passwords hashed with weak MD5
  const md5 = (s) => crypto.createHash('md5').update(s).digest('hex');
  db.run("INSERT INTO users VALUES (1,'admin', ?)", md5('admin123'));
});

app.get('/', (req, res) => {
  res.send('<h1>VulnPortal</h1><a href="/search?q=test">Search</a>');
});

// VULN 3: SQL Injection (string concatenation)
// VULN 4: Reflected XSS (raw echo of user input)
app.get('/search', (req, res) => {
  const q = req.query.q;
  const sql = "SELECT name FROM users WHERE name = '" + q + "'";
  db.all(sql, (err, rows) => {
    res.send("You searched for: " + q + "<br>Result: " + JSON.stringify(rows || err));
  });
});

app.listen(3000, () => console.log('VulnPortal on http://localhost:3000'));
