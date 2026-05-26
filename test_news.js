import fs from 'fs';

const env = fs.readFileSync('.env.local', 'utf8');
const match = env.match(/VITE_NEWS_API_KEY=(.+)/);
if (!match) {
  console.log("No API key found in .env.local");
  process.exit(1);
}
const apiKey = match[1].trim();

const date = new Date();
date.setFullYear(date.getFullYear() - 1);
const from = date.toISOString().split('T')[0];

const url = `https://newsapi.org/v2/everything?q=Retiro&from=${from}&language=es&sortBy=publishedAt&pageSize=5&apiKey=${apiKey}`;
console.log("Fetching:", url.replace(apiKey, 'HIDDEN'));

fetch(url)
  .then(r => r.json().then(data => ({ status: r.status, data })))
  .then(console.log)
  .catch(console.error);
