#!/usr/bin/env node
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile, stat, mkdtemp, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const execFileAsync = promisify(execFile);
const OWNER = "Alexbagd84";
const REPO = "casebook-images";
const BRANCH = "main";
const MAX_BYTES = 10 * 1024 * 1024;

function fail(message) {
  console.error(JSON.stringify({ ok: false, error: message }));
  process.exit(1);
}

const [input, requestedName] = process.argv.slice(2);
if (!input) fail("USAGE: upload-image.mjs <local-image.jpg|png> [filename]");

const inputPath = path.resolve(input);
const metadata = await stat(inputPath).catch(() => null);
if (!metadata?.isFile()) fail("IMAGE_FILE_NOT_FOUND");
if (metadata.size === 0 || metadata.size > MAX_BYTES) fail("IMAGE_SIZE_INVALID");

const ext = path.extname(inputPath).toLowerCase();
if (![".jpg", ".jpeg", ".png"].includes(ext)) fail("IMAGE_EXTENSION_INVALID");

const filename = requestedName ?? path.basename(inputPath);
if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,119}\.(?:jpg|jpeg|png)$/i.test(filename)) {
  fail("IMAGE_FILENAME_INVALID");
}

const repoPath = `images/${filename}`;
const endpoint = `repos/${OWNER}/${REPO}/contents/${repoPath}`;
const existing = await execFileAsync("gh", ["api", endpoint], { maxBuffer: 1024 * 1024 }).catch(() => null);
if (existing?.stdout) fail("IMAGE_ALREADY_EXISTS");

const content = (await readFile(inputPath)).toString("base64");
const request = JSON.stringify({
  message: `Add clue image: ${filename}`,
  content,
  branch: BRANCH,
});
const tempDir = await mkdtemp(path.join(os.tmpdir(), "casebook-upload-"));
const requestPath = path.join(tempDir, "request.json");
try {
  await writeFile(requestPath, request, { mode: 0o600 });
  await execFileAsync("gh", ["api", "--method", "PUT", endpoint, "--input", requestPath], {
    maxBuffer: 1024 * 1024,
  });
} finally {
  await rm(tempDir, { recursive: true, force: true });
}

const rawUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${repoPath}`;
console.log(JSON.stringify({ ok: true, filename, bytes: metadata.size, imageUrl: rawUrl }, null, 2));
