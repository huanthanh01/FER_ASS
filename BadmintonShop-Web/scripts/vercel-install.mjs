import { execFileSync } from 'child_process';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';

const rootDir = fileURLToPath(new URL('../..', import.meta.url));
const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';

execFileSync(npmBin, ['install', '--no-package-lock'], {
  cwd: rootDir,
  stdio: 'inherit',
});

const rolldownVer = JSON.parse(
  readFileSync(new URL('../../node_modules/rolldown/package.json', import.meta.url), 'utf8')
).version;
const oxideVer = JSON.parse(
  readFileSync(new URL('../../node_modules/@tailwindcss/oxide/package.json', import.meta.url), 'utf8')
).version;
const lightningVer = JSON.parse(
  readFileSync(new URL('../../node_modules/lightningcss/package.json', import.meta.url), 'utf8')
).version;

execFileSync(
  npmBin,
  [
    'install',
    '--no-save',
    `@rolldown/binding-linux-x64-gnu@${rolldownVer}`,
    `@tailwindcss/oxide-linux-x64-gnu@${oxideVer}`,
    `lightningcss-linux-x64-gnu@${lightningVer}`,
  ],
  { cwd: rootDir, stdio: 'inherit' }
);
