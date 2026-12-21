const fs = require('fs');
const path = require('path');

function stripLanguagePie(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`SVG not found: ${filePath}`);
    process.exit(1);
  }

  const svg = fs.readFileSync(filePath, 'utf-8');
  const startMarker = '<g transform="translate(40, 520)">';
  const startIdx = svg.indexOf(startMarker);

  if (startIdx === -1) {
    console.log('Language pie group not found; no changes made.');
    return;
  }

  let depth = 0;
  let pos = startIdx;
  let endIdx = -1;

  while (pos < svg.length) {
    const nextOpen = svg.indexOf('<g', pos);
    const nextClose = svg.indexOf('</g>', pos);

    if (nextClose === -1) {
      break;
    }

    if (nextOpen !== -1 && nextOpen < nextClose) {
      const charAfter = svg[nextOpen + 2];
      if (charAfter === '>' || charAfter === ' ' || charAfter === '\n' || charAfter === '\r' || charAfter === '\t') {
        depth += 1;
      }
      pos = nextOpen + 2;
    } else {
      depth -= 1;
      pos = nextClose + 4;
      if (depth === 0) {
        endIdx = pos;
        break;
      }
    }
  }

  if (endIdx === -1) {
    console.error('Could not find matching closing </g> for language pie group.');
    process.exit(1);
  }

  const updated = svg.slice(0, startIdx) + svg.slice(endIdx);
  fs.writeFileSync(filePath, updated, 'utf-8');
  console.log(`Removed language pie group (${endIdx - startIdx} chars) from ${filePath}`);
}

const targetSvg = path.join(__dirname, '..', 'profile-3d-contrib', 'profile-night-green.svg');
stripLanguagePie(targetSvg);
