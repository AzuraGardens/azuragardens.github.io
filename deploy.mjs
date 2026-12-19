// Met le site en ligne : génère dist/ puis le pousse sur la branche gh-pages (servie par GitHub Pages).
// Usage : npm run deploy
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const run = (cmd, opts = {}) => execSync(cmd, { stdio: "inherit", ...opts });
const site = JSON.parse(readFileSync(new URL("./src/site.json", import.meta.url), "utf8"));
const remote = "origin";

run("node build.mjs", { env: { ...process.env, SITE_URL: site.url } });
writeFileSync("dist/.nojekyll", "");

const git = (args) => run(`git -C dist ${args}`);
git("init -q -b gh-pages");
git("add -A");
git(`-c user.name="${execSync("git config user.name").toString().trim()}" -c user.email="${execSync("git config user.email").toString().trim()}" commit -q -m "Mise en ligne ${new Date().toISOString().slice(0, 16).replace("T", " ")}"`);
// on pousse depuis le dépôt principal pour utiliser ses identifiants GitHub
run("git fetch -q ./dist gh-pages");
run(`git push -q --force ${remote} FETCH_HEAD:refs/heads/gh-pages`);
console.log(`\n✓ En ligne d’ici une minute : ${site.url}`);
