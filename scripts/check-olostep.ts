import dotenv from 'dotenv';
import path from 'path';

// Load .env.local then .env
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const apiKey = process.env.OLOSTEP_API_KEY;

async function checkOlostep() {
  console.log('--- Checking Olostep API Key & Scrape Endpoint ---');
  if (!apiKey) {
    console.error('ERROR: OLOSTEP_API_KEY is not defined in .env.local or environment.');
    process.exit(1);
  }

  console.log(`Using API key: ${apiKey.slice(0, 10)}...`);
  const startTime = Date.now();

  try {
    const res = await fetch('https://api.olostep.com/v1/scrapes', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url_to_scrape: 'https://example.com',
        formats: ['markdown'],
      }),
    });

    const data = await res.json();
    const latency = Date.now() - startTime;

    if (!res.ok) {
      console.error(`ERROR: Olostep returned HTTP ${res.status}:`, JSON.stringify(data, null, 2));
      process.exit(1);
    }

    console.log(`SUCCESS: Olostep Scrape completed in ${latency}ms!`);
    console.log('Scrape ID:', data.id);
    console.log('Markdown Content Preview:');
    console.log((data.result?.markdown_content || '').slice(0, 200) + '...\n');
    console.log('Olostep is fully operational.');
  } catch (err: any) {
    console.error('ERROR connecting to Olostep:', err.message);
    process.exit(1);
  }
}

checkOlostep();
