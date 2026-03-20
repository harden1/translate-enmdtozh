
import fs from 'fs';
import path from 'path';

const filePath = 'g:/didadida/translate-enmdtozh/SSH渗透测试/SKILL.zh.md';

try {
  const content = fs.readFileSync(filePath, 'utf8');
  console.log(`File length: ${content.length}`);

  // Regex for invisible/problematic characters
  // \uFEFF: BOM
  // \u200B: Zero width space
  // \u00A0: Non-breaking space
  // \u2028: Line separator
  // \u2029: Paragraph separator
  // \u200C: Zero width non-joiner
  // \u200D: Zero width joiner
  const invisibleRegex = /[\uFEFF\u200B\u00A0\u2028\u2029\u200C\u200D]/g;
  
  let match;
  let found = false;
  let count = 0;
  
  while ((match = invisibleRegex.exec(content)) !== null) {
    found = true;
    count++;
    const charCode = match[0].charCodeAt(0).toString(16).toUpperCase();
    console.log(`Found char \\u${charCode} at index ${match.index}`);
    
    if (count >= 20) {
      console.log('... stopping report after 20 matches ...');
      break;
    }
  }

  if (!found) {
    console.log("No common invisible characters found.");
  } else {
    console.log(`Total suspicious characters found (first 20 reported).`);
    
    // Attempt to fix
    const cleaned = content.replace(invisibleRegex, (match) => {
        // Replace non-breaking space with normal space, others with empty string
        return match === '\u00A0' ? ' ' : '';
    });
    
    if (cleaned !== content) {
        fs.writeFileSync(filePath, cleaned, 'utf8');
        console.log("File has been cleaned and saved.");
    }
  }

} catch (err) {
  console.error("Error reading file:", err);
}
