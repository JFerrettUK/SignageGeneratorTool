import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zip from 'bestzip';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const pluginDirectoryName = 'runthings-contacta-signage-generator-tool';
const buildDirectory = path.join(projectRoot, 'build');
const zipFilePath = path.join(buildDirectory, `${pluginDirectoryName}.zip`);

await mkdir(buildDirectory, { recursive: true });
await rm(zipFilePath, { force: true });

await zip({
  cwd: projectRoot,
  source: pluginDirectoryName,
  destination: zipFilePath,
});

console.log(`Created ${path.relative(projectRoot, zipFilePath)}`);
