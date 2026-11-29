/**
 * Borrar prints em pasta: lê as imagens de UMA pasta escolhida pelo usuário e grava o resultado em <pasta>\borrados.
 * Nunca mexe nos originais. Só aceita nomes de arquivo simples (sem caminho) e só imagens. Sem dependências do Electron: dá para testar com Node.
 */
const fs = require('node:fs');
const path = require('node:path');

const OUT = 'borrados';
const IMG = /\.(png|jpe?g|webp)$/i;
const MAX_BYTES = 60 * 1024 * 1024;
const SUFFIX = '-sem-preco.png';

const outName = name => `${path.parse(name).name}${SUFFIX}`;
const simple = name => typeof name === 'string' && name === path.basename(name) && !/[\\/]/.test(name) && name !== '.' && name !== '..';

/** Imagens da pasta (sem entrar em subpastas) e se já têm versão borrada. */
function listImages(folder) {
  const out = path.join(folder, OUT);
  const done = new Set(fs.existsSync(out) ? fs.readdirSync(out) : []);
  return fs.readdirSync(folder, { withFileTypes: true })
    .filter(d => d.isFile() && IMG.test(d.name))
    .map(d => ({ name: d.name, done: done.has(outName(d.name)) }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { numeric: true }));
}

/** Lê uma imagem da pasta e devolve data URL (o site borra no navegador). */
function readImage(folder, name) {
  if (!simple(name) || !IMG.test(name)) throw new Error('Arquivo não permitido.');
  const file = path.join(folder, name);
  const size = fs.statSync(file).size;
  if (size > MAX_BYTES) throw new Error('Imagem grande demais.');
  const ext = path.extname(name).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
}

/** Grava o PNG borrado em <pasta>\borrados\<nome>-sem-preco.png (sobrescreve a versão anterior). */
function writeResult(folder, name, base64) {
  if (!simple(name) || !IMG.test(name)) throw new Error('Arquivo não permitido.');
  const bytes = Buffer.from(String(base64 || '').replace(/^data:[^,]*,/, ''), 'base64');
  if (bytes.length < 8 || bytes.length > MAX_BYTES * 2) throw new Error('Imagem inválida.');
  if (bytes.readUInt32BE(0) !== 0x89504e47) throw new Error('A imagem borrada precisa ser PNG.');
  const dir = path.join(folder, OUT);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, outName(name));
  fs.writeFileSync(file, bytes);
  return file;
}

module.exports = { listImages, readImage, writeResult, outName, OUT };
