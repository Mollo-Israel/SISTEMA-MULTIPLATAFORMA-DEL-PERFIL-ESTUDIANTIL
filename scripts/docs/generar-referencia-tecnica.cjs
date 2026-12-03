/*
 * Genera la referencia técnica exhaustiva de Afinia (carpeta MANUAL_TECNICO/)
 * leyendo el código con el compilador de TypeScript: rutas, DTO, tablas,
 * migraciones, servicios (con sus errores, tablas, auditoría y dependencias),
 * paquete compartido, web, móvil, variables de entorno, pruebas, scripts y
 * trazas de punta a punta.
 *
 *   node scripts/docs/generar-referencia-tecnica.cjs
 *
 * Volver a ejecutarlo después de cambiar el código mantiene la referencia al día.
 */
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2] || path.resolve(__dirname, '..', '..');
const OUT = process.argv[3] || path.join(ROOT, 'MANUAL_TECNICO');
const ts = require(path.join(ROOT, 'node_modules', 'typescript'));

const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
const read = (f) => fs.readFileSync(f, 'utf8');
function walk(dir, filter, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'dist' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, filter, acc);
    else if (filter(p)) acc.push(p);
  }
  return acc.sort();
}
const srcCache = new Map();
function parse(f) {
  if (!srcCache.has(f)) {
    const kind = f.endsWith('.tsx') ? ts.ScriptKind.TSX : f.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS;
    srcCache.set(f, ts.createSourceFile(f, read(f), ts.ScriptTarget.Latest, true, kind));
  }
  return srcCache.get(f);
}
const cell = (s) => String(s ?? '').replace(/\r?\n\s*/g, ' ').replace(/\|/g, '\\|').trim();
const code = (s) => (s ? '`' + String(s).replace(/`/g, "'").replace(/\r?\n\s*/g, ' ') + '`' : '');

/** Texto del último bloque JSDoc antes del nodo. */
function jsdoc(node, sf) {
  const full = sf.getFullText();
  const ranges = ts.getLeadingCommentRanges(full, node.getFullStart()) || [];
  const docs = ranges.filter((r) => full.slice(r.pos, r.pos + 3) === '/**');
  if (!docs.length) return '';
  const r = docs[docs.length - 1];
  return cleanDoc(full.slice(r.pos, r.end));
}
function allLeadingDocs(node, sf) {
  const full = sf.getFullText();
  const ranges = ts.getLeadingCommentRanges(full, node.getFullStart()) || [];
  return ranges.filter((r) => full.slice(r.pos, r.pos + 3) === '/**').map((r) => cleanDoc(full.slice(r.pos, r.end)));
}
function cleanDoc(t) {
  return t
    .replace(/^\/\*\*\s?/, '')
    .replace(/\*\/$/, '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*\* ?/, ''))
    .join('\n')
    .trim();
}
/** Comentario de cabecera del archivo (primer bloque /** o /* del archivo). */
function fileHeader(sf) {
  const full = sf.getFullText();
  const m = full.match(/^\s*(?:import[^;]*;\s*|'use strict';\s*|#!.*\n)*\s*(\/\*\*?[\s\S]*?\*\/)/);
  if (!m) return '';
  return cleanDoc(m[1].replace(/^\/\*(?!\*)/, '/**'));
}
const para = (t) => (t || '').split(/\n\s*\n/)[0].replace(/\n/g, ' ').trim();
function decorators(node) {
  const ds = (ts.canHaveDecorators && ts.canHaveDecorators(node) ? ts.getDecorators(node) : node.decorators) || [];
  return ds.map((d) => {
    const e = d.expression;
    if (ts.isCallExpression(e)) {
      return { name: e.expression.getText(), args: e.arguments.map((a) => a.getText()), node: e };
    }
    return { name: e.getText(), args: [], node: e };
  });
}
const strArg = (s) => (s === undefined ? '' : s.replace(/^['"`]|['"`]$/g, ''));
const quoteBlock = (t) => (t ? t.split('\n').map((l) => '> ' + l).join('\n') + '\n' : '');

// ============================================================================
// 1. Rutas de la API
// ============================================================================
function registeredControllers() {
  const set = new Set();
  for (const f of walk(path.join(ROOT, 'api/src'), (p) => p.endsWith('.module.ts'))) {
    const t = read(f);
    for (const m of t.matchAll(/controllers:\s*\[([^\]]*)\]/g)) {
      for (const n of m[1].split(',').map((x) => x.trim()).filter(Boolean)) set.add(n);
    }
  }
  return set;
}
const HTTP = ['Get', 'Post', 'Patch', 'Put', 'Delete', 'All'];
function controllers() {
  const reg = registeredControllers();
  const out = [];
  for (const f of walk(path.join(ROOT, 'api/src'), (p) => p.endsWith('.controller.ts'))) {
    const sf = parse(f);
    sf.forEachChild(function visit(n) {
      if (ts.isClassDeclaration(n) && n.name) {
        const cd = decorators(n);
        const c = cd.find((d) => d.name === 'Controller');
        if (!c) return;
        // Constantes de roles del mismo archivo (const X = [RolNombre.A, ...]).
        const roleConsts = {};
        for (const m of read(f).matchAll(/const (\w+)\s*(?::[^=]*)?=\s*\[([^\]]*RolNombre[^\]]*)\]/g)) {
          roleConsts[m[1]] = [...m[2].matchAll(/RolNombre\.(\w+)/g)].map((x) => x[1]).join(', ');
        }
        const resolve = (args) => args.map((a) => {
          const sp = a.match(/^\.\.\.(\w+)$/);
          return sp && roleConsts[sp[1]] ? roleConsts[sp[1]] : a.replace(/RolNombre\./g, '');
        }).join(', ');
        const base = strArg(c.args[0] || '');
        const classRoles = cd.find((d) => d.name === 'Roles');
        const classPublic = cd.some((d) => d.name === 'Public');
        const classGuards = cd.filter((d) => d.name === 'UseGuards').map((d) => d.args.join(', '));
        const deps = {};
        for (const mm of n.members) {
          if (!ts.isConstructorDeclaration(mm)) continue;
          for (const p of mm.parameters) if (p.type) deps[p.name.getText()] = p.type.getText();
        }
        const ctrl = {
          deps,
          file: rel(f), name: n.name.text, base, registered: reg.has(n.name.text),
          doc: jsdoc(n, sf), roles: classRoles ? classRoles.args.join(', ') : null, isPublic: classPublic,
          guards: classGuards, routes: [],
        };
        for (const m of n.members) {
          if (!ts.isMethodDeclaration(m)) continue;
          const md = decorators(m);
          const verb = md.find((d) => HTTP.includes(d.name));
          if (!verb) continue;
          const rawSub = verb.args[0] || '';
          const subs = rawSub.trim().startsWith('[') ? [...rawSub.matchAll(/['"`]([^'"`]*)['"`]/g)].map((x) => x[1]) : [strArg(rawSub)];
          const full = subs.map((sub) => '/' + ['api', base, sub].filter(Boolean).join('/').replace(/\/+/g, '/')).join(' y ');
          const roles = md.find((d) => d.name === 'Roles');
          const pub = md.some((d) => d.name === 'Public') || classPublic;
          const thr = md.find((d) => d.name === 'Throttle');
          const http = md.find((d) => d.name === 'HttpCode');
          const inter = md.filter((d) => d.name === 'UseInterceptors').map((d) => d.args.join(', '));
          const guards = md.filter((d) => d.name === 'UseGuards').map((d) => d.args.join(', '));
          const op = md.find((d) => d.name === 'ApiOperation');
          let summary = '';
          if (op && op.args[0]) {
            const mm = op.args[0].match(/summary:\s*(['"`])([\s\S]*?)\1/);
            if (mm) summary = mm[2];
          }
          const params = [];
          for (const p of m.parameters) {
            const pd = decorators(p);
            for (const d of pd) {
              const type = p.type ? p.type.getText() : '';
              if (['Body', 'Query', 'Param', 'UploadedFile', 'UploadedFiles', 'Headers'].includes(d.name)) {
                params.push(`${d.name}${d.args.length ? '(' + d.args.map(strArg).join(', ') + ')' : ''}${type ? ': ' + type : ''}`);
              }
            }
          }
          const calls = new Set();
          const walkBody = (x) => {
            if (ts.isCallExpression(x) && ts.isPropertyAccessExpression(x.expression)) {
              const t = x.expression.getText();
              const mm = t.match(/^this\.(\w+)\.(\w+)$/);
              if (mm) calls.add(`${mm[1]}.${mm[2]}`);
            }
            ts.forEachChild(x, walkBody);
          };
          if (m.body) walkBody(m.body);
          let access;
          if (pub) access = 'Público';
          else if (roles) access = resolve(roles.args);
          else if (classRoles) access = resolve(classRoles.args);
          else access = 'Cualquier rol con sesión';
          ctrl.routes.push({
            verb: verb.name.toUpperCase(), path: full, handler: m.name.getText(), access,
            throttle: thr ? thr.args.join(', ') : '', httpCode: http ? http.args.join('') : '',
            interceptors: inter, guards, summary, doc: jsdoc(m, sf), params, calls: [...calls],
          });
        }
        out.push(ctrl);
      }
    });
  }
  return out;
}

function genRoutes() {
  const cs = controllers();
  const reg = cs.filter((c) => c.registered);
  const total = reg.reduce((n, c) => n + c.routes.length, 0);
  let md = `# Parte 1 · Catálogo completo de rutas de la API\n\n`;
  md += `Generado del código de \`api/src\` con el compilador de TypeScript (decoradores \`@Controller\`, \`@Get/@Post/@Patch/@Put/@Delete\`, \`@Roles\`, \`@Public\`, \`@Throttle\`, \`@Body/@Query/@Param\`).\n\n`;
  md += `- Controladores registrados en algún módulo: **${reg.length}** · rutas registradas: **${total}**.\n`;
  md += `- Prefijo global \`/api\`. Sin \`@Public\` toda ruta exige un JWT válido (guard global \`JwtAuthGuard\`); \`@Roles\` lo restringe a esos roles (\`RolesGuard\`). Además, cada servicio aplica su alcance (propiedad, semestres, responsable, visibilidad).\n`;
  md += `- «Entrada» lista el cuerpo (\`Body\`), la consulta (\`Query\`), los parámetros de ruta (\`Param\`) y archivos (\`UploadedFile\`); los DTO están detallados en la Parte 2.\n`;
  md += `- «Llama a» es el método de servicio que ejecuta la ruta (detallado en la Parte 5).\n\n`;
  const noReg = cs.filter((c) => !c.registered);
  if (noReg.length) md += `Controladores presentes en el código pero **no registrados** (no exponen rutas): ${noReg.map((c) => `\`${c.name}\` (${c.file})`).join(', ')}.\n\n`;
  md += `## Índice\n\n${reg.map((c) => `- [\`/api/${c.base}\` — ${c.name}](#${anchor('/api/' + c.base + ' — ' + c.name)}) (${c.routes.length})`).join('\n')}\n\n`;
  for (const c of reg) {
    md += `## /api/${c.base || "(sin prefijo)"} — ${c.name}\n\n`;
    md += `Archivo: \`${c.file}\``;
    if (c.roles) md += ` · Roles a nivel de clase: ${code(c.roles.replace(/RolNombre\./g, ''))}`;
    if (c.guards.length) md += ` · Guards: ${code(c.guards.join('; '))}`;
    md += '\n\n';
    if (c.doc) md += quoteBlock(c.doc) + '\n';
    md += `| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |\n|---|---|---|---|---|---|\n`;
    for (const r of c.routes) {
      const extra = [r.throttle && `límite ${r.throttle}`, r.httpCode && `HTTP ${r.httpCode}`, r.interceptors.length && `interceptor ${r.interceptors.join('; ')}`, r.guards.length && `guard ${r.guards.join('; ')}`].filter(Boolean).join(' · ');
      const what = r.summary || para(r.doc) || `\`${r.handler}\``;
      md += `| ${r.verb} | ${code(r.path)} | ${cell(r.access)} | ${cell(r.params.map(code).join('<br>'))} | ${cell(r.calls.map(code).join('<br>'))} | ${cell(what)}${extra ? '<br>' + cell(extra) : ''} |\n`;
    }
    md += '\n';
    const conDoc = c.routes.filter((r) => r.doc && r.doc.length > para(r.doc).length + 5);
    if (conDoc.length) {
      md += `<details><summary>Notas completas de las rutas de ${c.name}</summary>\n\n`;
      for (const r of conDoc) md += `**${r.verb} ${r.path}** (\`${r.handler}\`)\n\n${quoteBlock(r.doc)}\n`;
      md += `</details>\n\n`;
    }
  }
  return { md, total, count: reg.length };
}
function anchor(t) {
  return t.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-');
}

// ============================================================================
// 2. DTO y validaciones
// ============================================================================
const VALIDATORS = /^(Is[A-Z]\w*|Max\w*|Min\w*|Matches|Length|Array\w+|ValidateNested|ValidateIf|Type|Transform|Allow|Equals|NotEquals|Contains|Not\w+|IsNotBeforeField)$/;
function genDtos() {
  let md = `# Parte 2 · Contratos de entrada (DTO) y sus validaciones\n\n`;
  md += `Toda petición pasa por el \`ValidationPipe\` global (\`whitelist\`, \`forbidNonWhitelisted\`, \`transform\`): una propiedad no declarada aquí se rechaza con 400, y los mensajes se traducen en \`api/src/common/validation-messages.ts\`. Las reglas son decoradores de \`class-validator\` y conversiones de \`class-transformer\`. Validadores propios: \`api/src/common/validation.ts\`.\n\n`;
  let n = 0;
  const files = walk(path.join(ROOT, 'api/src'), (p) => p.endsWith('.ts'));
  for (const f of files) {
    const sf = parse(f);
    const classes = [];
    sf.forEachChild((x) => {
      if (!ts.isClassDeclaration(x) || !x.name) return;
      const props = x.members.filter((m) => ts.isPropertyDeclaration(m) && decorators(m).some((d) => VALIDATORS.test(d.name)));
      if (!props.length) return;
      classes.push({ x, props });
    });
    if (!classes.length) continue;
    md += `## \`${rel(f)}\`\n\n`;
    for (const { x, props } of classes) {
      n++;
      md += `### ${x.name.text}${x.heritageClauses ? ' ' + x.heritageClauses.map((h) => h.getText()).join(' ') : ''}\n\n`;
      const d = jsdoc(x, sf);
      if (d) md += quoteBlock(d) + '\n';
      md += `| Campo | Tipo | Obligatorio | Reglas | Nota |\n|---|---|---|---|---|\n`;
      for (const p of x.members.filter((m) => ts.isPropertyDeclaration(m))) {
        const ds = decorators(p);
        const opt = !!p.questionToken || ds.some((q) => q.name === 'IsOptional' || q.name === 'ValidateIf');
        const reglas = ds.filter((q) => q.name !== 'ApiProperty' && q.name !== 'ApiPropertyOptional').map((q) => `@${q.name}(${q.args.join(', ')})`).join(' ');
        md += `| ${code(p.name.getText())} | ${code(p.type ? p.type.getText() : '')} | ${opt ? 'no' : 'sí'} | ${cell(code(reglas))} | ${cell(para(jsdoc(p, sf)))} |\n`;
      }
      md += '\n';
    }
  }
  return { md: md.replace('# Parte 2 · Contratos de entrada (DTO) y sus validaciones\n\n', `# Parte 2 · Contratos de entrada (DTO) y sus validaciones\n\n**${n}** clases de entrada.\n\n`), count: n };
}

// ============================================================================
// 3. Entidades / tablas
// ============================================================================
function objProps(text) {
  const o = {};
  if (!text || !text.trim().startsWith('{')) return o;
  const sf = ts.createSourceFile('x.ts', '(' + text + ')', ts.ScriptTarget.Latest, true);
  const expr = sf.statements[0] && sf.statements[0].expression && sf.statements[0].expression.expression;
  if (expr && ts.isObjectLiteralExpression(expr)) {
    for (const p of expr.properties) if (ts.isPropertyAssignment(p)) o[p.name.getText()] = p.initializer.getText();
  }
  return o;
}
function genEntities() {
  let md = `# Parte 3 · Modelo de datos: todas las tablas\n\n`;
  md += `Generado de las entidades TypeORM de \`api/src/entities\` (PostgreSQL 16). \`synchronize\` está apagado: el esquema real lo crean las migraciones (Parte 4); las entidades describen ese esquema. Convención: propiedades en camelCase, columnas en snake_case (\`name:\`).\n\n`;
  const ents = [];
  for (const f of walk(path.join(ROOT, 'api/src/entities'), (p) => p.endsWith('.ts'))) {
    const sf = parse(f);
    sf.forEachChild((x) => {
      if (!ts.isClassDeclaration(x) || !x.name) return;
      const cd = decorators(x);
      const e = cd.find((d) => d.name === 'Entity');
      if (!e) return;
      let table = strArg(e.args[0] || '');
      if (table.startsWith('{')) table = strArg(objProps(e.args[0]).name || '');
      const idx = cd.filter((d) => d.name === 'Index' || d.name === 'Unique' || d.name === 'Check').map((d) => `@${d.name}(${d.args.join(', ')})`);
      const cols = [];
      const rels = [];
      for (const m of x.members) {
        if (!ts.isPropertyDeclaration(m)) continue;
        const ds = decorators(m);
        const doc = para(jsdoc(m, sf));
        const colD = ds.find((d) => /Column$/.test(d.name) && d.name !== 'JoinColumn');
        const relD = ds.find((d) => ['ManyToOne', 'OneToMany', 'OneToOne', 'ManyToMany'].includes(d.name));
        const join = ds.find((d) => d.name === 'JoinColumn' || d.name === 'JoinTable');
        const pIdx = ds.filter((d) => d.name === 'Index').map((d) => `@Index(${d.args.join(', ')})`);
        if (colD) {
          let opts = {};
          let typeArg = '';
          for (const a of colD.args) {
            if (a.trim().startsWith('{')) opts = { ...opts, ...objProps(a) };
            else typeArg = strArg(a);
          }
          const auto = { CreateDateColumn: 'fecha de creación (automática)', UpdateDateColumn: 'fecha de actualización (automática)', DeleteDateColumn: 'fecha de borrado lógico (automática)' }[colD.name];
          const sqlType = strArg(opts.type || typeArg || auto || (colD.name === 'PrimaryGeneratedColumn' ? 'increment' : ''));
          const notes = [];
          if (colD.name !== 'Column') notes.push(colD.name);
          if (opts.length) notes.push(`length ${opts.length}`);
          if (opts.precision) notes.push(`precision ${opts.precision}${opts.scale ? ',' + opts.scale : ''}`);
          if (opts.unique) notes.push('único');
          if (opts.enumName) notes.push(`enum ${strArg(opts.enumName)}`);
          if (opts.enum) notes.push(`valores de ${opts.enum}`);
          if (opts.array) notes.push('arreglo');
          if (opts.select === 'false') notes.push('no se selecciona por omisión');
          if (opts.transformer) notes.push('con transformador');
          notes.push(...pIdx);
          cols.push({
            prop: m.name.getText(), col: strArg(opts.name || '') || m.name.getText(), type: sqlType,
            ts: m.type ? m.type.getText() : '', nullable: opts.nullable === 'true' ? 'sí' : 'no',
            def: opts.default || '', notes: notes.join(' · '), doc,
          });
        } else if (relD) {
          const target = (relD.args[0] || '').replace(/^\(\)\s*=>\s*/, '');
          const o = relD.args.find((a) => a.trim().startsWith('{'));
          rels.push({ prop: m.name.getText(), kind: relD.name, target, join: join ? join.args.join(', ') : '', opts: o || '', doc });
        }
      }
      ents.push({ file: rel(f), cls: x.name.text, table, doc: jsdoc(x, sf), idx, cols, rels });
    });
  }
  ents.sort((a, b) => a.table.localeCompare(b.table));
  md += `**${ents.length}** entidades.\n\n## Índice\n\n${ents.map((e) => `- [\`${e.table}\`](#${anchor(e.table)}) — ${e.cls}`).join('\n')}\n\n`;
  for (const e of ents) {
    md += `## ${e.table}\n\nEntidad \`${e.cls}\` · \`${e.file}\`\n\n`;
    if (e.doc) md += quoteBlock(e.doc) + '\n';
    md += `| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |\n|---|---|---|---|---|---|---|---|\n`;
    for (const c of e.cols) md += `| ${code(c.col)} | ${code(c.prop)} | ${cell(c.type)} | ${code(cell(c.ts))} | ${c.nullable} | ${cell(code(c.def))} | ${cell(c.notes)} | ${cell(c.doc)} |\n`;
    if (e.rels.length) {
      md += `\n**Relaciones**\n\n| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |\n|---|---|---|---|---|---|\n`;
      for (const r of e.rels) md += `| ${code(r.prop)} | ${r.kind} | ${code(cell(r.target))} | ${cell(code(r.join))} | ${cell(code(r.opts))} | ${cell(r.doc)} |\n`;
    }
    if (e.idx.length) md += `\n**Índices y restricciones de tabla:** ${e.idx.map(code).join(' · ')}\n`;
    md += '\n';
  }
  return { md, count: ents.length };
}

// ============================================================================
// 4. Migraciones
// ============================================================================
function genMigrations() {
  const files = walk(path.join(ROOT, 'api/src/database/migrations'), (p) => p.endsWith('.ts'));
  let md = `# Parte 4 · Historia del esquema: todas las migraciones\n\n`;
  md += `**${files.length}** migraciones en \`api/src/database/migrations\`, en el orden en que se aplican (prefijo numérico). Se ejecutan con \`npm --prefix api run migration:run\` (desarrollo) o \`npm run migration:run:prod\` (producción, desde \`dist\`); TypeORM registra cada una en la tabla \`migrations\`. Política vigente: **solo aditivas**. La columna «Operaciones» se extrae del SQL del método \`up\`; «Destructivas» señala cualquier \`DROP\`/\`DELETE\`/\`TRUNCATE\` (casi siempre de migraciones tempranas o de limpieza de estructuras propias).\n\n`;
  md += `| # | Migración | Propósito | Tablas creadas | Columnas añadidas | Índices / tipos | Datos | Destructivas |\n|---|---|---|---|---|---|---|---|\n`;
  files.forEach((f, i) => {
    const t = read(f);
    const sf = parse(f);
    let doc = '';
    sf.forEachChild((x) => { if (ts.isClassDeclaration(x) && !doc) doc = jsdoc(x, sf); });
    if (!doc) doc = fileHeader(sf);
    const upMatch = t.match(/async up\([\s\S]*?\n {2}\}/);
    const up = upMatch ? upMatch[0] : t;
    const uniq = (a) => [...new Set(a)];
    const created = uniq([...up.matchAll(/CREATE TABLE (?:IF NOT EXISTS )?"?(\w+)"?/gi)].map((m) => m[1]));
    const added = uniq([...up.matchAll(/ALTER TABLE "?(\w+)"?\s+ADD(?: COLUMN)?(?: IF NOT EXISTS)? "?(\w+)"?/gi)].map((m) => `${m[1]}.${m[2]}`));
    const idx = uniq([...up.matchAll(/CREATE (?:UNIQUE )?INDEX (?:IF NOT EXISTS )?"?(\w+)"?/gi), ...up.matchAll(/CREATE TYPE "?(\w+)"?/gi)].map((m) => m[1]));
    const data = uniq([...up.matchAll(/(INSERT INTO|UPDATE) "?(\w+)"?/gi)].map((m) => `${m[1].toUpperCase().split(' ')[0]} ${m[2]}`));
    const destr = uniq([...up.matchAll(/(DROP (?:TABLE|COLUMN|INDEX|TYPE|CONSTRAINT)[^"'`,;]*?"?(\w+)"?|DELETE FROM "?(\w+)"?|TRUNCATE "?(\w+)"?)/gi)].map((m) => m[0].replace(/\s+/g, ' ').slice(0, 60)));
    const name = path.basename(f, '.ts');
    md += `| ${i + 1} | ${code(name)} | ${cell(para(doc))} | ${cell(created.map(code).join(', '))} | ${cell(added.map(code).join(', '))} | ${cell(idx.map(code).join(', '))} | ${cell(data.join(', '))} | ${cell(destr.map(code).join(', '))} |\n`;
  });
  return { md, count: files.length };
}

// ============================================================================
// 5. Módulos, servicios, reglas y trabajadores
// ============================================================================
function sig(m) {
  const ps = m.parameters.map((p) => p.getText().replace(/@\w+\([^)]*\)\s*/g, '').replace(/\s+/g, ' ')).join(', ');
  const ret = m.type ? ': ' + m.type.getText().replace(/\s+/g, ' ') : '';
  const r = m.type ? m.type.getText().replace(/\s+/g, ' ') : '';
  return `(${ps.length > 160 ? ps.slice(0, 157) + '…' : ps})${r ? ' → ' + (r.length > 120 ? r.slice(0, 117) + '…' : r) : ''}`;
}
/** Qué hace de verdad un cuerpo de método: errores, tablas, transacciones, auditoría, avisos, servicios usados. */
function efectos(body, repos) {
  if (!body) return '';
  const t = body.getText();
  const uniq = (a) => [...new Set(a)];
  const partes = [];
  // Errores
  const errs = [];
  const visit = (x) => {
    if (ts.isNewExpression(x) && /Exception$/.test(x.expression.getText()) && x.parent && ts.isThrowStatement(x.parent)) {
      const cls = x.expression.getText().replace(/Exception$/, '');
      const a0 = x.arguments && x.arguments[0];
      let det = '';
      if (a0) {
        if (ts.isStringLiteral(a0) || ts.isNoSubstitutionTemplateLiteral(a0)) det = a0.text;
        else if (ts.isObjectLiteralExpression(a0)) {
          const o = objProps(a0.getText());
          det = [o.code && strArg(o.code), o.message && (/^['"`]/.test(o.message) ? strArg(o.message) : '')].filter(Boolean).join(': ');
        } else if (ts.isTemplateExpression(a0)) det = a0.getText().slice(1, -1).replace(/\$\{[^}]*\}/g, '…');
        else det = '';
      }
      const st = { BadRequest: 400, Unauthorized: 401, Forbidden: 403, NotFound: 404, Conflict: 409, Gone: 410, PayloadTooLarge: 413, UnprocessableEntity: 422, InternalServerError: 500, ServiceUnavailable: 503 }[cls];
      errs.push(`${st || cls}${det ? ' «' + det.slice(0, 140) + '»' : ''}`);
    }
    ts.forEachChild(x, visit);
  };
  visit(body);
  if (errs.length) partes.push('**Errores:** ' + uniq(errs).join(' · '));
  // Repositorios (tabla de la entidad)
  const ops = {};
  for (const m of t.matchAll(/this\.(\w+)\.(find\w*|count\w*|save|insert|update|delete|softDelete|upsert|exist\w*|increment|decrement|remove|createQueryBuilder|query)\s*\(/g)) {
    const ent = repos[m[1]];
    if (!ent) continue;
    (ops[ent] = ops[ent] || new Set()).add(m[2]);
  }
  for (const m of t.matchAll(/getRepository\((\w+)\)\s*\.\s*(find\w*|count\w*|save|insert|update|delete|upsert|exist\w*|increment|createQueryBuilder)/g)) (ops[m[1]] = ops[m[1]] || new Set()).add(m[2]);
  for (const m of t.matchAll(/manager\.(insert|delete|update|save|find\w*|count|upsert)\((\w+)\s*,/g)) (ops[m[2]] = ops[m[2]] || new Set()).add(m[1]);
  if (Object.keys(ops).length) partes.push('**Entidades:** ' + Object.entries(ops).map(([e, s]) => `${e} (${[...s].join(', ')})`).join(' · '));
  // SQL directo
  const sql = [];
  for (const m of t.matchAll(/(?:FROM|JOIN|INTO|UPDATE)\s+"?([a-z_]{3,})"?/g)) if (!['set', 'the', 'now'].includes(m[1])) sql.push(m[1]);
  if (sql.length) partes.push('**SQL sobre:** ' + uniq(sql).map(code).join(', '));
  const conc = [];
  if (/\.transaction\(/.test(t)) conc.push('transacción');
  if (/FOR UPDATE SKIP LOCKED/.test(t)) conc.push('FOR UPDATE SKIP LOCKED');
  else if (/FOR UPDATE/.test(t)) conc.push('SELECT … FOR UPDATE');
  if (/pg_advisory_xact_lock/.test(t)) conc.push('pg_advisory_xact_lock');
  if (/ON CONFLICT|orIgnore\(\)|orUpdate\(/i.test(t)) conc.push('ON CONFLICT (idempotente)');
  if (conc.length) partes.push('**Concurrencia:** ' + conc.join(', '));
  const aud = uniq([...t.matchAll(/AuditEventType\.(\w+)/g)].map((m) => m[1]));
  if (aud.length) partes.push('**Auditoría:** ' + aud.map(code).join(', '));
  const not = uniq([...t.matchAll(/kind:\s*['"]([A-Z_]{4,})['"]/g)].map((m) => m[1]));
  if (not.length) partes.push('**Notificaciones:** ' + not.map(code).join(', '));
  const usa = uniq([...t.matchAll(/this\.(\w+)\.(\w+)\s*\(/g)].filter((m) => !repos[m[1]] && !['logger', 'config'].includes(m[1])).map((m) => `${m[1]}.${m[2]}`));
  if (usa.length) partes.push('**Usa:** ' + usa.slice(0, 25).map(code).join(', ') + (usa.length > 25 ? ' …' : ''));
  const propios = uniq([...t.matchAll(/this\.(\w+)\s*\(/g)].map((m) => m[1]));
  if (propios.length) partes.push('**Llama internamente a:** ' + propios.slice(0, 20).map(code).join(', '));
  return partes.join('<br>');
}
function reposOf(cls) {
  const map = {};
  for (const m of cls.members) {
    if (!ts.isConstructorDeclaration(m)) continue;
    for (const p of m.parameters) {
      const inj = decorators(p).find((d) => d.name === 'InjectRepository');
      if (inj) map[p.name.getText()] = inj.args[0];
      else if (p.type && /^Repository<(\w+)>/.test(p.type.getText())) map[p.name.getText()] = p.type.getText().match(/^Repository<(\w+)>/)[1];
    }
  }
  return map;
}
function describeFile(f) {
  const sf = parse(f);
  let md = '';
  const head = fileHeader(sf);
  const items = [];
  sf.forEachChild((x) => {
    const exported = (x.modifiers || []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (ts.isClassDeclaration(x) && x.name) {
      const cd = decorators(x).map((d) => '@' + d.name).join(' ');
      const members = [];
      const repos = reposOf(x);
      for (const m of x.members) {
        if (ts.isMethodDeclaration(m) || ts.isConstructorDeclaration(m) || ts.isGetAccessor(m)) {
          const mods = (m.modifiers || []).map((q) => q.getText()).filter((q) => ['private', 'protected', 'public', 'static', 'async', 'abstract'].includes(q));
          const name = ts.isConstructorDeclaration(m) ? 'constructor' : m.name.getText();
          if (ts.isConstructorDeclaration(m)) {
            const deps = m.parameters.map((p) => {
              const inj = decorators(p).find((d) => d.name === 'InjectRepository' || d.name === 'Inject');
              return inj ? `${p.name.getText()} ← @${inj.name}(${inj.args.join(', ')})` : `${p.name.getText()}: ${p.type ? p.type.getText() : '?'}`;
            });
            members.push({ name, mods: '', sig: 'inyecta: ' + deps.join(', '), doc: '' });
            continue;
          }
          members.push({ name, mods: mods.join(' '), sig: sig(m), doc: jsdoc(m, sf), ef: efectos(m.body, repos) });
        }
      }
      items.push({ kind: `clase${cd ? ' ' + cd : ''}`, name: x.name.text, doc: jsdoc(x, sf), members, exported });
    } else if (ts.isFunctionDeclaration(x) && x.name) {
      items.push({ kind: 'función', name: x.name.text, doc: jsdoc(x, sf), sig: sig(x), exported, ef: f.includes(`${path.sep}api${path.sep}`) ? efectos(x.body, {}) : '' });
    } else if (ts.isVariableStatement(x)) {
      for (const d of x.declarationList.declarations) {
        const doc = jsdoc(x, sf);
        const init = d.initializer ? d.initializer.getText() : '';
        const short = init.length <= 220 && !init.includes('=>') ? init : '';
        if (!doc && !exported) continue;
        items.push({ kind: 'constante', name: d.name.getText(), doc, value: short, exported });
      }
    } else if ((ts.isInterfaceDeclaration(x) || ts.isTypeAliasDeclaration(x) || ts.isEnumDeclaration(x)) && x.name) {
      const doc = jsdoc(x, sf);
      if (!doc) return;
      items.push({ kind: ts.isEnumDeclaration(x) ? 'enum' : ts.isInterfaceDeclaration(x) ? 'interfaz' : 'tipo', name: x.name.text, doc, exported });
    }
  });
  if (head && !items.some((i) => i.doc === head)) md += quoteBlock(head) + '\n';
  for (const it of items) {
    md += `#### ${it.kind} \`${it.name}\`${it.exported ? '' : ' (interna)'}\n\n`;
    if (it.doc) md += it.doc + '\n\n';
    if (it.sig) md += `Firma: ${code(it.sig)}\n\n`;
    if (it.ef) md += it.ef.split('<br>').map((l) => '- ' + l).join('\n') + '\n\n';
    if (it.value) md += `Valor: ${code(it.value)}\n\n`;
    if (it.members) {
      for (const m of it.members) {
        md += `- **${m.name}**${m.mods ? ' _(' + m.mods + ')_' : ''} ${code(m.sig)}`;
        if (m.doc) md += '\n' + m.doc.split('\n').map((l) => '  ' + (l ? '> ' + l : '>')).join('\n');
        if (m.ef) md += '\n' + m.ef.split('<br>').map((l) => '  - ' + l).join('\n');
        md += '\n';
      }
      md += '\n';
    }
  }
  return md;
}
function moduleMeta(f) {
  const t = read(f);
  const pick = (k) => {
    const m = t.match(new RegExp(k + ':\\s*\\[([\\s\\S]*?)\\]\\s*,?\\s*\\n'));
    return m ? m[1].replace(/\/\/.*$/gm, '').replace(/\s+/g, ' ').trim() : '';
  };
  return { imports: pick('imports'), controllers: pick('controllers'), providers: pick('providers'), exports: pick('exports') };
}
function genServices(group, dirs, title) {
  let md = `# ${title}\n\n`;
  md += `Generado de los archivos de cada módulo de \`api/src\` (excepto controladores, DTO y entidades, que están en las Partes 1 a 3). Por cada archivo: su propósito, y por cada clase o función, **su documentación tal como está en el código**, la firma y la visibilidad. Las dependencias que recibe cada servicio salen de su constructor (inyección de NestJS).\n\n`;
  for (const d of dirs) {
    const dir = path.join(ROOT, 'api/src', d);
    const files = walk(dir, (p) => /\.(ts)$/.test(p) && !p.endsWith('.controller.ts') && !p.includes(`${path.sep}dto${path.sep}`) && !p.endsWith('.module.ts'));
    const mods = walk(dir, (p) => p.endsWith('.module.ts'));
    md += `## Módulo \`${d}\`\n\n`;
    for (const mf of mods) {
      const m = moduleMeta(mf);
      md += `Módulo Nest \`${rel(mf)}\`:\n\n| | |\n|---|---|\n| Importa | ${cell(code(m.imports))} |\n| Controladores | ${cell(code(m.controllers))} |\n| Proveedores | ${cell(code(m.providers))} |\n| Exporta | ${cell(code(m.exports))} |\n\n`;
    }
    for (const f of files) {
      md += `### \`${rel(f)}\`\n\n` + describeFile(f);
    }
  }
  return md;
}

// ============================================================================
// 6. Paquete compartido
// ============================================================================
function genShared() {
  let md = `# Parte 6 · Paquete \`@perfil/shared\`: enumeraciones, reglas y constantes comunes\n\n`;
  md += `Compilado a \`shared/dist\` y consumido por la API, la web y el móvil. Es la **fuente única** de estados, etiquetas, máquinas de estado y constantes de los motores: la interfaz muestra exactamente las cifras con que la API calcula.\n\n`;
  for (const f of walk(path.join(ROOT, 'shared/src'), (p) => p.endsWith('.ts'))) {
    const sf = parse(f);
    md += `## \`${rel(f)}\`\n\n`;
    const head = fileHeader(sf);
    let first = true;
    sf.forEachChild((x) => {
      if (ts.isEnumDeclaration(x)) {
        const d = jsdoc(x, sf);
        if (first && head && d !== head) md += quoteBlock(head) + '\n';
        first = false;
        md += `### enum \`${x.name.text}\`\n\n${d ? d + '\n\n' : ''}| Miembro | Valor | Significado |\n|---|---|---|\n`;
        for (const m of x.members) md += `| ${code(m.name.getText())} | ${code(m.initializer ? m.initializer.getText() : '')} | ${cell(jsdoc(m, sf))} |\n`;
        md += '\n';
      } else if (ts.isVariableStatement(x)) {
        for (const dcl of x.declarationList.declarations) {
          const d = jsdoc(x, sf);
          const init = dcl.initializer ? dcl.initializer.getText() : '';
          md += `### constante \`${dcl.name.getText()}\`\n\n${d ? d + '\n\n' : ''}`;
          if (init && init.length <= 1500) md += '```ts\n' + init + '\n```\n\n';
          else if (init) md += `_(valor extenso: ver el archivo)_\n\n`;
        }
      } else if (ts.isFunctionDeclaration(x) && x.name) {
        md += `### función \`${x.name.text}\`\n\n${jsdoc(x, sf) ? jsdoc(x, sf) + '\n\n' : ''}Firma: ${code(sig(x))}\n\n`;
        if (x.body && x.body.getText().length < 700) md += '```ts\n' + x.getText().replace(/^\/\*\*[\s\S]*?\*\/\s*/, '') + '\n```\n\n';
      } else if ((ts.isInterfaceDeclaration(x) || ts.isTypeAliasDeclaration(x)) && x.name) {
        const d = jsdoc(x, sf);
        const t = x.getText();
        md += `### ${ts.isInterfaceDeclaration(x) ? 'interfaz' : 'tipo'} \`${x.name.text}\`\n\n${d ? d + '\n\n' : ''}`;
        if (t.length < 900) md += '```ts\n' + t.replace(/\/\*\*[\s\S]*?\*\/\s*/g, '') + '\n```\n\n';
      }
    });
  }
  return md;
}

// ============================================================================
// 7 y 8. Clientes
// ============================================================================
function serviceMap(file) {
  const sf = parse(file);
  const out = [];
  sf.forEachChild((x) => {
    if (!ts.isVariableStatement(x)) return;
    for (const d of x.declarationList.declarations) {
      if (!d.initializer || !ts.isObjectLiteralExpression(d.initializer)) continue;
      const svc = { name: d.name.getText(), doc: jsdoc(x, sf), fns: [] };
      for (const p of d.initializer.properties) {
        const txt = p.getText();
        const calls = [...txt.matchAll(/\bapi\s*\.\s*(get|post|patch|put|delete)\s*(?:<[\s\S]*?>)?\s*\(\s*(`[^`]*`|'[^']*'|"[^"]*")/g)].map((m) => `${m[1].toUpperCase()} ${m[2].slice(1, -1).replace(/\$\{[^}]*\}/g, ':x')}`);
        const fetches = [...txt.matchAll(/(?:fetch|descargar\w*|abrir\w*|subir\w*)\s*\(\s*(`[^`]*`|'[^']*')/g)].map((m) => m[1].slice(1, -1).replace(/\$\{[^}]*\}/g, ':x'));
        svc.fns.push({ name: p.name ? p.name.getText() : txt.slice(0, 30), doc: jsdoc(p, sf), calls: [...calls, ...fetches] });
      }
      out.push(svc);
    }
  });
  return out;
}
function genClient(kind) {
  const isWeb = kind === 'web';
  const base = path.join(ROOT, isWeb ? 'web/src' : 'mobile/src');
  let md = isWeb ? `# Parte 7 · Cliente web: rutas, pantallas, componentes y llamadas a la API\n\n` : `# Parte 8 · Aplicación móvil: navegación, pantallas, componentes y llamadas a la API\n\n`;
  md += isWeb
    ? `React 18 + Vite 5 + TypeScript, \`react-router-dom\` 6, \`axios\`, \`recharts\`, \`framer-motion\`, \`react-icons\`. Código en \`web/src\`.\n\n`
    : `Expo SDK 54 · React Native 0.81.5 · React 19.1 · React Navigation 6 (stack + bottom tabs) · \`axios\` · \`expo-secure-store\`, \`expo-camera\`, \`expo-document-picker\`, \`expo-file-system\`, \`expo-sharing\`. Código en \`mobile/src\`. Solo para el rol Estudiante.\n\n`;
  if (isWeb) {
    const app = read(path.join(base, 'App.tsx'));
    const imports = {};
    for (const m of app.matchAll(/(?:const|import)\s+(\w+)\s*=?\s*(?:lazy\(\(\)\s*=>\s*import\(|from\s*)['"]([^'"]+)['"]/g)) imports[m[1]] = m[2];
    for (const m of app.matchAll(/import\s+(\w+)\s+from\s+['"]([^'"]+)['"]/g)) imports[m[1]] = m[2];
    md += `## Mapa de rutas (\`web/src/App.tsx\`)\n\n| Ruta | Elemento | Archivo |\n|---|---|---|\n`;
    const appSf = parse(path.join(base, 'App.tsx'));
    const visitR = (x) => {
      if ((ts.isJsxSelfClosingElement(x) || ts.isJsxOpeningElement(x)) && x.tagName.getText() === 'Route') {
        let p = '', el = '';
        for (const a of x.attributes.properties) {
          if (!ts.isJsxAttribute(a)) continue;
          const n = a.name.getText();
          const v = a.initializer;
          if (n === 'path' && v) p = v.getText().replace(/^["']|["']$/g, '');
          if (n === 'element' && v) el = v.getText().replace(/^\{|\}$/g, '').replace(/\s+/g, ' ').trim();
        }
        if (p) {
          const comps = [...el.matchAll(/<(\w+)/g)].map((q) => q[1]);
          const target = comps.reverse().find((c) => imports[c] && !/ProtectedRoute|RoleGate/.test(c)) || comps[0];
          md += `| ${code(p)} | ${cell(code(el.length > 200 ? el.slice(0, 197) + '…' : el))} | ${cell(imports[target] ? code(imports[target]) : '')} |\n`;
        }
      }
      ts.forEachChild(x, visitR);
    };
    visitR(appSf);
    md += `\nLas rutas \`/student/*\`, \`/teacher/*\`, \`/director/*\`, \`/society/*\` y \`/admin/*\` están dentro de \`ProtectedRoute\` + \`RoleGate\`: sin sesión llevan a \`/login\`, y con otro rol al inicio de ese rol.\n\n`;
    md += `## Menú por rol (\`web/src/navigation.ts\`)\n\n`;
    const nav = read(path.join(base, 'navigation.ts'));
    for (const m of nav.matchAll(/\{\s*to:\s*'([^']+)',\s*label:\s*'([^']+)'(?:,\s*hint:\s*'([^']+)')?/g)) md += `- ${code(m[1])} — **${m[2]}**${m[3] ? ': ' + m[3] : ''}\n`;
    md += '\n';
  } else {
    const nav = read(path.join(base, 'navigation/RootNavigator.tsx'));
    md += `## Navegación (\`mobile/src/navigation/RootNavigator.tsx\`)\n\n| Pantalla | Componente | Título |\n|---|---|---|\n`;
    for (const m of nav.matchAll(/<(?:Stack|Tab)\.Screen\s+name="([^"]+)"(?:\s+component=\{(\w+)\})?[\s\S]*?(?:title:\s*'([^']+)')?/g)) md += `| ${code(m[1])} | ${code(m[2] || '')} | ${cell(m[3] || '')} |\n`;
    md += '\n' + describeFile(path.join(base, 'navigation/RootNavigator.tsx'));
  }
  // Servicios
  md += `## Capa de servicios: cada función y el endpoint que llama\n\n`;
  const svcFile = path.join(base, 'services/index.ts');
  for (const s of serviceMap(svcFile)) {
    md += `### \`${s.name}\`\n\n${s.doc ? s.doc + '\n\n' : ''}| Función | Endpoint(s) | Nota |\n|---|---|---|\n`;
    for (const fn of s.fns) md += `| ${code(fn.name)} | ${cell(fn.calls.map(code).join('<br>'))} | ${cell(para(fn.doc))} |\n`;
    md += '\n';
  }
  // Infraestructura del cliente
  md += `## Infraestructura del cliente\n\n`;
  for (const f of walk(base, (p) => /\.(ts|tsx)$/.test(p) && !p.includes(`${path.sep}pages${path.sep}`) && !p.includes(`${path.sep}screens${path.sep}`) && !p.endsWith(`services${path.sep}index.ts`) && !p.endsWith(`services${path.sep}types.ts`) && !p.endsWith('RootNavigator.tsx'))) {
    md += `### \`${rel(f)}\`\n\n` + describeFile(f);
  }
  // Pantallas
  const pagesDir = path.join(base, isWeb ? 'pages' : 'screens');
  md += `## Pantallas\n\n`;
  for (const f of walk(pagesDir, (p) => /\.(tsx|ts)$/.test(p))) {
    const t = read(f);
    const used = [...new Set([...t.matchAll(/\b(\w+Service)\.(\w+)/g)].map((m) => `${m[1]}.${m[2]}`))];
    const comps = [...new Set([...t.matchAll(/import\s+(?:\{([^}]+)\}|(\w+))\s+from\s+['"](\.\.?\/[^'"]*components[^'"]*)['"]/g)].map((m) => (m[1] || m[2]).replace(/\s+/g, ' ').trim()))];
    const lines = t.split('\n').length;
    md += `### \`${rel(f)}\` (${lines} líneas)\n\n`;
    md += describeFile(f);
    if (used.length) md += `**Llamadas a la API:** ${used.map(code).join(', ')}\n\n`;
    if (comps.length) md += `**Componentes propios:** ${comps.map(code).join(', ')}\n\n`;
    const titles = [...new Set([...t.matchAll(/<h[12][^>]*>\s*([^<{]{3,80})\s*</g), ...t.matchAll(/title=["']([^"']{3,80})["']/g)].map((m) => m[1].trim()))].slice(0, 25);
    if (titles.length) md += `**Títulos visibles:** ${titles.map((x) => '«' + x + '»').join(', ')}\n\n`;
  }
  return md;
}

// ============================================================================
// 9. Variables de entorno
// ============================================================================
function genEnv() {
  const uses = new Map();
  const add = (v, f, line) => { if (!uses.has(v)) uses.set(v, []); uses.get(v).push({ f, line }); };
  const files = [
    ...walk(path.join(ROOT, 'api/src'), (p) => p.endsWith('.ts')),
    ...walk(path.join(ROOT, 'web/src'), (p) => /\.(ts|tsx)$/.test(p)),
    ...walk(path.join(ROOT, 'mobile/src'), (p) => /\.(ts|tsx)$/.test(p)),
  ];
  for (const f of files) {
    read(f).split('\n').forEach((l, i) => {
      for (const m of l.matchAll(/(?:config|c|get|valor|cfg)\s*\.?\s*(?:get(?:OrThrow)?)?\s*(?:<[^>]*>)?\s*\(\s*['"]([A-Z][A-Z0-9_]{2,})['"]/g)) add(m[1], rel(f), `${i + 1}: ${l.trim()}`);
      for (const m of l.matchAll(/process\.env(?:\.|\[['"])([A-Z][A-Z0-9_]{2,})/g)) add(m[1], rel(f), `${i + 1}: ${l.trim()}`);
      for (const m of l.matchAll(/import\.meta\.env\.([A-Z][A-Z0-9_]{2,})/g)) add(m[1], rel(f), `${i + 1}: ${l.trim()}`);
    });
  }
  // Comentarios de .env.example
  const descr = {};
  for (const envf of ['.env.example', '.env.production.example']) {
    const p = path.join(ROOT, envf);
    if (!fs.existsSync(p)) continue;
    let buf = [];
    for (const l of read(p).split(/\r?\n/)) {
      if (/^\s*#/.test(l)) { buf.push(l.replace(/^\s*#\s?/, '')); continue; }
      const m = l.match(/^\s*([A-Z][A-Z0-9_]+)\s*=(.*)$/);
      if (m) { if (!descr[m[1]]) descr[m[1]] = { text: buf.join(' ').replace(/[=─-]{3,}/g, '').replace(/\s+/g, ' ').trim(), example: m[2].trim(), file: envf }; buf = []; }
      else if (!l.trim()) buf = [];
    }
  }
  const all = [...new Set([...uses.keys(), ...Object.keys(descr)])].filter((v) => !['NODE', 'TEST'].includes(v)).sort();
  let md = `# Parte 9 · Variables de entorno: todas, con dónde se leen\n\n`;
  md += `Se buscaron todas las lecturas \`config.get('X')\`, \`process.env.X\` e \`import.meta.env.X\` en API, web y móvil, y se cruzaron con los comentarios de \`.env.example\` y \`.env.production.example\`. La línea de código muestra el valor por omisión cuando existe. **${all.length}** variables.\n\n`;
  for (const v of all) {
    const d = descr[v];
    md += `### \`${v}\`\n\n`;
    if (d) md += `${d.text ? d.text + '\n\n' : ''}Ejemplo en \`${d.file}\`: ${code(d.example || '(vacío)')}\n\n`;
    const u = uses.get(v) || [];
    if (u.length) {
      md += u.slice(0, 8).map((x) => `- \`${x.f}\` línea ${code(x.line.length > 220 ? x.line.slice(0, 217) + '…' : x.line)}`).join('\n') + '\n';
      if (u.length > 8) md += `- … y ${u.length - 8} lecturas más.\n`;
      md += '\n';
    } else md += `_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._\n\n`;
  }
  return { md, count: all.length };
}

// ============================================================================
// 10. Pruebas
// ============================================================================
function testTitles(f) {
  const sf = parse(f);
  const out = [];
  const visit = (n, depth) => {
    if (ts.isCallExpression(n)) {
      const callee = n.expression.getText();
      const a0 = n.arguments[0];
      const isStr = a0 && (ts.isStringLiteral(a0) || ts.isNoSubstitutionTemplateLiteral(a0) || ts.isTemplateExpression(a0));
      if (/^(describe|it|test|test\.describe|describe\.skip|it\.skip|test\.skip)$/.test(callee) && isStr) {
        out.push({ depth, kind: /describe/.test(callee) ? 'grupo' : 'caso', title: a0.getText().slice(1, -1) });
        n.arguments.slice(1).forEach((x) => ts.forEachChild(x, (c) => visit(c, depth + (/describe/.test(callee) ? 1 : 0))));
        return;
      }
      if (callee === 'check' && n.arguments[1]) {
        const a1 = n.arguments[1];
        if (ts.isStringLiteral(a1) || ts.isNoSubstitutionTemplateLiteral(a1) || ts.isTemplateExpression(a1)) out.push({ depth, kind: 'comprobación', title: a1.getText().slice(1, -1) });
      }
    }
    ts.forEachChild(n, (c) => visit(c, depth));
  };
  visit(sf, 0);
  return out;
}
function genTests() {
  let md = `# Parte 10 · Pruebas: cada suite y cada caso\n\n`;
  md += `Títulos extraídos del código de cada prueba (\`describe/it/test\` y las comprobaciones \`check(condición, 'título')\` de las suites e2e propias). Cómo correrlas: ver el manual principal §22.\n\n`;
  const groups = [
    ['Unitarias puras (`node:test`)', walk(path.join(ROOT, 'api/test/unit'), (p) => p.endsWith('.ts')), 'npm --prefix api run test:unit'],
    ['Integración Jest + SuperTest', walk(path.join(ROOT, 'api/test/jest'), (p) => /\.(spec|test)\.ts$/.test(p)), 'npm run pruebas:jest'],
    ['Seguridad (Jest)', walk(path.join(ROOT, 'api/test/seguridad'), (p) => /\.spec\.ts$/.test(p)), 'npm run pruebas:seguridad'],
    ['Playwright Test (Chromium, Firefox, WebKit)', walk(path.join(ROOT, 'pruebas-e2e'), (p) => /\.spec\.ts$/.test(p)), 'npm run pruebas:playwright'],
    ['E2E propias contra la API y la web reales', walk(path.join(ROOT, 'scripts'), (p) => /[\\/]e2e-[\w-]+\.mjs$/.test(p)), 'node scripts/<archivo>'],
  ];
  let total = 0;
  for (const [title, files, cmd] of groups) {
    md += `## ${title}\n\nComando: \`${cmd}\`\n\n`;
    for (const f of files) {
      const ts_ = testTitles(f);
      const casos = ts_.filter((x) => x.kind !== 'grupo').length;
      total += casos;
      md += `### \`${rel(f)}\` — ${casos} casos\n\n`;
      const head = fileHeader(parse(f));
      if (head) md += quoteBlock(para(head)) + '\n';
      md += ts_.map((x) => `${'  '.repeat(x.depth)}- ${x.kind === 'grupo' ? '**' + x.title.replace(/\s+/g, ' ') + '**' : x.title.replace(/\s+/g, ' ').replace(/\$\{[^}]*\}/g, '…')}`).join('\n') + '\n\n';
    }
  }
  return { md: md.replace('# Parte 10 · Pruebas: cada suite y cada caso\n\n', `# Parte 10 · Pruebas: cada suite y cada caso\n\n**${total}** casos y comprobaciones con título en el código.\n\n`), count: total };
}

// ============================================================================
// 11. Scripts y herramientas
// ============================================================================
function genScripts() {
  let md = `# Parte 11 · Scripts, herramientas e infraestructura\n\n`;
  for (const pj of ['package.json', 'api/package.json', 'web/package.json', 'mobile/package.json', 'shared/package.json']) {
    const j = JSON.parse(read(path.join(ROOT, pj)));
    md += `## \`${pj}\` — ${j.name}\n\n${j.description ? j.description + '\n\n' : ''}| Script | Comando |\n|---|---|\n`;
    for (const [k, v] of Object.entries(j.scripts || {})) md += `| ${code(k)} | ${cell(code(v))} |\n`;
    const deps = { ...(j.dependencies || {}) };
    const dev = { ...(j.devDependencies || {}) };
    if (Object.keys(deps).length) md += `\n**Dependencias:** ${Object.entries(deps).map(([k, v]) => code(k + '@' + v)).join(', ')}\n`;
    if (Object.keys(dev).length) md += `\n**Dependencias de desarrollo:** ${Object.entries(dev).map(([k, v]) => code(k + '@' + v)).join(', ')}\n`;
    md += '\n';
  }
  md += `## Archivos de \`scripts/\`\n\n| Archivo | Propósito |\n|---|---|\n`;
  for (const f of walk(path.join(ROOT, 'scripts'), (p) => /\.(mjs|cjs|js|ps1|ts)$/.test(p))) {
    let head = '';
    if (/\.(mjs|cjs|js|ts)$/.test(f)) head = para(fileHeader(parse(f)));
    else head = (read(f).match(/^(?:\s*#.*\n)+/) || [''])[0].replace(/^\s*#\s?/gm, ' ').trim();
    md += `| ${code(rel(f))} | ${cell(head.slice(0, 400))} |\n`;
  }
  md += `\n## Infraestructura como archivos\n\n`;
  for (const f of ['Dockerfile', 'railway.json', 'docker/docker-compose.yml', '.github/workflows/ci.yml', 'playwright.config.ts', 'sonar-project.properties', 'api/jest.config.js', 'api/jest.seguridad.config.js', 'api/nest-cli.json', 'api/tsconfig.json', 'web/vite.config.ts', 'mobile/app.json', 'mobile/eas.json', 'api/src/database/data-source.ts']) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    const ext = path.extname(f).slice(1) || 'dockerfile';
    md += `### \`${f}\`\n\n\`\`\`${ext === 'yml' ? 'yaml' : ext}\n${read(p).trim()}\n\`\`\`\n\n`;
  }
  return md;
}

// ============================================================================
// ============================================================================
// 12. Trazas de punta a punta: pantalla → cliente → endpoint → API → tablas
// ============================================================================
function genCross() {
  // Entidad → tabla
  const tablaDe = {};
  for (const f of walk(path.join(ROOT, 'api/src/entities'), (p) => p.endsWith('.ts'))) {
    for (const m of read(f).matchAll(/@Entity\(\s*(?:\{\s*name:\s*)?'([a-z_]+)'[^)]*\)[\s\S]*?export class (\w+)/g)) tablaDe[m[2]] = m[1];
  }
  // Clase → método → { tablas directas, llamadas internas, llamadas a otros servicios }
  const clases = {};
  for (const f of walk(path.join(ROOT, 'api/src'), (p) => p.endsWith('.ts') && !p.includes(`${path.sep}entities${path.sep}`))) {
    const sf = parse(f);
    sf.forEachChild((x) => {
      if (!ts.isClassDeclaration(x) || !x.name) return;
      const repos = reposOf(x);
      const deps = {};
      for (const m of x.members) if (ts.isConstructorDeclaration(m)) for (const p of m.parameters) if (p.type) deps[p.name.getText()] = p.type.getText();
      const metodos = {};
      for (const m of x.members) {
        if (!ts.isMethodDeclaration(m) || !m.body) continue;
        const t = m.body.getText();
        const tablas = new Set();
        for (const mm of t.matchAll(/this\.(\w+)\.(find\w*|count\w*|save|insert|update|delete|softDelete|upsert|exist\w*|increment|decrement|remove|createQueryBuilder|query)\s*\(/g)) {
          const e = repos[mm[1]]; if (e && tablaDe[e]) tablas.add(tablaDe[e]);
        }
        for (const mm of t.matchAll(/(?:getRepository\(|manager\.\w+\()(\w+)/g)) if (tablaDe[mm[1]]) tablas.add(tablaDe[mm[1]]);
        for (const mm of t.matchAll(/(?:FROM|JOIN|INTO|UPDATE)\s+"?([a-z_]{3,})"?/g)) if (Object.values(tablaDe).includes(mm[1])) tablas.add(mm[1]);
        const internas = [...t.matchAll(/this\.(\w+)\s*\(/g)].map((q) => q[1]);
        const externas = [...t.matchAll(/this\.(\w+)\.(\w+)\s*\(/g)].filter((q) => deps[q[1]] && !repos[q[1]]).map((q) => [deps[q[1]], q[2]]);
        metodos[m.name.getText()] = { tablas, internas, externas };
      }
      clases[x.name.text] = metodos;
    });
  }
  // Puertos inyectados por token → su implementación real.
  const PUERTOS = {
    TrajectoryRecalculationPort: 'TrajectoryRecalculationService', NotificationEmitter: 'PersistentNotificationEmitter',
    MailPort: 'MailService', OcrPort: 'TesseractOcrAdapter', StoragePort: 'LocalStorageDriver', AiAssistancePort: 'OpenAiCompatibleAdapter',
  };
  const alcance = (cls0, met, prof = 0, vistos = new Set()) => {
    const cls = PUERTOS[cls0] || cls0;
    const key = cls + '.' + met;
    const res = new Set();
    if (vistos.has(key) || prof > 5 || !clases[cls] || !clases[cls][met]) return res;
    vistos.add(key);
    const d = clases[cls][met];
    d.tablas.forEach((t) => res.add(t));
    for (const i of d.internas) alcance(cls, i, prof + 1, vistos).forEach((t) => res.add(t));
    for (const [c2, m2] of d.externas) alcance(c2, m2, prof + 1, vistos).forEach((t) => res.add(t));
    return res;
  };
  // Rutas de la API indexadas por verbo + ruta normalizada
  const norm = (p) => p.replace(/^\/api/, '').split('?')[0].replace(/\$\{[^}]*\}/g, ':x').replace(/:[A-Za-z_]\w*/g, ':x').replace(/\/+$/, '') || '/';
  const rutas = {};
  for (const c of controllers().filter((q) => q.registered)) {
    for (const r of c.routes) {
      for (const p of r.path.split(' y ')) {
        const tablas = new Set();
        const servicios = r.calls.map((call) => {
          const [prop, met] = call.split('.');
          const cls = c.deps[prop];
          if (cls) alcance(cls, met).forEach((t) => tablas.add(t));
          return cls ? `${cls}.${met}` : call;
        });
        rutas[`${r.verb} ${norm(p)}`] = { ctrl: `${c.name}.${r.handler}`, acceso: r.access, servicios, tablas: [...tablas].sort() };
      }
    }
  }
  let md = `# Parte 12 · Trazas de punta a punta: de la pantalla a la tabla\n\n`;
  md += `Cada función de la capa de servicios del cliente se cruza con la ruta de la API que llama, el controlador y el método de servicio que la atienden, y las **tablas que ese método lee o escribe** (directamente o a través de los métodos y servicios que invoca, hasta 5 niveles). Sirve para seguir cualquier acción del usuario hasta la base de datos.\n\n`;
  md += `Limitaciones de la extracción: las tablas se deducen de repositorios inyectados, \`getRepository\`, \`manager.*\` y SQL escrito a mano; una llamada que se arma dinámicamente puede no aparecer.\n\n`;
  for (const kind of ['web', 'mobile']) {
    const base = path.join(ROOT, kind === 'web' ? 'web/src' : 'mobile/src');
    const pantallas = {};
    for (const f of walk(path.join(base, kind === 'web' ? 'pages' : 'screens'), (p) => /\.(tsx|ts)$/.test(p))
      .concat(walk(path.join(base, 'components'), (p) => /\.(tsx|ts)$/.test(p)))) {
      for (const m of read(f).matchAll(/\b(\w+Service)\.(\w+)/g)) {
        const k = `${m[1]}.${m[2]}`;
        (pantallas[k] = pantallas[k] || new Set()).add(path.basename(f).replace(/\.(tsx|ts)$/, ''));
      }
    }
    md += `## ${kind === 'web' ? 'Cliente web' : 'Aplicación móvil'}\n\n`;
    let sinRuta = 0;
    for (const s of serviceMap(path.join(base, 'services/index.ts'))) {
      md += `### \`${s.name}\`\n\n| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |\n|---|---|---|---|---|---|\n`;
      for (const fn of s.fns) {
        const usos = [...(pantallas[`${s.name}.${fn.name}`] || [])].join(', ');
        if (!fn.calls.length) { md += `| ${code(fn.name)} | ${cell(usos)} | _(sin llamada HTTP directa)_ | | | |\n`; continue; }
        for (const call of fn.calls) {
          const [verb, ...rest] = call.split(' ');
          const key = `${verb} ${norm(rest.join(' '))}`;
          const r = rutas[key];
          if (!r) sinRuta++;
          md += `| ${code(fn.name)} | ${cell(usos)} | ${code(call)} | ${r ? code(r.ctrl) + '<br>' + cell(r.acceso) : '_no encontrada_'} | ${r ? cell(r.servicios.map(code).join('<br>')) : ''} | ${r ? cell(r.tablas.map(code).join(', ')) : ''} |\n`;
        }
      }
      md += '\n';
    }
    if (sinRuta) md += `_${sinRuta} llamadas no se pudieron emparejar automáticamente con una ruta (rutas armadas en tiempo de ejecución); se pueden buscar por su ruta en la Parte 1._\n\n`;
  }
  return md;
}

fs.mkdirSync(OUT, { recursive: true });
const stats = {};
const w = (name, md) => { fs.writeFileSync(path.join(OUT, name), md); stats[name] = (md.length / 1024).toFixed(0) + ' KB'; };
const r1 = genRoutes(); w('01-API-RUTAS.md', r1.md);
const r2 = genDtos(); w('02-API-DTO-VALIDACIONES.md', r2.md);
const r3 = genEntities(); w('03-BASE-DE-DATOS-TABLAS.md', r3.md);
const r4 = genMigrations(); w('04-BASE-DE-DATOS-MIGRACIONES.md', r4.md);
const GRUPOS = [
  ['05a-SERVICIOS-NUCLEO-E-IDENTIDAD.md', 'Parte 5a · Servicios: núcleo, configuración, identidad, cuentas y archivos', ['config', 'common', 'auth', 'identity', 'users', 'roles', 'imports', 'access', 'audit', 'mail', 'storage', 'health', 'help', 'database']],
  ['05b-SERVICIOS-ACTIVIDADES-Y-CREDENCIALES.md', 'Parte 5b · Servicios: actividades, constancias, credenciales externas y motor de validación', ['activities', 'constancies', 'certificates', 'evidences', 'validation', 'verifiable-credentials']],
  ['05c-SERVICIOS-PROYECTOS-PERFIL-Y-MOTORES.md', 'Parte 5c · Servicios: perfil, orientación, proyectos, afinidad, trayectoria, recomendaciones y tecnologías respaldadas', ['profiles', 'onboarding', 'projects', 'project-feedback', 'affinity-recalc', 'backed-skills', 'trajectory', 'recommendations']],
  ['05d-SERVICIOS-COLABORACION-GAMIFICACION-REPORTES.md', 'Parte 5d · Servicios: colaboración, gamificación, biblioteca, catálogos, reportes, notificaciones e IA', ['collaboration', 'gamification', 'library', 'catalogs', 'reports', 'notifications', 'ai']],
];
const allDirs = fs.readdirSync(path.join(ROOT, 'api/src'), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'entities').map((d) => d.name);
const cubiertos = GRUPOS.flatMap((g) => g[2]);
const faltan = allDirs.filter((d) => !cubiertos.includes(d));
if (faltan.length) GRUPOS[0][2].push(...faltan);
for (const [file, title, dirs] of GRUPOS) w(file, genServices(file, dirs, title));
w('06-PAQUETE-COMPARTIDO.md', genShared());
w('07-CLIENTE-WEB.md', genClient('web'));
w('08-APLICACION-MOVIL.md', genClient('mobile'));
const r9 = genEnv(); w('09-VARIABLES-DE-ENTORNO.md', r9.md);
const r10 = genTests(); w('10-PRUEBAS.md', r10.md);
w('11-SCRIPTS-E-INFRAESTRUCTURA.md', genScripts());
w('12-TRAZAS-DE-PUNTA-A-PUNTA.md', genCross());
console.log(JSON.stringify({ rutas: r1.total, controladores: r1.count, dtos: r2.count, tablas: r3.count, migraciones: r4.count, variables: r9.count, pruebas: r10.count, faltabanEnGrupos: faltan, stats }, null, 1));
