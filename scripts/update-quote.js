const fs = require('fs');
const path = require('path');

function updateDailyQuote() {
  const readmePath = path.join(__dirname, '..', 'README.md');
  const quotesPath = path.join(__dirname, '..', 'data', 'quotes.json');

  if (!fs.existsSync(readmePath)) {
    console.error(`README not found at: ${readmePath}`);
    process.exit(1);
  }

  if (!fs.existsSync(quotesPath)) {
    console.error(`Quotes file not found at: ${quotesPath}`);
    process.exit(1);
  }

  const quotes = JSON.parse(fs.readFileSync(quotesPath, 'utf-8'));
  if (!Array.isArray(quotes) || quotes.length === 0) {
    console.error('Quotes list is empty.');
    process.exit(1);
  }

  const currentReadme = fs.readFileSync(readmePath, 'utf-8');
  const quoteRegex = /<!--START_SECTION:quote-->[\s\S]*?<!--END_SECTION:quote-->/;
  const match = currentReadme.match(quoteRegex);

  if (!match) {
    console.error('Quote placeholder tags <!--START_SECTION:quote--> not found in README.md');
    process.exit(1);
  }

  const currentBlock = match[0];
  const urlMatch = currentBlock.match(/quote=([^&"]+)/);
  const currentQuote = urlMatch ? decodeURIComponent(urlMatch[1]) : '';

  const candidates = quotes.length > 1
    ? quotes.filter((item) => item.quote !== currentQuote)
    : quotes;

  const selected = candidates[Math.floor(Math.random() * candidates.length)];
  const encodedQuote = encodeURIComponent(selected.quote);
  const encodedAuthor = encodeURIComponent(selected.author);

  const quoteUrl = `https://readme-daily-quotes.vercel.app/api?author=${encodedAuthor}&quote=${encodedQuote}&theme=dark&bg_color=231d19&author_color=f59e0b&accent_color=d97706`;

  const newSection = `<!--START_SECTION:quote-->
<p align="center">
  <img src="${quoteUrl}" alt="${selected.author} Quote" />
</p>
<!--END_SECTION:quote-->`;

  const updatedReadme = currentReadme.replace(quoteRegex, newSection);
  fs.writeFileSync(readmePath, updatedReadme, 'utf-8');
  console.log(`Successfully updated quote: "${selected.quote}" - ${selected.author}`);
}

updateDailyQuote();
