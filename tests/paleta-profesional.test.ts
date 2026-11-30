import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync('app/globals.css','utf8');
const block=(label:string)=>{const start=css.indexOf(label,css.indexOf('/* Paleta corporativa central.'));assert.ok(start>=0);return css.slice(start,css.indexOf('}',start));};
const tokens=(s:string)=>Object.fromEntries([...s.matchAll(/--kcj-([\w-]+):\s*(#[0-9A-F]{6});/g)].map(m=>[m[1],m[2]]));
const light=tokens(block(':root {')),dark=tokens(block('html[data-theme="dark"] {')),auto=tokens(block('html:not([data-theme="light"]):not([data-theme="dark"]) {'));
function luminance(hex:string){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);}
function contrast(a:string,b:string){assert.ok(a&&b);const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
test('Tema oscuro automático y manual utilizan los mismos tokens',()=>{assert.deepEqual(auto,dark);assert.deepEqual(Object.keys(light).sort(),Object.keys(dark).sort());assert.notEqual(light.page,dark.page);});
test('Contraste mínimo 4.5:1 de textos, notas, calendario y botones en ambas paletas',()=>{for(const t of [light,dark]){for(const bg of ['page','surface','nav','subtle','disabled'])for(const fg of ['text','muted','accent'])assert.ok(contrast(t[fg],t[bg])>=4.5,`${fg}/${bg}: ${contrast(t[fg],t[bg])}`);for(const n of ['amber','blue','emerald','red','rose','green','indigo','orange','sky','yellow','cyan','purple'])assert.ok(contrast(t[n+'-fg'],t[n+'-bg'])>=4.5,n);assert.ok(contrast(t.accent,t['accent-bg'])>=4.5);assert.ok(contrast(t.accent,t['accent-icon'])>=4.5);assert.ok(contrast('#FFFFFF',t.action)>=4.5);assert.ok(contrast(t['hero-muted'],t.hero)>=4.5);}});
test('Campos y contornos de foco distinguen el límite del control',()=>{for(const t of [light,dark]){assert.ok(contrast(t['control-line'],t.surface)>=3);assert.ok(contrast(t.focus,t.surface)>=3);}});
test('Se conservan fondos blancos de logo y área de firma; Flota usa nota informativa compacta',()=>{assert.match(css,/\.kcj-logo-paper, \.kcj-signature-paper \{ background-color: #FFFFFF/);assert.match(readFileSync('components/ui/KcjLogo.tsx','utf8'),/kcj-logo-paper/);assert.match(readFileSync('components/dominio/FirmaCustodiaAmpliada.tsx','utf8'),/kcj-signature-paper/);assert.match(readFileSync('components/dominio/ContenidoModulo.tsx','utf8'),/lg:col-span-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-950">Los documentos generales/);});

test("Plomo ejecutivo y grafito industrial conservan el rojo de acción y los colores de seguridad",()=>{assert.equal(light.page,"#C4C9CF");assert.equal(light.surface,"#D9DEE3");assert.equal(dark.page,"#292E35");assert.equal(dark.surface,"#363D46");assert.equal(light.action,"#A6263A");assert.equal(dark.action,light.action);assert.equal(light["amber-bg"],"#FBF4E5");assert.equal(dark["amber-bg"],"#392F20");});
