import fs from 'node:fs';
import path from 'node:path';

const FALLBACK_ENTRY = "Grinding make.fun bounties at 3 AM doesn't break you; it just converts your remaining sanity into shipping velocity and pure, unadulterated cold code.";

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
  return entryLine || FALLBACK_ENTRY;
}

const readmePath = path.resolve('README.md');
let entryLine = FALLBACK_ENTRY;

if (fs.existsSync(readmePath)) {
  try {
    const readmeContent = fs.readFileSync(readmePath, 'utf8');
    entryLine = readEntry(readmeContent);
  } catch {
    // Fall back to embedded constant on read error
  }
}

console.log(entryLine);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outputDir) {
  try {
    const resolvedOutputDir = path.resolve(outputDir);
    fs.mkdirSync(resolvedOutputDir, { recursive: true });

    if (fs.existsSync(readmePath)) {
      fs.copyFileSync(readmePath, path.join(resolvedOutputDir, 'README.md'));
    }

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
  } catch {
    // Ignore output directory errors if any
  }
}

process.exit(0);
