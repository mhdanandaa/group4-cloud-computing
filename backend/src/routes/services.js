import { Router } from 'express';
import { db, nextId, persist } from '../data/db.js';

const router = Router();

router.get('/', (req, res) => res.json(db.services));

router.get('/:id', (req, res) => {
  const s = db.services.find((x) => x.id === req.params.id);
  if (!s) return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
  res.json(s);
});

router.post('/', (req, res) => {
  const { date, customerId, vehicleId, complaint, laborCost, items = [] } = req.body || {};

  if (!customerId || !vehicleId || !String(complaint || '').trim())
    return res.status(400).json({ message: 'Pelanggan, kendaraan, dan keluhan wajib diisi' });
  if (!db.customers.some((c) => c.id === customerId)) return res.status(400).json({ message: 'Pelanggan tidak ditemukan' });
  const vehicle = db.vehicles.find((v) => v.id === vehicleId);
  if (!vehicle || vehicle.customerId !== customerId)
    return res.status(400).json({ message: 'Kendaraan tidak ditemukan atau bukan milik pelanggan ini' });
  const labor = Number(laborCost);
  if (Number.isNaN(labor) || labor < 0) return res.status(400).json({ message: 'Biaya jasa tidak valid' });

  const used = {};
  const finalItems = [];
  for (const it of items) {
    const p = db.spareparts.find((x) => x.id === it.sparepartId);
    const qty = Number(it.qty);
    if (!p) return res.status(400).json({ message: 'Sparepart tidak ditemukan' });
    if (!(qty > 0)) return res.status(400).json({ message: 'Jumlah sparepart harus lebih dari 0' });
    used[p.id] = (used[p.id] || 0) + qty;
    finalItems.push({ sparepartId: p.id, qty, price: p.price }); // harga diambil dari server
  }
  for (const id in used) {
    const p = db.spareparts.find((x) => x.id === id);
    if (used[id] > p.stock) return res.status(400).json({ message: `Jumlah ${p.name} melebihi stok (${p.stock})` });
  }

  for (const id in used) db.spareparts.find((x) => x.id === id).stock -= used[id];
  const total = labor + finalItems.reduce((a, i) => a + i.price * i.qty, 0);
  const service = {
    id: nextId('SV', db.services),
    date: date || new Date().toISOString().slice(0, 10),
    customerId, vehicleId, complaint: String(complaint).trim(),
    items: finalItems, laborCost: labor, total,
  };
  db.services.push(service);
  persist();
  res.status(201).json(service);
});

export default router;