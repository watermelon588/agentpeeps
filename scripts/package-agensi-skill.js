#!/usr/bin/env node
// Packages skills/agentpeeps/ into dist/agentpeeps-agensi-skill.zip for Agensi.io
// and validates it against Agensi's packaging and security review rules.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SRC_SKILL = path.join(ROOT, 'skills', 'agentpeeps');
const DIST = path.join(ROOT, 'dist');
const STAGE = path.join(DIST, '_agensi_stage');
const ZIP = path.join(DIST, 'agentpeeps-agensi-skill.zip');
const pkg = require(path.join(ROOT, 'package.json'));

const agensiFrontmatter = `---
name: agentpeeps
description: Set up, start, stop, customize, or check Agent Peeps — the free, local floating sticker overlay, CLI/terminal viewer (agentpeeps npm package), and VS Code/Cursor/Windsurf/Antigravity extension (agentpeepsx.agentpeeps) showing what AI coding agents and subagents are doing live. Use when the user says "set up agentpeeps", "start/stop agentpeeps", "stickers on/off", "pause the stickers", "change agent sticker", "install agentpeeps vscode extension", "is agentpeeps running", or "remove agentpeeps".
summary: Free floating live stickers, terminal viewer, and VS Code/Cursor/Windsurf/Antigravity Explorer file badges showing what your AI coding agents and subagents are doing locally.
version: "${pkg.version}"
license: MIT
compatibility: Requires Node.js 18+. Works with Claude Code, Codex, GitHub Copilot, Antigravity, VS Code, Cursor, and Windsurf.
tags:
  - claude-code
  - codex
  - copilot
  - antigravity
  - vscode
  - cursor
  - developer-tools
  - productivity
keywords:
  - agentpeeps
  - agent-presence
  - floating-stickers
  - explorer-badges
  - subagents
  - vscode-extension
use_cases:
  - Show live floating sticker characters for every running Claude Code, Codex, Copilot, and Antigravity session and its subagents
  - Display live Explorer file badges and an Agents sidebar view in VS Code, Cursor, Windsurf, and Antigravity
  - Alert you immediately when an AI coding agent pauses for permission or needs user input
  - Customize agent stickers, speech bubbles, and terminal views locally without telemetry
---`;

const rawSkill = fs.readFileSync(path.join(SRC_SKILL, 'SKILL.md'), 'utf8');
const body = rawSkill
  .replace(/^---[\s\S]*?---\r?\n+/, '')
  .replace(/\r?\nDocs:\s+https?:\/\/[^\r\n]+\s*$/m, '')
  .trimEnd() + '\n';

fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(path.join(STAGE, 'references'), { recursive: true });
fs.writeFileSync(path.join(STAGE, 'SKILL.md'), agensiFrontmatter + '\n\n' + body, 'utf8');

for (const file of fs.readdirSync(path.join(SRC_SKILL, 'references'))) {
  if (!file.endsWith('.md')) continue;
  fs.copyFileSync(path.join(SRC_SKILL, 'references', file), path.join(STAGE, 'references', file));
}

fs.rmSync(ZIP, { force: true });
if (process.platform === 'win32') {
  const ps = [
    'Add-Type -AssemblyName System.IO.Compression',
    'Add-Type -AssemblyName System.IO.Compression.FileSystem',
    `$stage = (Resolve-Path "${STAGE}").Path`,
    `$zip = [System.IO.Compression.ZipFile]::Open("${ZIP}", [System.IO.Compression.ZipArchiveMode]::Create)`,
    'try {',
    '  Get-ChildItem -Path $stage -Recurse -File | ForEach-Object {',
    '    $rel = $_.FullName.Substring($stage.Length + 1).Replace("\\", "/")',
    '    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null',
    '  }',
    '} finally { $zip.Dispose() }',
  ].join('\n');
  execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
} else {
  execFileSync('zip', ['-r', '-q', ZIP, '.'], { cwd: STAGE, stdio: 'inherit' });
}

// Verify packaged files against Agensi rules
const files = [];
(function walk(dir) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) walk(p);
    else files.push(path.relative(STAGE, p).replace(/\\/g, '/'));
  }
})(STAGE);

const skillFiles = files.filter(f => path.basename(f) === 'SKILL.md');
const badExt = files.filter(f => /\.(exe|dll|so|dylib|bin|app|dmg|msi|deb|rpm|wasm|class|jar|war|vsix)$/i.test(f));
const zipSize = fs.statSync(ZIP).size;
let hasUrls = false;
let hasDangerous = false;
for (const f of files) {
  const txt = fs.readFileSync(path.join(STAGE, f), 'utf8');
  if (/https?:\/\//i.test(txt)) hasUrls = f;
  if (/curl\s+[^|]*\|\s*(ba)?sh|os\.system|shell\s*=\s*True|chmod\s+777|ignore previous instructions/i.test(txt)) hasDangerous = f;
}

fs.rmSync(STAGE, { recursive: true, force: true });

if (skillFiles.length !== 1) throw new Error(`Expected 1 SKILL.md, found ${skillFiles.length}`);
if (badExt.length) throw new Error(`Disallowed binary extensions: ${badExt.join(', ')}`);
if (hasUrls) throw new Error(`External URL found in ${hasUrls}`);
if (hasDangerous) throw new Error(`Flagged pattern found in ${hasDangerous}`);
if (zipSize > 5 * 1024 * 1024) throw new Error(`ZIP too large: ${zipSize} bytes`);

console.log(`Built ${path.relative(ROOT, ZIP)} (${zipSize} bytes, ${files.length} files):`);
for (const f of files) console.log(`  - ${f}`);
