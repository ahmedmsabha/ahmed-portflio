// Publishes dist/ to the GitHub Pages repository as one new commit on top of its history.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const REPO = "git@github.com:ahmedmsabha/ahmedmsabha.github.io.git";
const dist = path.resolve("dist");
if (!existsSync(path.join(dist, "index.html"))) throw new Error("Nothing in dist/. Run npm run build first.");

const work = mkdtempSync(path.join(tmpdir(), "pages-"));
const git = (...args) => execFileSync("git", args, { cwd: work, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();

git("init", "-q", "-b", "main");
git("remote", "add", "origin", REPO);
if (git("ls-remote", "--heads", "origin", "main")) {
  // Take the history but none of the old files: the working folder holds only the new build.
  git("fetch", "-q", "--depth", "1", "origin", "main");
  git("reset", "-q", "--soft", "FETCH_HEAD");
}
for (const name of readdirSync(dist)) cpSync(path.join(dist, name), path.join(work, name), { recursive: true });
writeFileSync(path.join(work, ".nojekyll"), "");
git("add", "-A");
if (git("status", "--porcelain")) {
  git("commit", "-q", "-m", "Publish site");
  git("push", "-q", "origin", "main");
  console.log("Published to https://ahmedmsabha.github.io");
} else console.log("Already up to date");
