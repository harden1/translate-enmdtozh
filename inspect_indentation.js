
import fs from 'fs';

const filePath = 'g:/didadida/translate-enmdtozh/SSH渗透测试/SKILL.zh.md';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

console.log('--- Inspecting Lines 860 to 900 ---');

for (let i = 859; i < 900; i++) {
    if (i >= lines.length) break;
    const line = lines[i];
    
    // Create a visual representation of whitespace
    let visual = '';
    for (let char of line) {
        const code = char.charCodeAt(0);
        if (code === 32) visual += '·'; // Space
        else if (code === 9) visual += '→'; // Tab
        else if (code < 32 || code > 126) visual += `[${code}]`;
        else visual += char;
    }
    
    console.log(`Line ${i + 1}: ${visual}`);
}
