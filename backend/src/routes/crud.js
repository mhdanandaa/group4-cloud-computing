import { Router } from 'express';
import { db, nextId, persist } from '../data/db.js';

export function crudRouter({ name, prefix, label, fields, canDelete = () => null, validate = () => null }) {
  const router = Router();

  const clean = (body) => {
    const out = {};
    for (const f of fields) {
      let v = body?.[f.key];
      if (v === undefined || v === null || v === '') return { error: `${f.label} wajib diisi` };
      if (f.type === 'number') {
        v = Number(v);
        if (Number.isNaN(v)) return { error: `${f.label} harus berupa angka` };
        if (v < 0) return { error: `${f.label} tidak boleh negatif` };
      }
      out[f.key] = v;
    }
    const custom = validate(out);
    return custom ? { error: custom } : { data: out };
  };

  router.get('/', (req, res) => res.json(db[name]));

  router.get('/:id', (req, res) => {
    const item = db[name].find((x) => x.id === req.params.id);
    if (!item) return res.status(404).json({ message: `${label} tidak ditemukan` });
    res.json(item);
  });

  router.post('/', (req, res) => {
    const { data, error } = clean(req.body);
    if (error) return res.status(400).json({ message: error });
    const item = { id: nextId(prefix, db[name]), ...data };
    db[name].push(item);
    persist();
    res.status(201).json(item);
  });

  router.put('/:id', (req, res) => {
    const i = db[name].findIndex((x) => x.id === req.params.id);
    if (i < 0) return res.status(404).json({ message: `${label} tidak ditemukan` });
    const { data, error } = clean(req.body);
    if (error) return res.status(400).json({ message: error });
    db[name][i] = { id: db[name][i].id, ...data };
    persist();
    res.json(db[name][i]);
  });

  router.delete('/:id', (req, res) => {
    const item = db[name].find((x) => x.id === req.params.id);
    if (!item) return res.status(404).json({ message: `${label} tidak ditemukan` });
    const msg = canDelete(item);
    if (msg) return res.status(409).json({ message: msg });
    db[name] = db[name].filter((x) => x.id !== req.params.id);
    persist();
    res.status(204).end();
  });

  return router;
}