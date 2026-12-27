import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const binName = process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss';
const tailwindBin = path.join(rootDir, 'node_modules', '.bin', binName);
const configPath = path.join(rootDir, 'tailwind.config.cjs');
const inputPath = path.join(rootDir, 'src', 'vendor', 'tailwind-input.css');
const outputPath = path.join(rootDir, 'src', 'vendor', 'tailwind-bundle.css');

if (!existsSync(tailwindBin)) {
  console.error(`[build:css] Error: Tailwind binary not found at ${tailwindBin}`);
  console.error('[build:css] Run `bun install` first to install tailwindcss@3.4.17.');
  process.exit(1);
}

try {
  execFileSync(
    tailwindBin,
    ['-c', configPath, '-i', inputPath, '-o', outputPath, '--minify'],
    {
      cwd: rootDir,
      stdio: 'inherit',
    }
  );
} catch (error) {
  const code = typeof error?.status === 'number' && error.status !== 0 ? error.status : 1;
  console.error(`[build:css] Tailwind build failed (exit ${code}).`);
  process.exit(code);
}

if (!existsSync(outputPath)) {
  console.error(`[build:css] Error: Expected output file missing at ${outputPath}`);
  process.exit(1);
}

const bytes = statSync(outputPath).size;
const kb = (bytes / 1024).toFixed(2);
console.log(`[build:css] Generated ${path.relative(rootDir, outputPath)} (${kb} KB, ${bytes} bytes).`);
