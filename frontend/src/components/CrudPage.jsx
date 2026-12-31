import { useRef, useState } from "react";
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react";
import { Modal, Field, Table, inp, btn } from "./ui";
import { useApp } from "../context/AppContext";
export default function CrudPage({
  label,
  rows,
  fields,
  columns,
  onSave,
  onDelete,
  detail,
}) {
  const { notify } = useApp();
  const [q, setQ] = useState(""),
    [form, setForm] = useState(null),
    [edit, setEdit] = useState(false),
    [view, setView] = useState(null),
    [err, setErr] = useState("");
  const busy = useRef(false); // cegah kirim ganda saat menunggu server
  const shown = rows.filter((r) =>
    JSON.stringify(r).toLowerCase().includes(q.toLowerCase()),
  );
  const open = (r, e) => {
    setForm(r || Object.fromEntries(fields.map((f) => [f.key, ""])));
    setEdit(e);
    setErr("");
  };
  const submit = async (e) => {
    e.preventDefault();
    for (const f of fields) {
      const v = form[f.key];
      if (v === "" || v == null) return setErr(`${f.label} wajib diisi`);
      if (f.type === "number" && Number(v) < 0)
        return setErr(`${f.label} tidak boleh negatif`);
    }
    const it = { ...form };
    fields.forEach((f) => {
      if (f.type === "number") it[f.key] = Number(it[f.key]);
    });
    if (busy.current) return;
    busy.current = true;
    const message = await onSave(it, edit);
    busy.current = false;
    if (message) return notify(message, "err");
    notify(`${label} berhasil ${edit ? "diperbarui" : "ditambahkan"}`);
    setForm(null);
  };
  const del = async (r) => {
    if (!window.confirm(`Hapus ${label} ${r.id}?`)) return;
    const m = await onDelete(r);
    m ? notify(m, "err") : notify(`${label} berhasil dihapus`);
  };
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input
            className={inp + " pl-9"}
            placeholder="Cari..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <button
          className={btn + " flex items-center gap-1"}
          onClick={() => open(null, false)}
        >
          <Plus size={16} />
          Tambah
        </button>
      </div>
      <Table
        cols={columns}
        rows={shown}
        actions={(r) => (
          <>
            {detail && (
              <button title="Detail" onClick={() => setView(r)}>
                <Eye size={16} />
              </button>
            )}
            <button
              title="Edit"
              className="text-blue-700"
              onClick={() => open(r, true)}
            >
              <Pencil size={16} />
            </button>
            <button
              title="Hapus"
              className="text-red-600"
              onClick={() => del(r)}
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      />
      {form && (
        <Modal
          title={`${edit ? "Edit" : "Tambah"} ${label}`}
          onClose={() => setForm(null)}
        >
          <form onSubmit={submit}>
            {fields.map((f) => (
              <Field key={f.key} label={f.label}>
                {f.options ? (
                  <select
                    className={inp}
                    value={form[f.key]}
                    onChange={(e) =>
                      setForm({ ...form, [f.key]: e.target.value })
                    }
                  >
                    <option value="">Pilih...</option>
                    {f.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className={inp}
                    type={f.type || "text"}
                    value={form[f.key]}
                    onChange={(e) =>
                      setForm({ ...form, [f.key]: e.target.value })
                    }
                  />
                )}
              </Field>
            ))}
            {err && <p className="mb-3 text-sm text-red-600">{err}</p>}
            <button className={btn + " w-full"}>Simpan</button>
          </form>
        </Modal>
      )}
      {view && (
        <Modal title={`Detail ${label}`} onClose={() => setView(null)}>
          {detail(view)}
        </Modal>
      )}
    </div>
  );
}
