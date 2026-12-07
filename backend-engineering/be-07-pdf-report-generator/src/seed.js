import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const RATINGS = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5 };

const db = new DatabaseSync('report.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    price REAL NOT NULL,
    rating INTEGER NOT NULL,
    url TEXT NOT NULL
  );
`);

const books = JSON.parse(readFileSync('seed-data/books.json', 'utf8'));
const insert = db.prepare('' +
    'INSERT INTO books (title, price, rating, url) VALUES (?, ?, ?, ?)');

db.exec('BEGIN');
try {
  db.exec('DELETE FROM books');
  for (const b of books) {
    insert.run(b.title, b.price_gbp, RATINGS[b.rating_text], b.product_url);
  }
  db.exec('COMMIT');
} catch (err) {
  db.exec('ROLLBACK');
  throw err;
}

const { n } = db.prepare('SELECT COUNT(*) AS n FROM books').get();
console.log(`books: ${n}`);
db.close();
