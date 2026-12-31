import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import { inp, btn, Field } from "../components/ui";
import { rp, calcParts, calcTotal } from "../utils/helpers";
const init = () => ({
  date: new Date().toISOString().slice(0, 10),
  customerId: "",
  vehicleId: "",
  complaint: "",
  laborCost: 0,
  items: [{ sparepartId: "", qty: 1 }],
});
export default function Transactions() {
  const { customers, vehicles, spareparts, addService, notify, setPage } =
      useApp(),
    [f, setF] = useState(init()),
    [err, setErr] = useState("");
  const busy = useRef(false); // cegah transaksi ganda saat menunggu server
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const setItem = (i, k, v) =>
    set(
      "items",
      f.items.map((x, j) => (j === i ? { ...x, [k]: v } : x)),
    );
  const items = f.items
    .filter((i) => i.sparepartId)
    .map((i) => ({
      sparepartId: i.sparepartId,
      qty: Number(i.qty),
      price: spareparts.find((p) => p.id === i.sparepartId).price,
    }));
  const total = calcTotal(items, f.laborCost);
  const save = async (e) => {
    e.preventDefault();
    if (!f.customerId || !f.vehicleId || !f.complaint.trim())
      return setErr("Pelanggan, kendaraan, dan keluhan wajib diisi");
    if (Number(f.laborCost) < 0 || f.laborCost === "")
      return setErr("Biaya jasa tidak valid");
    const used = {};
    for (const i of items) {
      if (!(i.qty > 0)) return setErr("Jumlah sparepart harus lebih dari 0");
      used[i.sparepartId] = (used[i.sparepartId] || 0) + i.qty;
    }
    for (const id in used) {
      const p = spareparts.find((x) => x.id === id);
      if (used[id] > p.stock)
        return setErr(`Jumlah ${p.name} melebihi stok (${p.stock})`);
    }
    if (busy.current) return;
    busy.current = true;
    const message = await addService({
      date: f.date,
      customerId: f.customerId,
      vehicleId: f.vehicleId,
      complaint: f.complaint,
      items: items.map(({ sparepartId, qty }) => ({ sparepartId, qty })),
      laborCost: Number(f.laborCost),
    });
    busy.current = false;
    if (message) return notify(message, "err");
    notify("Transaksi berhasil disimpan, stok diperbarui");
    setPage("history");
  };
  return (
    <form
      onSubmit={save}
      className="max-w-2xl rounded-3xl bg-white p-5 shadow-lg shadow-slate-200/60"
    >
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="Tanggal">
          <input
            type="date"
            className={inp}
            value={f.date}
            onChange={(e) => set("date", e.target.value)}
          />
        </Field>
        <Field label="Pelanggan">
          <select
            className={inp}
            value={f.customerId}
            onChange={(e) =>
              setF({ ...f, customerId: e.target.value, vehicleId: "" })
            }
          >
            <option value="">Pilih...</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Kendaraan">
          <select
            className={inp}
            value={f.vehicleId}
            onChange={(e) => set("vehicleId", e.target.value)}
          >
            <option value="">Pilih...</option>
            {vehicles
              .filter((v) => v.customerId === f.customerId)
              .map((v) => (
                <option key={v.id} value={v.id}>
                  {v.brand} {v.model} ({v.plate})
                </option>
              ))}
          </select>
        </Field>
        <Field label="Keluhan / Jenis Servis">
          <input
            className={inp}
            value={f.complaint}
            onChange={(e) => set("complaint", e.target.value)}
          />
        </Field>
      </div>
      <p className="mb-2 text-sm font-medium">Sparepart</p>
      {f.items.map((it, i) => (
        <div key={i} className="mb-2 flex gap-2">
          <select
            className={inp}
            value={it.sparepartId}
            onChange={(e) => setItem(i, "sparepartId", e.target.value)}
          >
            <option value="">Pilih sparepart...</option>
            {spareparts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (stok {p.stock}) — {rp(p.price)}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            className={inp + " !w-20"}
            value={it.qty}
            onChange={(e) => setItem(i, "qty", e.target.value)}
          />
          <button
            type="button"
            className="text-red-600"
            onClick={() =>
              set(
                "items",
                f.items.filter((_, j) => j !== i),
              )
            }
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="mb-4 flex items-center gap-1 text-sm text-blue-900"
        onClick={() => set("items", [...f.items, { sparepartId: "", qty: 1 }])}
      >
        <Plus size={14} />
        Tambah sparepart
      </button>
      <Field label="Biaya Jasa (Rp)">
        <input
          type="number"
          min="0"
          className={inp}
          value={f.laborCost}
          onChange={(e) => set("laborCost", e.target.value)}
        />
      </Field>
      <div className="mb-4 rounded-2xl bg-slate-50 p-3 text-sm">
        <p>Total sparepart: {rp(calcParts(items))}</p>
        <p>Biaya jasa: {rp(f.laborCost)}</p>
        <p className="text-lg font-bold">Total: {rp(total)}</p>
      </div>
      {err && <p className="mb-3 text-sm text-red-600">{err}</p>}
      <button className={btn}>Simpan Transaksi</button>
    </form>
  );
}
