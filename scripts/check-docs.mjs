import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', 'cache']);
const BINARY_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.ico',
  '.woff',
  '.woff2',
  '.wasm',
  '.gz',
  '.zip',
]);
const CODE_EXTENSIONS = new Set(['.ts', '.tsx', '.vue', '.mjs', '.js', '.css']);

const FORBIDDEN_PATTERNS = [
  /gem\.io/i,
  /zhuziplay/i,
  /aliyuncs/i,
  /aliyun-registry/i,
  /wangzidan/i,
  /xmsln/i,
  /1q2w3E\*4r/,
  /13395035521/,
  /aliyunlin/i,
  /linchunjie/i,
  /tasknexus_gem/i,
  /tasknexus-gem-/i,
  /wf\.devops/i,
  /\btest-new\b/,
  /lb-gkp0ouo7/i,
  /192\.168\./,
  /postgresql-client-service\.gitlab/i,
  /cli_a9031524ff78dbd3/,
  /cli_a924f9ce9fb85bd2/,
  /1VfbBr0fiY5dlC1OrCoeOfUnp4rMZseK/,
  /kIluFjXvo11KyQF3vblPSfif1cfCwClI/,
];

function collectFiles(directory, result = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) {
        continue;
      }
      collectFiles(fullPath, result);
      continue;
    }
    if (entry.isFile()) {
      result.push(fullPath);
    }
  }
  return result;
}

function main() {
  const issues = [];
  const files = collectFiles(ROOT_DIR);

  for (const fullPath of files) {
    const relativePath = path.relative(ROOT_DIR, fullPath).replaceAll('\\', '/');
    const extension = path.extname(fullPath).toLowerCase();
    if (BINARY_EXTENSIONS.has(extension)) {
      continue;
    }

    const raw = fs.readFileSync(fullPath);
    if (raw.includes(0x0d)) {
      issues.push(`检测到非 LF 换行：${relativePath}`);
    }

    const text = raw.toString('utf-8');
    const lines = text.split('\n');

    if (CODE_EXTENSIONS.has(extension)) {
      const limit = relativePath.startsWith('scripts/') ? 300 : 500;
      if (lines.length > limit) {
        issues.push(`源码文件超过 ${limit} 行上限：${relativePath}（${lines.length} 行）`);
      }
    }

    if (relativePath === 'scripts/check-docs.mjs') {
      continue;
    }

    lines.forEach((line, index) => {
      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.test(line)) {
          issues.push(`检测到敏感或内网信息：${relativePath}:${index + 1} (${pattern.source})`);
        }
      }
    });
  }

  if (issues.length > 0) {
    for (const issue of issues) {
      console.error(`[失败] ${issue}`);
    }
    process.exit(1);
  }

  console.log(`[通过] 已检查 ${files.length} 个文件，零 CRLF、零敏感泄漏、零超长源码文件。`);
}

main();
