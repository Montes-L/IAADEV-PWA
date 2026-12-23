#!/usr/bin/env node
// Standard IA — vérifie que la doc ne contredit pas le code. Lancé par `pnpm docs:check`,
// donc par `pnpm check` et la CI. Sans dépendance ; un contrôle est sauté si son fichier manque.
// Fichier du standard : le modifier dans ~/travaux/standard-ia/scripts/, puis relancer sync.mjs.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const SEMVER = String.raw`\d+\.\d+\.\d+`;
const SKIPPED_DIRS = new Set(['node_modules', 'dist', 'build', 'coverage', '.git']);
const errors = [];
const passed = [];

function read(path) {
  const full = join(root, path);
  return existsSync(full) ? readFileSync(full, 'utf8') : null;
}

// Fichiers réels uniquement : les liens symboliques (ex. CLAUDE.md) sont ignorés.
function listFiles(dir, extension) {
  if (!existsSync(join(root, dir))) {
    return [];
  }
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return SKIPPED_DIRS.has(entry.name) ? [] : listFiles(path, extension);
    }
    return entry.isFile() && entry.name.endsWith(extension) ? [path] : [];
  });
}

// 1. La version est la même dans tous les fichiers de release (AGENTS.md §6).
function checkVersions() {
  const pkg = read('package.json');
  if (pkg === null) {
    return;
  }
  const expected = JSON.parse(pkg).version;
  const sources = [
    ['README.md', new RegExp(String.raw`\*\*Version\s*:\*\*\s*\x60?v?(${SEMVER})`)],
    ['docker-compose.prod.yml', new RegExp(String.raw`_VERSION:-(${SEMVER})\}`)],
    ['CHANGELOG.md', new RegExp(String.raw`^## \[(${SEMVER})\]`, 'm')],
  ];
  const compared = ['package.json'];
  let ok = true;
  for (const [file, pattern] of sources) {
    const found = read(file)?.match(pattern)?.[1];
    if (found === undefined) {
      continue;
    }
    compared.push(file);
    if (found !== expected) {
      ok = false;
      errors.push(
        `${file} indique la version ${found}, package.json ${expected} : aligner les fichiers de release (AGENTS.md §6).`,
      );
    }
  }
  if (ok) {
    passed.push(`versions alignées (${expected}) : ${compared.join(', ')}`);
  }
}

// 2. Chaque table déclarée dans le code est documentée dans ARCHITECTURE.md.
function checkTables() {
  const architecture = read('ARCHITECTURE.md');
  if (architecture === null) {
    return;
  }
  const tables = new Set();
  for (const file of listFiles('src', '.ts')) {
    const source = readFileSync(join(root, file), 'utf8');
    for (const match of source.matchAll(/\b(?:sqliteTable|pgTable|mysqlTable)\(\s*['"`]([\w-]+)['"`]/g)) {
      tables.add(match[1]);
    }
  }
  const missing = [...tables].filter((table) => !architecture.includes(`\`${table}\``));
  for (const table of missing) {
    errors.push(`table \`${table}\` absente d'ARCHITECTURE.md : la documenter (AGENTS.md §5).`);
  }
  if (tables.size > 0 && missing.length === 0) {
    passed.push(`tables documentées dans ARCHITECTURE.md (${tables.size})`);
  }
}

// 3. Chaque variable d'env lue par la config figure dans .env.example (même commentée).
function checkEnv() {
  const config = read('src/server/config.ts');
  const example = read('.env.example');
  if (config === null || example === null) {
    return;
  }
  const declared = new Set([...config.matchAll(/^\s+([A-Z][A-Z0-9_]+)\s*:/gm)].map((m) => m[1]));
  const documented = new Set(
    [...example.matchAll(/^\s*#?\s*([A-Z][A-Z0-9_]+)=/gm)].map((m) => m[1]),
  );
  const missing = [...declared].filter((name) => !documented.has(name));
  for (const name of missing) {
    errors.push(`variable d'env ${name} absente de .env.example : l'ajouter (AGENTS.md §5).`);
  }
  if (declared.size > 0 && missing.length === 0) {
    passed.push(`variables d'env présentes dans .env.example (${declared.size})`);
  }
}

// 4. Aucune version publiée de l'appli n'est écrite en dur dans la doc (hors fichiers de release).
function checkHardcodedVersions() {
  const changelog = read('CHANGELOG.md');
  if (changelog === null) {
    return;
  }
  const released = new Set(
    [...changelog.matchAll(new RegExp(String.raw`^## \[(${SEMVER})\]`, 'gm'))].map((m) => m[1]),
  );
  if (released.size === 0) {
    return;
  }
  const rootDocs = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name);
  const docs = [...rootDocs, ...listFiles('docs', '.md'), ...listFiles('.agent', '.md')].filter(
    (file) => file !== 'CHANGELOG.md' && !file.endsWith('.local.md'),
  );
  const allowedLine = /\*\*Version\s*:\*\*|standard-ia:/;
  let ok = true;
  for (const file of docs) {
    readFileSync(join(root, file), 'utf8')
      .split('\n')
      .forEach((line, index) => {
        if (allowedLine.test(line)) {
          return;
        }
        const versions = [...line.matchAll(/(?<![\d.])(\d+\.\d+\.\d+)(?!\d|\.\d)/g)].map((m) => m[1]);
        for (const version of new Set(versions)) {
          if (released.has(version)) {
            ok = false;
            errors.push(
              `${file}:${index + 1} cite la version ${version} : écrire X.Y.Z ou renvoyer au CHANGELOG (AGENTS.md §0, source unique).`,
            );
          }
        }
      });
  }
  if (ok) {
    passed.push(`aucune version de l'appli écrite en dur dans la doc (${docs.length} fichiers)`);
  }
}

checkVersions();
checkTables();
checkEnv();
checkHardcodedVersions();

if (errors.length > 0) {
  process.stderr.write(`docs:check — ${errors.length} incohérence(s) :\n`);
  process.stderr.write(`${errors.map((error) => `  ✗ ${error}`).join('\n')}\n`);
  process.exit(1);
}
const details = passed.length > 0 ? passed.map((line) => `  ✓ ${line}`).join('\n') : '  (rien à vérifier)';
process.stdout.write(`docs:check OK\n${details}\n`);
