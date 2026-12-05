const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..');
const dst = path.join(__dirname, 'app');
const skip = new Set(['.git', 'supabase', 'desktop']);

fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });

function copyDir(from, to) {
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(target, { recursive: true });
      copyDir(source, target);
    } else {
      fs.copyFileSync(source, target);
    }
  }
}

copyDir(src, dst);

fs.mkdirSync(path.join(__dirname, 'build'), { recursive: true });
fs.copyFileSync(
  path.join(src, 'assets', 'icons', 'icon-512.png'),
  path.join(__dirname, 'build', 'icon.png')
);

console.log('Desktop snapshot ready:', dst);
