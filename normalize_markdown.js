
import fs from 'fs';

const filePath = 'g:/didadida/translate-enmdtozh/SSH渗透测试/SKILL.zh.md';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Normalize line endings to \n
content = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

// 2. Ensure Code Block fences are clean
// Replace lines that contain only ``` mixed with spaces to just ```
// And ensure proper spacing around fences if needed, but standardizing newlines is step 1.
// Also strip trailing spaces on lines.
const lines = content.split('\n');
const cleanedLines = lines.map(line => {
    // Trim trailing spaces only, keep indentation
    let trimmed = line.trimEnd();
    
    // If line is code fence, verify it doesn't have weird hidden whitespace
    if (trimmed.trim() === '```') {
        return '```';
    }
    return trimmed;
});

const newContent = cleanedLines.join('\n');

if (newContent !== fs.readFileSync(filePath, 'utf8')) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log('Normalized line endings and trailing spaces.');
} else {
    console.log('File was already normalized.');
}
