#!/usr/bin/env node
// Weight-based traffic guard for the docs site.
//
// GitHub Pages does not expose visitor counts or bandwidth, so this script
// guards what we can actually measure without an external analytics counter:
// the size of the built site, the first-load weight of pages, and the safe
// monthly pageview capacity that weight implies for the ~100 GB/month GitHub
// Pages soft limit. Modes:
//   --local   inspect apps/docs/out after a build (used by the docs workflow)
//   --live    fetch the deployed site and its assets (scheduled Traffic guard)

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://imbanagibator.github.io/kern-datepicker/';
const BASE_PATH = '/kern-datepicker';
const HEALTH_PAGES = ['', 'components/'];
const SITE_SIZE_LIMIT = 700 * 1024 * 1024; // 700 MB of the 1 GB Pages limit
const FIRST_LOAD_LIMIT = 1.5 * 1024 * 1024; // first visit: HTML + referenced JS/CSS
const SAFE_MONTHLY_BYTES = 70 * 1024 ** 3; // 70% of the ~100 GB monthly soft limit

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'apps/docs/out');
const live = process.argv.includes('--live');
const lines = [];
let failed = false;

function report(line) {
  lines.push(line);
  console.log(line);
}

function fail(line) {
  failed = true;
  report(`FAIL  ${line}`);
}

function formatBytes(bytes) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function dirSize(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory() ? dirSize(path) : statSync(path).size;
  }
  return total;
}

function assetPaths(html) {
  const pattern = new RegExp(`(?:${BASE_PATH})?/_next/static/[^"'()\\s]+?\\.(?:js|css)`, 'g');
  return [...new Set(html.match(pattern) ?? [])].map((path) =>
    path.startsWith(BASE_PATH) ? path.slice(BASE_PATH.length) : path,
  );
}

function summarize(weight, label) {
  const safeViews = Math.floor(SAFE_MONTHLY_BYTES / Math.max(weight, 1));
  report(
    `  ${label}: ${formatBytes(weight)} → safe capacity ≈ ${safeViews.toLocaleString('en-US')} pageviews/month (≈ ${Math.floor(safeViews / 30).toLocaleString('en-US')}/day)`,
  );
  return safeViews;
}

function guard(label, bytes, limit) {
  const share = Math.round((bytes / limit) * 100);
  report(`  ${label}: ${formatBytes(bytes)} — ${share}% of the ${formatBytes(limit)} budget`);
  if (bytes > limit)
    fail(`${label} exceeds its budget (${formatBytes(bytes)} > ${formatBytes(limit)})`);
}

async function fetchPage(path) {
  const url = new URL(path, SITE_URL).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  return { url, status: response.status, html: response.ok ? await response.text() : '' };
}

async function main() {
  report(`Kern Datepicker traffic guard (${live ? 'live site' : 'local build'})`);
  report(`  site: ${SITE_URL}`);

  if (!live) {
    if (!existsSync(outDir)) {
      console.error('apps/docs/out not found — build the docs first.');
      process.exit(1);
    }
    const total = dirSize(outDir);
    report(`  built site: ${outDir}`);
    guard('Site size (GitHub Pages limit 1 GB)', total, SITE_SIZE_LIMIT);

    const html = readFileSync(join(outDir, 'index.html'), 'utf8');
    const assets = assetPaths(html);
    const assetBytes = assets.reduce((sum, path) => {
      const file = join(outDir, path);
      return sum + (existsSync(file) ? statSync(file).size : 0);
    }, 0);
    const weight = Buffer.byteLength(html) + assetBytes;
    guard('Homepage first load (HTML + JS/CSS)', weight, FIRST_LOAD_LIMIT);
    summarize(weight, 'At today’s weight');
    report('  Safe traffic = 70 GB/month (70% of GitHub Pages’ ~100 GB soft limit).');
  } else {
    let homepageWeight = null;
    for (const page of HEALTH_PAGES) {
      try {
        const result = await fetchPage(page);
        if (result.status !== 200) {
          fail(`${result.url} returned HTTP ${result.status}`);
          continue;
        }
        report(
          `  OK    ${result.url} (HTTP 200, HTML ${formatBytes(Buffer.byteLength(result.html))})`,
        );
        if (page === '') {
          const assets = assetPaths(result.html);
          let assetBytes = 0;
          for (const path of assets) {
            const response = await fetch(new URL(`${BASE_PATH}${path}`, SITE_URL), {
              signal: AbortSignal.timeout(15_000),
            });
            if (response.status !== 200) fail(`asset ${path} returned HTTP ${response.status}`);
            assetBytes += (await response.arrayBuffer()).byteLength;
          }
          homepageWeight = Buffer.byteLength(result.html) + assetBytes;
          guard(
            `Homepage first load (${assets.length} JS/CSS assets)`,
            homepageWeight,
            FIRST_LOAD_LIMIT,
          );
        }
      } catch (error) {
        fail(`${new URL(page, SITE_URL)} is unreachable: ${error.message}`);
      }
    }
    if (homepageWeight !== null) {
      summarize(homepageWeight, 'At today’s weight');
    }
    report('  Safe traffic = 70 GB/month (70% of GitHub Pages’ ~100 GB soft limit).');
  }

  report(failed ? 'Result: ATTENTION REQUIRED' : 'Result: OK — site is healthy and within budget.');
  writeFileSync(resolve(root, 'traffic-report.txt'), `${lines.join('\n')}\n`);
  process.exit(failed ? 1 : 0);
}

await main();
