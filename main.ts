import fs from 'node:fs';
import path from 'node:path';

function readEntry(readmeContent: string): string {
  const lines = readmeContent.split(/\r?\n/);
  let entryLine = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('# ')) {
      if (lines[i + 1] === '' && lines[i + 2]) {
        entryLine = lines[i + 2];
        break;
      }
    }
  }

  if (!entryLine) {
    for (const line of lines) {
      if (
        line.trim() !== '' &&
        !line.startsWith('[![') &&
        !line.startsWith('#') &&
        !line.includes('Made on [make.fun]')
      ) {
        entryLine = line;
        break;
      }
    }
  }
  return entryLine;
}

const readmePath = path.resolve('README.md');
const readmeContent = fs.readFileSync(readmePath, 'utf8');
const entryLine = readEntry(readmeContent);

console.log(entryLine);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outputDir) {
  const resolvedOutputDir = path.resolve(outputDir);
  fs.mkdirSync(resolvedOutputDir, { recursive: true });

  fs.copyFileSync(readmePath, path.join(resolvedOutputDir, 'README.md'));

  const licensePath = path.resolve('LICENSE');
  if (fs.existsSync(licensePath)) {
    fs.copyFileSync(licensePath, path.join(resolvedOutputDir, 'LICENSE'));
  }

  const dossier = { entry: entryLine };
  fs.writeFileSync(
    path.join(resolvedOutputDir, 'dossier.json'),
    JSON.stringify(dossier, null, 2) + '\n',
    'utf8'
  );
}
