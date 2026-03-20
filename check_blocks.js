
import fs from 'fs';

const filePath = 'g:/didadida/translate-enmdtozh/SSH渗透测试/SKILL.zh.md';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

let inCodeBlock = false;
let codeBlockStartLine = -1;

console.log('--- Scanning for Code Blocks ---');

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Check for triple backticks
    if (trimmed.startsWith('```')) {
        if (!inCodeBlock) {
            inCodeBlock = true;
            codeBlockStartLine = i + 1;
            console.log(`Open Code Block at line ${i + 1}: ${trimmed}`);
        } else {
            inCodeBlock = false;
            console.log(`Close Code Block at line ${i + 1}: ${trimmed}`);
        }
    }
}

if (inCodeBlock) {
    console.error(`ERROR: Unclosed Code Block starting at line ${codeBlockStartLine}`);
} else {
    console.log('All Code Blocks seem balanced.');
}
