import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { config } from "../config.js";

// Koleksi yang disimpan ke DATA_FILE. Akun admin tetap dari environment.
const persisted = ["customers", "vehicles", "spareparts", "services"];

export const db = {
  users: [
    {
      username: config.admin.username,
      password: config.admin.password,
      name: config.admin.name,
    },
  ],
  customers: [
    {
      id: "C001",
      name: "Andi",
      phone: "081234567890",
      address: "Jl. Merdeka No. 1, Bandung",
    },
    {
      id: "C002",
      name: "Budi",
      phone: "081234567891",
      address: "Jl. Asia Afrika No. 5, Bandung",
    },
  ],
  vehicles: [
    {
      id: "V001",
      customerId: "C001",
      brand: "Honda",
      model: "Beat",
      plate: "D 1234 AB",
      year: 2020,
    },
    {
      id: "V002",
      customerId: "C002",
      brand: "Yamaha",
      model: "NMAX",
      plate: "D 5678 CD",
      year: 2021,
    },
  ],
  spareparts: [
    { id: "S001", name: "Oli Mesin", stock: 10, price: 50000, minStock: 3 },
    { id: "S002", name: "Kampas Rem", stock: 2, price: 75000, minStock: 3 },
  ],
  services: [
    {
      id: "SV001",
      date: "2026-11-18",
      customerId: "C001",
      vehicleId: "V001",
      complaint: "Ganti oli",
      items: [{ sparepartId: "S001", qty: 1, price: 50000 }],
      laborCost: 15000,
      total: 65000,
    },
  ],
};

// File belum ada: pakai data awal di atas. File rusak: gagal start agar tidak tertimpa.
if (config.dataFile && existsSync(config.dataFile)) {
  const saved = JSON.parse(readFileSync(config.dataFile, "utf8"));
  for (const key of persisted) db[key] = saved[key];
}

// Tulis atomik: file sementara dulu, lalu rename menimpa file lama.
export function persist() {
  if (!config.dataFile) return;
  const data = Object.fromEntries(persisted.map((key) => [key, db[key]]));
  mkdirSync(dirname(config.dataFile), { recursive: true });
  writeFileSync(config.dataFile + ".tmp", JSON.stringify(data, null, 2));
  renameSync(config.dataFile + ".tmp", config.dataFile);
}

export const nextId = (prefix, list) =>
  prefix +
  String(
    Math.max(0, ...list.map((x) => Number(x.id.slice(prefix.length)))) + 1,
  ).padStart(3, "0");
