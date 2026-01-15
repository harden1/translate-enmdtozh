import fg from 'fast-glob';
import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import { processMarkdown } from './processor.js';

async function main() {
  const args = process.argv.slice(2);
  const targetDir = args[0] || '.';

  console.log(chalk.blue(`Starting translation in: ${targetDir}`));

  // 查找所有 .md 文件，排除 node_modules 和已翻译的文件
  const entries = await fg(['**/*.md'], {
    cwd: targetDir,
    ignore: ['**/node_modules/**', '**/*.zh.md', '**/README.md', 'skills/skills.md'], // 排除说明文件和已翻译文件
    absolute: true,
  });

  console.log(chalk.cyan(`Found ${entries.length} markdown files to process.`));

  for (const file of entries) {
    console.log(chalk.yellow(`Processing: ${path.relative(process.cwd(), file)}`));

    try {
      const content = await fs.readFile(file, 'utf-8');
      
      const translatedContent = await processMarkdown(content);
      
      // 生成输出路径： file.md -> file.zh.md
      const parsedPath = path.parse(file);
      const newFileName = `${parsedPath.name}.zh${parsedPath.ext}`;
      const outputPath = path.join(parsedPath.dir, newFileName);

      await fs.writeFile(outputPath, translatedContent, 'utf-8');
      console.log(chalk.green(`✓ Translated: ${path.relative(process.cwd(), outputPath)}`));
      
    } catch (error) {
      console.error(chalk.red(`✗ Failed to process ${file}:`), error);
    }
  }

  console.log(chalk.blue('All tasks completed.'));
}

main().catch(err => {
  console.error(chalk.red('Fatal Error:'), err);
  process.exit(1);
});
