const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { listImages, readImage, writeResult, outName } = require('./prints-store.cjs');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'prints-'));
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32, 7)]);

test('lista só imagens da pasta, em ordem natural, e marca as que já foram feitas', () => {
  const dir = tmp();
  for (const f of ['print 10.png', 'print 2.jpg', 'nota.txt', 'video.mp4', 'x.WEBP']) fs.writeFileSync(path.join(dir, f), 'x');
  fs.mkdirSync(path.join(dir, 'sub')); fs.writeFileSync(path.join(dir, 'sub', 'dentro.png'), 'x');
  fs.mkdirSync(path.join(dir, 'borrados')); fs.writeFileSync(path.join(dir, 'borrados', outName('print 2.jpg')), PNG);
  assert.deepEqual(listImages(dir), [
    { name: 'print 2.jpg', done: true },
    { name: 'print 10.png', done: false },
    { name: 'x.WEBP', done: false },
  ]);
});

test('lê a imagem como data URL e recusa caminho, subpasta e arquivo que não é imagem', () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'a.png'), PNG);
  fs.writeFileSync(path.join(dir, 'senha.txt'), 'segredo');
  assert.match(readImage(dir, 'a.png'), /^data:image\/png;base64,/);
  for (const bad of ['../a.png', '..\\a.png', 'sub/a.png', 'C:\\Windows\\win.ini', 'senha.txt', '', null]) {
    assert.throws(() => readImage(dir, bad), /não permitido/);
  }
});

test('grava o resultado em borrados sem tocar no original, e só aceita PNG', () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'a.jpg'), 'original');
  const file = writeResult(dir, 'a.jpg', 'data:image/png;base64,' + PNG.toString('base64'));
  assert.equal(file, path.join(dir, 'borrados', 'a-sem-preco.png'));
  assert.deepEqual(fs.readFileSync(file), PNG);
  assert.equal(fs.readFileSync(path.join(dir, 'a.jpg'), 'utf8'), 'original');
  assert.throws(() => writeResult(dir, 'a.jpg', Buffer.from('nao e png nenhum').toString('base64')), /PNG/);
  assert.throws(() => writeResult(dir, '../fora.png', PNG.toString('base64')), /não permitido/);
  assert.throws(() => writeResult(dir, 'a.jpg', ''), /inválida/);
});
