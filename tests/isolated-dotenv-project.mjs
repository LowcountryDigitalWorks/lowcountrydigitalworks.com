// Candidate test-only helper. No modifications to the original project.
import { cpSync, lstatSync, mkdtempSync, readlinkSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const inputs = ['astro.config.mjs', 'package.json', 'package-lock.json', 'src', 'public', 'brand', 'node_modules'];
const inside = (root, target) => {
  const rel = path.relative(root, target);
  return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
};

// Callers must use the staged CLI and cwd. The callback must finish synchronously,
// including any child processes. This is not a sandbox for untrusted same-user code.
export function withIsolatedDotenvProject(original, contents, action) {
  const source = realpathSync(original);
  const stage = mkdtempSync(path.join(tmpdir(), 'ldw-dotenv-project-'));
  try {
    for (const name of inputs) {
      const from = path.join(source, name);
      const dependencies = name === 'node_modules';
      cpSync(from, path.join(stage, name), {
        recursive: true,
        dereference: false,
        verbatimSymlinks: true,
        errorOnExist: true,
        force: false,
        filter(file) {
          const relative = path.relative(from, file);
          // Never copy dotenv files or Git metadata from a working tree.
          if (!dependencies && relative.split(path.sep).some(part => /^\.env(?:\.|$)/i.test(part) || part === '.git')) return false;
          if (lstatSync(file).isSymbolicLink()) {
            // npm-created relative bin symlinks may be retained only within the
            // staged dependency tree. Never copy links in source/asset inputs.
            const link = readlinkSync(file);
            if (!dependencies || path.isAbsolute(link) || !inside(from, path.resolve(path.dirname(file), link)) || !inside(from, realpathSync(file))) {
              throw new Error('Unsafe project input link: ' + path.relative(source, file));
            }
          }
          return true;
        },
      });
    }
    writeFileSync(path.join(stage, '.env'), contents, { flag: 'wx', mode: 0o600 });
    const result = action(stage);
    if (result && typeof result.then === 'function') throw new TypeError('Expected a synchronous staged build');
    return result;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
