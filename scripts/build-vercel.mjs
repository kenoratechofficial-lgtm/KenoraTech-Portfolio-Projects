import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputRoot = path.join(root, 'dist');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const toSlug = (name) => name
  .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
  .toLowerCase();

const projects = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^\d{2}-/.test(entry.name))
  .flatMap((category) => readdirSync(path.join(root, category.name), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({ name: entry.name, category: category.name, directory: path.join(root, category.name, entry.name) }))
    .filter((project) => existsSync(path.join(project.directory, 'client', 'package.json'))))
  .sort((a, b) => a.name.localeCompare(b.name));

if (projects.length !== 25) {
  throw new Error(`Expected 25 client projects, found ${projects.length}.`);
}

rmSync(outputRoot, { recursive: true, force: true });
mkdirSync(outputRoot, { recursive: true });

for (const project of projects) {
  const clientDirectory = path.join(project.directory, 'client');
  const slug = toSlug(project.name);
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.toUpperCase().startsWith('VITE_')),
  );
  env.VITE_API_URL = `https://${slug}-api.onrender.com/api/v1`;

  console.log(`Installing ${project.name} client dependencies...`);
  runNpm(['ci', '--no-audit', '--no-fund'], clientDirectory, env);
  console.log(`Building ${project.name}...`);
  runNpm(['run', 'build', '--', '--base', `/${slug}/`], clientDirectory, env);

  const clientOutput = path.join(clientDirectory, 'dist');
  if (!existsSync(path.join(clientOutput, 'index.html'))) {
    throw new Error(`${project.name} build did not produce client/dist/index.html.`);
  }
  cpSync(clientOutput, path.join(outputRoot, slug), { recursive: true });
}

const cards = projects.map((project) => {
  const slug = toSlug(project.name);
  const category = project.category.replace(/^\d{2}-/, '').replaceAll('-', ' & ');
  return `<a class="card" href="/${slug}/"><strong>${project.name}</strong><span>${category}</span></a>`;
}).join('\n');

writeFileSync(path.join(outputRoot, 'index.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#07111f">
  <title>KenoraTech Projects</title>
  <style>
    :root{color-scheme:dark;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#07111f;color:#e5edf8}
    *{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 15% 0%,#123052 0,transparent 48%),#07111f}
    main{width:min(1120px,calc(100% - 40px));margin:0 auto;padding:76px 0 64px}p{color:#9eb2ca;line-height:1.65}
    .eyebrow{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#78c9ef;font-weight:700}h1{font-size:clamp(38px,7vw,72px);line-height:1.02;letter-spacing:-.05em;margin:16px 0}
    .intro{font-size:18px;max-width:700px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:42px}
    .card{display:flex;min-height:106px;flex-direction:column;justify-content:space-between;padding:20px;border:1px solid #263b53;border-radius:16px;background:#0c1929;text-decoration:none;color:inherit;transition:transform .18s,border-color .18s}
    .card:hover{transform:translateY(-3px);border-color:#59b8e8}.card strong{font-size:17px}.card span{font-size:13px;color:#93a9c2}
    footer{margin-top:36px;font-size:13px;color:#7188a3}
  </style>
</head>
<body><main><span class="eyebrow">KenoraTech portfolio</span><h1>25 projects.<br>One place.</h1><p class="intro">Choose a project to open its live site. Each project has its own page and API, powered from one shared deployment setup.</p><nav class="grid" aria-label="Projects">
${cards}
</nav><footer>KenoraTech - ${projects.length} projects</footer></main></body>
</html>\n`);

function runNpm(args, cwd, env) {
  const result = spawnSync(npm, args, { cwd, env, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${npm} ${args.join(' ')} failed in ${cwd}.`);
}
