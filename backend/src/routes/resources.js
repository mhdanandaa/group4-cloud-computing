import { db } from '../data/db.js';
import { crudRouter } from './crud.js';

export const customers = crudRouter({
  name: 'customers', prefix: 'C', label: 'Pelanggan',
  fields: [{ key: 'name', label: 'Nama' }, { key: 'phone', label: 'Telepon' }, { key: 'address', label: 'Alamat' }],
  canDelete: (c) => (db.vehicles.some((v) => v.customerId === c.id) ? 'Pelanggan masih memiliki kendaraan' : null),
});

export const vehicles = crudRouter({
  name: 'vehicles', prefix: 'V', label: 'Kendaraan',
  fields: [
    { key: 'customerId', label: 'Pemilik' }, { key: 'brand', label: 'Merek' }, { key: 'model', label: 'Model' },
    { key: 'plate', label: 'Nomor Polisi' }, { key: 'year', label: 'Tahun', type: 'number' },
  ],
  validate: (v) => (db.customers.some((c) => c.id === v.customerId) ? null : 'Pemilik tidak ditemukan'),
  canDelete: (v) => (db.services.some((s) => s.vehicleId === v.id) ? 'Kendaraan memiliki riwayat servis' : null),
});

export const spareparts = crudRouter({
  name: 'spareparts', prefix: 'S', label: 'Sparepart',
  fields: [
    { key: 'name', label: 'Nama' }, { key: 'stock', label: 'Stok', type: 'number' },
    { key: 'price', label: 'Harga Satuan', type: 'number' }, { key: 'minStock', label: 'Batas Minimum Stok', type: 'number' },
  ],
  canDelete: (p) =>
    db.services.some((s) => s.items.some((i) => i.sparepartId === p.id)) ? 'Sparepart sudah dipakai di transaksi' : null,
});