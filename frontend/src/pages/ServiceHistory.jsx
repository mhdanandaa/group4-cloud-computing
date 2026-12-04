import { useState } from "react";
import { Eye } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Table, Modal, inp } from "../components/ui";
import { rp } from "../utils/helpers";
export default function ServiceHistory() {
  const { services, vehicles, customers, spareparts } = useApp(),
    [vid, setVid] = useState(""),
    [d, setD] = useState(null);
  const vn = (id) => {
    const v = vehicles.find((x) => x.id === id);
    return v ? `${v.brand} ${v.model} (${v.plate})` : "-";
  };
  const pn = (id) => spareparts.find((p) => p.id === id)?.name || id;
  const rows = services.filter((s) => !vid || s.vehicleId === vid);
  return (
    <div>
      <select
        className={inp + " mb-4 !w-64"}
        value={vid}
        onChange={(e) => setVid(e.target.value)}
      >
        <option value="">Semua kendaraan</option>
        {vehicles.map((v) => (
          <option key={v.id} value={v.id}>
            {vn(v.id)}
          </option>
        ))}
      </select>
      <Table
        rows={rows}
        cols={[
          { key: "id", label: "ID" },
          { key: "date", label: "Tanggal" },
          { label: "Kendaraan", render: (r) => vn(r.vehicleId) },
          { key: "complaint", label: "Keluhan" },
          {
            label: "Sparepart",
            render: (r) =>
              r.items.map((i) => `${pn(i.sparepartId)} x${i.qty}`).join(", ") ||
              "-",
          },
          { label: "Total", render: (r) => rp(r.total) },
        ]}
        actions={(r) => (
          <button onClick={() => setD(r)}>
            <Eye size={16} />
          </button>
        )}
      />
      {d && (
        <Modal title={`Detail ${d.id}`} onClose={() => setD(null)}>
          <div className="space-y-1 text-sm">
            <p>Tanggal: {d.date}</p>
            <p>
              Pelanggan: {customers.find((c) => c.id === d.customerId)?.name}
            </p>
            <p>Kendaraan: {vn(d.vehicleId)}</p>
            <p>Keluhan: {d.complaint}</p>
            {d.items.map((i, k) => (
              <p key={k}>
                • {pn(i.sparepartId)}: {i.qty} × {rp(i.price)}
              </p>
            ))}
            <p>Biaya jasa: {rp(d.laborCost)}</p>
            <p className="text-base font-bold">Total: {rp(d.total)}</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
