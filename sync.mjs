#!/usr/bin/env node
// Standard IA — installe ou met à jour le standard dans l'appli du dossier courant.
// Usage, à la racine de l'appli : node <dossier du standard>/sync.mjs
// Rejouable : un 2e lancement ne change rien. Sans dépendance. Ne touche ni au code ni à la CI.
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pack = dirname(fileURLToPath(import.meta.url));
const app = process.cwd();
const done = [];
const todo = [];
const START = /<!-- standard-ia:start[^>]*-->/;
const END = '<!-- standard-ia:end -->';
const CHECK_DOCS = 'node scripts/check-docs.mjs';

const packFile = (path) => readFileSync(join(pack, path), 'utf8');

function packVersion() {
  const match = packFile('CHANGELOG.md').match(/^## \[(\d+\.\d+\.\d+)\]/m);
  if (!match) {
    throw new Error('Aucune version publiée dans standard-ia/CHANGELOG.md.');
  }
  return match[1];
}

function writeIfChanged(path, content) {
  const target = join(app, path);
  const before = existsSync(target) ? readFileSync(target, 'utf8') : null;
  if (before === content) {
    return;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
  done.push(`${before === null ? 'créé' : 'mis à jour'} : ${path}`);
}

function copyTree(fromDir, toDir) {
  for (const entry of readdirSync(join(pack, fromDir), { withFileTypes: true })) {
    if (entry.isDirectory()) {
      copyTree(join(fromDir, entry.name), join(toDir, entry.name));
    } else if (entry.isFile()) {
      writeIfChanged(join(toDir, entry.name), packFile(join(fromDir, entry.name)));
    }
  }
}

function appName() {
  const pkgPath = join(app, 'package.json');
  return existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')).name : basename(app);
}

// Bloc commun d'AGENTS.md, entre marqueurs ; la section de l'appli (§7–8) n'est jamais touchée.
function syncAgents(version) {
  const block = [
    `<!-- standard-ia:start v${version} — bloc commun : le modifier dans le repo du standard IA, puis relancer sync.mjs -->`,
    packFile('AGENTS.base.md').trim(),
    END,
  ].join('\n');
  const path = join(app, 'AGENTS.md');
  if (!existsSync(path)) {
    const title = `# AGENTS.md — Gouvernance IA (${appName()})`;
    writeIfChanged('AGENTS.md', `${title}\n\n${block}\n\n${packFile('templates/AGENTS.app.md')}`);
    todo.push("remplir AGENTS.md §7–8 (section de l'appli)");
    return;
  }
  const current = readFileSync(path, 'utf8');
  const start = current.search(START);
  const end = current.indexOf(END);
  if (start !== -1 && end > start) {
    writeIfChanged('AGENTS.md', current.slice(0, start) + block + current.slice(end + END.length));
    return;
  }
  const lines = current.split('\n');
  const head = lines[0]?.startsWith('# ') ? `${lines.shift()}\n\n` : '';
  writeIfChanged('AGENTS.md', `${head}${block}\n\n${lines.join('\n').trimStart()}`);
  todo.push("AGENTS.md : bloc commun inséré, retirer de la section de l'appli les règles en double");
}

function copyMissingTemplates() {
  for (const name of ['README.md', 'PRD.md', 'ARCHITECTURE.md', 'CHANGELOG.md', '.ops.example.md']) {
    if (!existsSync(join(app, name))) {
      writeIfChanged(name, packFile(join('templates', name)));
      if (name !== 'CHANGELOG.md') {
        todo.push(`compléter ${name}`);
      }
    }
  }
}

function ensureSymlink(path, target) {
  const full = join(app, path);
  let stat = null;
  try {
    stat = lstatSync(full);
  } catch {
    stat = null;
  }
  if (stat === null) {
    mkdirSync(dirname(full), { recursive: true });
    symlinkSync(target, full);
    done.push(`lien créé : ${path} → ${target}`);
  } else if (!stat.isSymbolicLink()) {
    todo.push(`${path} n'est pas un lien : le fusionner dans ${target}, puis « ln -s ${target} ${path} »`);
  } else if (readlinkSync(full) !== target) {
    todo.push(`${path} pointe vers ${readlinkSync(full)} au lieu de ${target}`);
  }
}

function ensureGitignore() {
  const path = join(app, '.gitignore');
  const current = existsSync(path) ? readFileSync(path, 'utf8') : '';
  if (current.split('\n').some((line) => line.trim() === '.ops.local.md')) {
    return;
  }
  const separator = current === '' ? '' : current.endsWith('\n') ? '\n' : '\n\n';
  writeIfChanged('.gitignore', `${current}${separator}# Accès prod (standard IA) : jamais commité\n.ops.local.md\n`);
}

// `docs:check` + lancé en premier par `check`, sans réécrire les scripts existants.
function ensureScripts() {
  const path = join(app, 'package.json');
  if (!existsSync(path)) {
    todo.push(`pas de package.json : ajouter les scripts « docs:check » et « check » (${CHECK_DOCS})`);
    return;
  }
  const pkg = JSON.parse(readFileSync(path, 'utf8'));
  const before = JSON.stringify(pkg.scripts);
  const scripts = { ...pkg.scripts };
  if (typeof scripts.check === 'string' && !scripts.check.includes('check-docs')) {
    scripts.check = `${CHECK_DOCS} && ${scripts.check}`;
  } else if (scripts.check === undefined) {
    todo.push(`package.json : ajouter un script « check » qui commence par ${CHECK_DOCS}`);
  }
  if (scripts['docs:check'] === undefined) {
    const { check, ...others } = scripts;
    pkg.scripts = { ...others, 'docs:check': CHECK_DOCS, ...(check === undefined ? {} : { check }) };
  } else {
    pkg.scripts = scripts;
  }
  if (JSON.stringify(pkg.scripts) !== before) {
    writeIfChanged('package.json', `${JSON.stringify(pkg, null, 2)}\n`);
  }
}

function remindCi() {
  const dir = join(app, '.github', 'workflows');
  if (!existsSync(dir)) {
    return;
  }
  const covered = readdirSync(dir)
    .filter((file) => /\.ya?ml$/.test(file))
    .some((file) => /docs:check|check-docs|pnpm (run )?check\s*$/m.test(readFileSync(join(dir, file), 'utf8')));
  if (!covered) {
    todo.push('CI : ajouter une étape « pnpm docs:check » au workflow');
  }
}

const version = packVersion();
syncAgents(version);
copyTree('skills', '.agent/skills');
writeIfChanged('docs/WORKFLOW-IA.md', packFile('WORKFLOW-IA.md'));
writeIfChanged('scripts/check-docs.mjs', packFile('scripts/check-docs.mjs'));
copyMissingTemplates();
ensureSymlink('CLAUDE.md', 'AGENTS.md');
ensureSymlink('.claude/skills', '../.agent/skills');
ensureGitignore();
ensureScripts();
remindCi();

const lines = [`Standard IA v${version} → ${app}`];
lines.push(...(done.length > 0 ? done.map((line) => `  ${line}`) : ['  rien à changer']));
if (todo.length > 0) {
  lines.push('À faire :', ...todo.map((line) => `  - ${line}`));
}
process.stdout.write(`${lines.join('\n')}\n`);
