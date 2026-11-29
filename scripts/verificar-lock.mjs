import { readFileSync } from 'node:fs';
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
const root = lock.packages?.[''];
const errors = [];
if (!root) errors.push('Falta la sección raíz del lockfile');
if (root?.version !== pkg.version || lock.version !== pkg.version) errors.push(`Versión raíz: package.json ${pkg.version}, lock ${lock.version}`);
for (const group of ['dependencies', 'devDependencies']) {
  const declared = pkg[group] ?? {}, locked = root?.[group] ?? {};
  for (const name of new Set([...Object.keys(declared), ...Object.keys(locked)])) {
    if (declared[name] !== locked[name]) errors.push(`${name}: solicitado ${declared[name] ?? '(ausente)'}, lock ${locked[name] ?? '(ausente)'}`);
    if (/^\d+\.\d+\.\d+$/.test(declared[name] ?? '') && lock.packages?.[`node_modules/${name}`]?.version !== declared[name]) errors.push(`${name}: versión instalada declarada en lock no coincide con la versión exacta solicitada`);
  }
}
if(errors.length){console.error('LOCKFILE DESACTUALIZADO:\n'+errors.join('\n')+'\nTI: regenerar en rama de ensayo: npm install --package-lock-only --ignore-scripts --no-audit --no-fund; repetir este diagnóstico y ejecutar npm ci. No degradar las versiones ni editar hashes manualmente.');process.exitCode=1;}
else console.log('Declaraciones raíz y versiones exactas coherentes; npm ci debe verificar el árbol completo.');
