import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';

const { ADMIN_USERNAME: username, ADMIN_PASSWORD: password } = process.env;
let server, base, token;

const call = async (path, { method = 'GET', body, auth = token, url = base } = {}) => {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (auth) headers.Authorization = `Bearer ${auth}`;
  const res = await fetch(url + path, { method, headers, body: body && JSON.stringify(body) });
  return { status: res.status, body: res.status === 204 ? null : await res.json() };
};

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('health', async () => {
  const res = await call('/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: 'ok' });
});

test('login salah ditolak, login benar mendapat token', async () => {
  const wrong = await call('/api/login', { method: 'POST', body: { username, password: 'salah' } });
  assert.equal(wrong.status, 401);
  const ok = await call('/api/login', { method: 'POST', body: { username, password } });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.username, username);
  assert.equal(ok.body.user.password, undefined);
  token = ok.body.token;
  assert.ok(token);
});

test('endpoint data butuh token', async () => {
  for (const path of ['/api/customers', '/api/vehicles', '/api/spareparts', '/api/services']) {
    assert.equal((await call(path, { auth: null })).status, 401, path);
    assert.equal((await call(path, { auth: 'token-palsu' })).status, 401, path);
  }
});

test('CRUD pelanggan', async () => {
  const data = { name: 'Citra', phone: '0800', address: 'Jl. Tes' };
  const created = await call('/api/customers', { method: 'POST', body: data });
  assert.equal(created.status, 201);
  const path = `/api/customers/${created.body.id}`;
  assert.deepEqual((await call(path)).body, { id: created.body.id, ...data });

  const updated = await call(path, { method: 'PUT', body: { ...data, name: 'Citra Dewi' } });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.name, 'Citra Dewi');

  assert.equal((await call(path, { method: 'DELETE' })).status, 204);
  assert.equal((await call(path)).status, 404);
});

test('pelanggan dengan kendaraan tidak bisa dihapus', async () => {
  const res = await call('/api/customers/C001', { method: 'DELETE' });
  assert.equal(res.status, 409);
  assert.equal((await call('/api/customers/C001')).status, 200);
});

const transaction = (qty) => ({
  customerId: 'C001', vehicleId: 'V001', complaint: 'Ganti oli', laborCost: 10000,
  // price dan total dari klien harus diabaikan
  items: [{ sparepartId: 'S001', qty, price: 1 }], total: 1,
});
const stock = async () => (await call('/api/spareparts/S001')).body.stock;

test('transaksi: harga dan total dari server, stok berkurang', async () => {
  const { price, stock: awal } = (await call('/api/spareparts/S001')).body;
  const res = await call('/api/services', { method: 'POST', body: transaction(2) });
  assert.equal(res.status, 201);
  assert.equal(res.body.items[0].price, price);
  assert.equal(res.body.total, 10000 + 2 * price);
  assert.equal(await stock(), awal - 2);
});

test('transaksi ditolak kalau melebihi stok', async () => {
  const awal = await stock();
  const jumlah = (await call('/api/services')).body.length;
  const res = await call('/api/services', { method: 'POST', body: transaction(awal + 1) });
  assert.equal(res.status, 400);
  assert.equal(await stock(), awal);
  assert.equal((await call('/api/services')).body.length, jumlah);
});

test('logout membuat token tidak berlaku', async () => {
  assert.equal((await call('/api/logout', { method: 'POST' })).status, 204);
  assert.equal((await call('/api/customers')).status, 401);
});

const freePort = async () => {
  const s = createServer().listen(0);
  await once(s, 'listening');
  const { port } = s.address();
  s.close();
  await once(s, 'close');
  return port;
};

// Menjalankan server sebagai proses Node terpisah, lalu login.
const start = async (dataFile) => {
  const port = await freePort();
  const child = spawn(process.execPath, [fileURLToPath(new URL('../src/server.js', import.meta.url))], {
    env: { ...process.env, PORT: String(port), DATA_FILE: dataFile },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await new Promise((resolve, reject) => {
    child.stdout.once('data', resolve);
    child.once('exit', (code) => reject(new Error(`server berhenti (kode ${code})`)));
  });
  const url = `http://127.0.0.1:${port}`;
  const login = await call('/api/login', { method: 'POST', body: { username, password }, url });
  const stop = async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    child.kill();
    await once(child, 'exit');
  };
  return { url, auth: login.body.token, stop };
};

test('data tetap ada setelah restart', { timeout: 20000 }, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'bengkel-'));
  const dataFile = join(dir, 'data', 'bengkel.json');
  let app1, app2;
  t.after(async () => {
    await app1?.stop();
    await app2?.stop();
    rmSync(dir, { recursive: true, force: true });
  });

  app1 = await start(dataFile);
  const send = (path, method, body) => call(path, { method, body, ...app1 });
  const customer = { name: 'Dina', phone: '0811', address: 'Jl. Simpan' };
  const added = (await send('/api/customers', 'POST', customer)).body;
  await send(`/api/customers/${added.id}`, 'PUT', { ...customer, name: 'Dina Baru' });
  await send('/api/vehicles/V002', 'DELETE');
  await send('/api/services', 'POST', transaction(1));
  const read = async (target) => {
    const out = {};
    for (const name of ['customers', 'vehicles', 'spareparts', 'services'])
      out[name] = (await call(`/api/${name}`, target)).body;
    return out;
  };
  const sebelum = await read(app1);
  await app1.stop();
  assert.ok(existsSync(dataFile));
  assert.ok(!existsSync(`${dataFile}.tmp`));

  app2 = await start(dataFile);
  assert.deepEqual(await read(app2), sebelum);
  assert.equal(sebelum.customers.at(-1).name, 'Dina Baru');
  assert.equal(sebelum.vehicles.length, 1);
});
