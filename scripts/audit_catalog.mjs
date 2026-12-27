#!/usr/bin/env node
/**
 * Rad-Play catalog, portability, asset, encoding, syntax, and offline audit.
 *
 * Usage:
 *   node scripts/audit_catalog.mjs
 *   node scripts/audit_catalog.mjs --strict-offline
 *
 * Zero external npm dependencies (uses only Node.js built-ins).
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');
const STRICT_OFFLINE = process.argv.slice(2).includes('--strict-offline');

const EXPECTED_MODULE_COUNT = 80;
const BASE64_LIMIT_BYTES = 50 * 1024;

const DOWNLOADER_TOOLS = new Set([
  'radiopaedia_downloader_tool.html',
  'radiopaedia_downloader_tool_json.html',
  'mrimaster_downloader_tool_json.html',
]);

const REQUIRED_AISTUDIO_FILES = [
  'casos_medico_vs_quirurgico_d25e2fc5.json',
  'image_150284bf.png',
  'image_3901b681.png',
  'image_772facb1.png',
  'image_8f007702.png',
  'image_ce1e27d6.png',
];

const SKIP_PROTOCOL_RE = /^(?:https?:|data:|mailto:|javascript:|blob:|#|\/\/)/i;
const TAILWIND_CDN_RE = /gstatic\.com\/antigravity\/web\/dev\/tailwindcss\.min\.js|cdn\.tailwindcss\.com/i;
const MRIMASTER_RE = /\bmrimaster\.com\b/gi;
const CDNJS_RE = /\bcdnjs\.cloudflare\.com\b/gi;
const BACKLINK_RE = /index\.html|radplay-kit\/shell\.js/i;
const BASE64_IMAGE_RE = /data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=_-]+/gi;
// Matches common UTF-8-decoded-as-Latin-1 mojibake sequences without flagging valid Spanish text.
const MOJIBAKE_RE = /\u00c3[\u0081-\u00bf]|\u00e2\u20ac[\u0153\u2122\u201d\u02dc\u2013\u2014]|\u00c2[\u00bf\u00a1]|\u00ef\u00b8/g;
const LEADING_SLASH_PORTABLE_RE = /(['"`])(\/(?:src|public|assets)\/[^'"`\r\n]*|\/firebase-applet-config\.json(?:[?#][^'"`\r\n]*)?)\1/g;

function toRel(absPath) {
  return path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

function walkFiles(dir, { excludeDirs = new Set(), filter = null } = {}) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (excludeDirs.has(entry.name)) continue;
        // Also support relative path exclusions like "src/vendor"
        if (excludeDirs.has(toRel(fullPath))) continue;
        stack.push(fullPath);
      } else if (entry.isFile()) {
        if (!filter || filter(fullPath)) {
          results.push(fullPath);
        }
      }
    }
  }
  results.sort();
  return results;
}

function getRootHtmlFiles() {
  return fs
    .readdirSync(REPO_ROOT, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.html'))
    .map((d) => d.name)
    .sort();
}

/**
 * Extracts a balanced [...] JS array literal starting at openBracketIndex,
 * skipping strings, template literals, and single/multi-line comments.
 */
function extractBalancedArrayLiteral(source, openBracketIndex) {
  let depth = 0;
  let i = openBracketIndex;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      i++;
      while (i < len) {
        if (source[i] === '\\') {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === '[') {
      depth++;
    } else if (ch === ']') {
      depth--;
      if (depth === 0) {
        return source.slice(openBracketIndex, i + 1);
      }
    }
    i++;
  }
  return null;
}

function parseGamesDatabase() {
  const catalogJsPath = path.join(REPO_ROOT, 'src', 'radplay-catalog.js');
  const indexHtmlPath = path.join(REPO_ROOT, 'index.html');
  const sourcePath = fs.existsSync(catalogJsPath) ? catalogJsPath : indexHtmlPath;
  const sourceRel = toRel(sourcePath);

  if (!fs.existsSync(sourcePath)) {
    return { sourceRel, entries: null, error: `Catalog source file not found: ${sourceRel}` };
  }

  const content = fs.readFileSync(sourcePath, 'utf8');
  const declRe = /(?:(?:const|let|var)\s+|(?:window|globalThis|root)\.)?GAMES_DATABASE\s*=\s*\[/g;
  const match = declRe.exec(content);
  if (!match) {
    return { sourceRel, entries: null, error: `GAMES_DATABASE array not found in ${sourceRel}` };
  }

  const openBracketIndex = match.index + match[0].length - 1;
  const arrayLiteral = extractBalancedArrayLiteral(content, openBracketIndex);
  if (!arrayLiteral) {
    return { sourceRel, entries: null, error: `Unclosed GAMES_DATABASE array in ${sourceRel}` };
  }

  try {
    const entries = vm.runInNewContext(`(${arrayLiteral})`, Object.create(null), {
      filename: sourceRel,
      timeout: 2000,
    });
    if (!Array.isArray(entries)) {
      return { sourceRel, entries: null, error: `GAMES_DATABASE in ${sourceRel} is not an array` };
    }
    return { sourceRel, entries, error: null };
  } catch (err) {
    return { sourceRel, entries: null, error: `Failed to evaluate GAMES_DATABASE in ${sourceRel}: ${err.message}` };
  }
}

function isDynamicAssetFragment(rawVal) {
  if (rawVal.includes('${') || rawVal.includes('{') || rawVal.includes('}')) return true;
  if (rawVal.includes('<') || rawVal.includes('>')) return true;
  // JS string concatenation fragments (e.g., bookmarklet `href="' + url + '"`)
  if (/^\s*['"`]\s*\+|\+\s*['"`]\s*$|['"`]\s*\+\s*\w|\w\s*\+\s*['"`]/.test(rawVal)) return true;
  if (/^['"`]/.test(rawVal) && /['"`]$/.test(rawVal) && rawVal.length >= 2) return true;
  if (rawVal.startsWith('+')) return true;
  return false;
}

function resolveLocalPath(rawVal) {
  const withoutHashQuery = rawVal.split(/[?#]/)[0].trim();
  if (!withoutHashQuery || withoutHashQuery === '.' || withoutHashQuery === './' || withoutHashQuery === '/') {
    return null;
  }
  let decoded = withoutHashQuery;
  try {
    decoded = decodeURIComponent(withoutHashQuery);
  } catch {
    // Keep raw string if percent-encoding is malformed; existsSync will flag it.
  }
  const normalized = decoded.replace(/^\/+/, '');
  return path.resolve(REPO_ROOT, normalized);
}

function hasAttribute(attrs, name) {
  const re = new RegExp(`(?<![-\\w])${name}\\s*=`, 'i');
  return re.test(attrs);
}

function getScriptType(attrs) {
  const m = attrs.match(/(?<![-\w])type\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  return m ? (m[1] ?? m[2] ?? m[3] ?? '').trim().toLowerCase() : '';
}

function runChecks() {
  const rootHtmlFiles = getRootHtmlFiles();
  const diskModules = rootHtmlFiles.filter((f) => f !== 'index.html');
  const fileCache = new Map();
  const readText = (relPath) => {
    if (!fileCache.has(relPath)) {
      fileCache.set(relPath, fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
    }
    return fileCache.get(relPath);
  };

  // JS file sets
  const srcDir = path.join(REPO_ROOT, 'src');
  const allSrcJsExcludingVendor = walkFiles(srcDir, {
    excludeDirs: new Set(['node_modules', 'src/vendor']),
    filter: (p) => p.endsWith('.js'),
  }).map(toRel);

  const srcTopJs = fs.existsSync(srcDir)
    ? fs
        .readdirSync(srcDir, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.endsWith('.js'))
        .map((d) => `src/${d.name}`)
        .sort()
    : [];

  const radplayKitDir = path.join(srcDir, 'radplay-kit');
  const radplayKitJs = fs.existsSync(radplayKitDir)
    ? fs
        .readdirSync(radplayKitDir, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.endsWith('.js'))
        .map((d) => `src/radplay-kit/${d.name}`)
        .sort()
    : [];

  const portableScanFiles = [...rootHtmlFiles, ...srcTopJs, ...radplayKitJs];
  const assetScanFiles = [...rootHtmlFiles, ...allSrcJsExcludingVendor];

  const failures = [];
  const printHeader = (label, ok, detail = '') => {
    const tag = ok ? '[PASS]' : '[FAIL]';
    console.log(`${tag} ${label}${detail ? `: ${detail}` : ''}`);
  };

  console.log(`Rad-Play Audit (${STRICT_OFFLINE ? 'STRICT-OFFLINE' : 'STANDARD'})`);
  console.log(`Repo: ${REPO_ROOT}`);
  console.log('='.repeat(64));

  // (a) 1:1 Catalog parity
  const catalog = parseGamesDatabase();
  const parityIssues = [];
  let catalogCount = 0;

  if (catalog.error) {
    parityIssues.push(catalog.error);
  } else {
    catalogCount = catalog.entries.length;
    if (diskModules.length !== EXPECTED_MODULE_COUNT) {
      parityIssues.push(`Expected ${EXPECTED_MODULE_COUNT} root HTML modules (excl. index.html), found ${diskModules.length}`);
    }

    const seen = new Map();
    const catalogFiles = [];
    for (let i = 0; i < catalog.entries.length; i++) {
      const entry = catalog.entries[i];
      const rawFile = entry && typeof entry.file === 'string' ? entry.file.trim() : '';
      if (!rawFile) {
        parityIssues.push(`Catalog entry #${i} has missing/empty file field`);
        continue;
      }
      const cleanFile = rawFile.replace(/^\.\//, '');
      catalogFiles.push(cleanFile);
      seen.set(cleanFile, (seen.get(cleanFile) || 0) + 1);
    }

    const duplicates = [...seen.entries()].filter(([, count]) => count > 1);
    for (const [file, count] of duplicates) {
      parityIssues.push(`Duplicate catalog entry: ${file} (${count}x)`);
    }

    const diskSet = new Set(diskModules);
    const catalogSet = new Set(catalogFiles);

    for (const file of diskModules) {
      if (!catalogSet.has(file)) {
        parityIssues.push(`Disk HTML missing from catalog: ${file}`);
      }
    }
    for (const file of catalogSet) {
      if (!diskSet.has(file)) {
        parityIssues.push(`Catalog entry missing on disk: ${file}`);
      }
    }
  }

  const parityOk = parityIssues.length === 0;
  printHeader(
    'a) Catalog 1:1 parity',
    parityOk,
    `${diskModules.length} disk / ${catalogCount} catalog (source: ${catalog.sourceRel})`
  );
  if (!parityOk) {
    failures.push('a) Catalog 1:1 parity');
    for (const issue of parityIssues) console.log(`   - ${issue}`);
  }

  // (b) No leading-slash portable paths
  const portableHits = [];
  for (const rel of portableScanFiles) {
    const text = readText(rel);
    LEADING_SLASH_PORTABLE_RE.lastIndex = 0;
    let m;
    while ((m = LEADING_SLASH_PORTABLE_RE.exec(text)) !== null) {
      const line = lineNumberAt(text, m.index);
      portableHits.push(`${rel}:${line} -> ${m[2]}`);
    }
  }
  const portableOk = portableHits.length === 0;
  printHeader('b) No leading-slash portable paths', portableOk, `${portableHits.length} issue(s)`);
  if (!portableOk) {
    failures.push('b) No leading-slash portable paths');
    for (const hit of portableHits.slice(0, 50)) console.log(`   - ${hit}`);
    if (portableHits.length > 50) console.log(`   - ... and ${portableHits.length - 50} more`);
  }

  // (c) No broken local asset refs
  const attrRe = /(?<![-\w])(?:src|href)\s*=\s*(["'])([^"']*)\1/gi;
  const propRe = /\b(?:thumbSrc|fullSrc|imageUrl|defaultFile)\s*:\s*(["'])([^"']*)\1/g;
  const brokenRefs = [];
  const skippedDynamicCount = { total: 0 };

  for (const rel of assetScanFiles) {
    const text = readText(rel);
    const isDownloader = DOWNLOADER_TOOLS.has(rel);

    for (const [kind, re] of [
      ['attr', attrRe],
      ['prop', propRe],
    ]) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text)) !== null) {
        const rawVal = m[2].trim();
        if (!rawVal || SKIP_PROTOCOL_RE.test(rawVal)) continue;

        if (
          isDynamicAssetFragment(rawVal) ||
          (isDownloader && (rawVal.includes("'") || rawVal.includes('"') || rawVal.includes('+')))
        ) {
          skippedDynamicCount.total++;
          continue;
        }

        const diskPath = resolveLocalPath(rawVal);
        if (!diskPath) continue;
        if (!fs.existsSync(diskPath)) {
          const line = lineNumberAt(text, m.index);
          brokenRefs.push(`${rel}:${line} (${kind}) -> ${rawVal}`);
        }
      }
    }
  }
  const brokenRefsOk = brokenRefs.length === 0;
  printHeader(
    'c) No broken local asset refs',
    brokenRefsOk,
    `${brokenRefs.length} broken (skipped ${skippedDynamicCount.total} dynamic/template fragments)`
  );
  if (!brokenRefsOk) {
    failures.push('c) No broken local asset refs');
    for (const ref of brokenRefs.slice(0, 50)) console.log(`   - ${ref}`);
    if (brokenRefs.length > 50) console.log(`   - ... and ${brokenRefs.length - 50} more`);
  }

  // (d) No UTF-8 mojibake
  const mojibakeFindings = [];
  for (const rel of rootHtmlFiles) {
    const text = readText(rel);
    const matches = text.match(MOJIBAKE_RE);
    if (matches && matches.length > 0) {
      const sample = [...new Set(matches)].slice(0, 6).join(' ');
      mojibakeFindings.push({ rel, count: matches.length, sample });
    }
  }
  const mojibakeOk = mojibakeFindings.length === 0;
  printHeader(
    'd) No UTF-8 mojibake',
    mojibakeOk,
    `${mojibakeFindings.length} file(s) affected`
  );
  if (!mojibakeOk) {
    failures.push('d) No UTF-8 mojibake');
    for (const f of mojibakeFindings) {
      console.log(`   - ${f.rel}: ${f.count} hit(s) [${f.sample}]`);
    }
  }

  // (e) JS syntax check (inline <script> in root *.html + src/**/*.js excl. vendor/node_modules)
  const syntaxErrors = [];
  let inlineScriptsChecked = 0;
  const scriptTagRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

  for (const rel of rootHtmlFiles) {
    const text = readText(rel);
    scriptTagRe.lastIndex = 0;
    let m;
    let idx = 0;
    while ((m = scriptTagRe.exec(text)) !== null) {
      const attrs = m[1];
      const code = m[2];
      if (hasAttribute(attrs, 'src')) continue;
      const type = getScriptType(attrs);
      if (type === 'application/json' || type === 'application/ld+json' || type === 'importmap') {
        continue;
      }
      if (!code.trim()) continue;
      idx++;
      inlineScriptsChecked++;

      const looksModule =
        type === 'module' || /^\s*(?:import|export)\s+(?:[{*A-Za-z]|default\b)/m.test(code);
      if (looksModule) {
        const res = spawnSync(process.execPath, ['--input-type=module', '--check'], {
          input: code,
          encoding: 'utf8',
          maxBuffer: 4 * 1024 * 1024,
        });
        if (res.status !== 0) {
          const msg = (res.stderr || res.stdout || 'module syntax error').trim().split('\n').slice(0, 3).join(' | ');
          syntaxErrors.push(`${rel}#script${idx} (module): ${msg}`);
        }
      } else {
        try {
          new vm.Script(code, { filename: `${rel}#script${idx}` });
        } catch (err) {
          syntaxErrors.push(`${rel}#script${idx}: ${err.message}`);
        }
      }
    }
  }

  for (const rel of allSrcJsExcludingVendor) {
    const res = spawnSync(process.execPath, ['--check', path.join(REPO_ROOT, rel)], {
      encoding: 'utf8',
      maxBuffer: 4 * 1024 * 1024,
    });
    if (res.status !== 0) {
      const msg = (res.stderr || res.stdout || 'syntax error').trim().split('\n').slice(0, 3).join(' | ');
      syntaxErrors.push(`${rel}: ${msg}`);
    }
  }

  const syntaxOk = syntaxErrors.length === 0;
  printHeader(
    'e) JS syntax check',
    syntaxOk,
    `${inlineScriptsChecked} inline script(s), ${allSrcJsExcludingVendor.length} src/*.js file(s), ${syntaxErrors.length} error(s)`
  );
  if (!syntaxOk) {
    failures.push('e) JS syntax check');
    for (const err of syntaxErrors) console.log(`   - ${err}`);
  }

  // (f) aistudio hygiene
  const aistudioDir = path.join(REPO_ROOT, 'public', 'assets', 'aistudio');
  const aistudioIssues = [];
  let aistudioCount = 0;

  if (!fs.existsSync(aistudioDir)) {
    aistudioIssues.push('Directory public/assets/aistudio/ does not exist');
  } else {
    const entries = fs.readdirSync(aistudioDir).sort();
    aistudioCount = entries.length;
    const entrySet = new Set(entries);
    if (aistudioCount > REQUIRED_AISTUDIO_FILES.length) {
      aistudioIssues.push(`Expected <= ${REQUIRED_AISTUDIO_FILES.length} files, found ${aistudioCount}`);
    }
    for (const req of REQUIRED_AISTUDIO_FILES) {
      if (!entrySet.has(req)) {
        aistudioIssues.push(`Missing required file: ${req}`);
      }
    }
  }
  const aistudioOk = aistudioIssues.length === 0;
  printHeader(
    'f) aistudio hygiene',
    aistudioOk,
    `${aistudioCount} file(s) (limit <= ${REQUIRED_AISTUDIO_FILES.length})`
  );
  if (!aistudioOk) {
    failures.push('f) aistudio hygiene');
    for (const issue of aistudioIssues) console.log(`   - ${issue}`);
  }

  // (g) Report & --strict-offline metrics
  console.log('-'.repeat(64));
  console.log('g) Offline / Hygiene Metrics');

  const tailwindCdnFiles = rootHtmlFiles.filter((rel) => TAILWIND_CDN_RE.test(readText(rel)));

  const mrimasterHits = [];
  const cdnjsHits = [];
  for (const rel of assetScanFiles) {
    if (DOWNLOADER_TOOLS.has(rel)) continue;
    const text = readText(rel);
    const mriMatches = text.match(MRIMASTER_RE);
    if (mriMatches) mrimasterHits.push({ rel, count: mriMatches.length });
    const cdnMatches = text.match(CDNJS_RE);
    if (cdnMatches) cdnjsHits.push({ rel, count: cdnMatches.length });
  }

  const missingBacklinkFiles = diskModules.filter((rel) => !BACKLINK_RE.test(readText(rel)));

  const bigBase64Files = [];
  for (const rel of rootHtmlFiles) {
    const text = readText(rel);
    const uris = text.match(BASE64_IMAGE_RE);
    if (!uris) continue;
    const totalBytes = uris.reduce((sum, u) => sum + u.length, 0);
    if (totalBytes > BASE64_LIMIT_BYTES) {
      bigBase64Files.push({ rel, kb: (totalBytes / 1024).toFixed(1), count: uris.length });
    }
  }

  const readmePath = path.join(REPO_ROOT, 'README.md');
  const expectedReadmeCount = catalogCount || diskModules.length;
  let readmeMentionsCount = false;
  if (fs.existsSync(readmePath)) {
    const readmeText = fs.readFileSync(readmePath, 'utf8');
    readmeMentionsCount = new RegExp(`\\b${expectedReadmeCount}\\b`).test(readmeText);
  }

  const repoFiles = walkFiles(REPO_ROOT, {
    excludeDirs: new Set(['.git', 'node_modules']),
  });
  let totalBytes = 0;
  for (const f of repoFiles) {
    try {
      totalBytes += fs.statSync(f).size;
    } catch {
      // Ignore transient files created/removed concurrently.
    }
  }
  const repoSizeMb = (totalBytes / (1024 * 1024)).toFixed(2);

  const reportMetric = (label, count, detail, failInStrict = false) => {
    const isFail = STRICT_OFFLINE && failInStrict && count > 0;
    const tag = isFail ? '[FAIL]' : count === 0 ? '[PASS]' : '[INFO]';
    console.log(`${tag} ${label}: ${detail}`);
    if (isFail) failures.push(`strict-offline: ${label}`);
  };

  reportMetric(
    'Tailwind CDN refs (root *.html)',
    tailwindCdnFiles.length,
    `${tailwindCdnFiles.length} file(s)`,
    true
  );
  if (tailwindCdnFiles.length > 0 && tailwindCdnFiles.length <= 15) {
    console.log(`   - ${tailwindCdnFiles.join(', ')}`);
  }

  const mriTotal = mrimasterHits.reduce((s, x) => s + x.count, 0);
  reportMetric(
    'mrimaster.com hotlinks (excl. downloader tools)',
    mrimasterHits.length,
    `${mrimasterHits.length} file(s), ${mriTotal} ref(s)${
      mrimasterHits.length ? ' [' + mrimasterHits.map((x) => `${x.rel}:${x.count}`).join(', ') + ']' : ''
    }`,
    true
  );

  const cdnjsTotal = cdnjsHits.reduce((s, x) => s + x.count, 0);
  reportMetric(
    'cdnjs.cloudflare.com refs (excl. downloader tools)',
    cdnjsHits.length,
    `${cdnjsHits.length} file(s), ${cdnjsTotal} ref(s)${
      cdnjsHits.length ? ' [' + cdnjsHits.map((x) => `${x.rel}:${x.count}`).join(', ') + ']' : ''
    }`,
    true
  );

  reportMetric(
    'Modules missing back-link (index.html or radplay-kit/shell.js)',
    missingBacklinkFiles.length,
    `${missingBacklinkFiles.length} file(s)`,
    true
  );
  if (missingBacklinkFiles.length > 0 && missingBacklinkFiles.length <= 45) {
    console.log(`   - ${missingBacklinkFiles.join(', ')}`);
  }

  reportMetric(
    'HTML files with >50 KB inline data:image base64',
    bigBase64Files.length,
    `${bigBase64Files.length} file(s)${
      bigBase64Files.length ? ' [' + bigBase64Files.map((x) => `${x.rel}: ${x.kb} KB/${x.count} URI`).join(', ') + ']' : ''
    }`,
    true
  );

  console.log(
    `${readmeMentionsCount ? '[PASS]' : '[WARN]'} README.md module count (${expectedReadmeCount}): ${
      readmeMentionsCount ? 'mentioned' : 'NOT mentioned'
    }`
  );
  console.log(`[INFO] Repo size (excl. .git, node_modules): ${repoSizeMb} MB (${repoFiles.length} files)`);

  // (h) Final summary
  console.log('='.repeat(64));
  if (failures.length === 0) {
    console.log(`RESULT: PASS (0 failures)`);
    process.exit(0);
  } else {
    console.log(`RESULT: FAIL (${failures.length} check(s) failed: ${failures.join('; ')})`);
    process.exit(1);
  }
}

runChecks();
