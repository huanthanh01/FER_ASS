import { execSync } from 'child_process';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');

const run = (cmd) => execSync(cmd, { cwd: rootDir, stdio: 'inherit' });

run('npm install --no-package-lock');

const getVer = (pkg) =>
  JSON.parse(readFileSync(path.join(rootDir, 'node_modules', pkg, 'package.json'), 'utf8')).version;

const bindings = [
  `@rolldown/binding-linux-x64-gnu@${getVer('rolldown')}`,
  `@tailwindcss/oxide-linux-x64-gnu@${getVer('@tailwindcss/oxide')}`,
  `lightningcss-linux-x64-gnu@${getVer('lightningcss')}`,
];

run(`npm install --no-save ${bindings.join(' ')}`);
