import CrudPage from "../components/CrudPage";
import { useApp } from "../context/AppContext";
import { rp } from "../utils/helpers";
export default function Vehicles() {
  const { customers, vehicles, services, cV } = useApp();
  const owner = (id) => customers.find((c) => c.id === id)?.name || "-";
  const rows = vehicles.map((v) => ({ ...v, owner: owner(v.customerId) }));
  return (
    <CrudPage
      label="Kendaraan"
      rows={rows}
      onSave={({ owner, ...v }, e) => cV.save(v, e)}
      onDelete={(r) =>
        services.some((s) => s.vehicleId === r.id)
          ? "Kendaraan memiliki riwayat servis"
          : (cV.remove(r.id), null)
      }
      fields={[
        {
          key: "customerId",
          label: "Pemilik",
          options: customers.map((c) => ({ value: c.id, label: c.name })),
        },
        { key: "brand", label: "Merek" },
        { key: "model", label: "Model" },
        { key: "plate", label: "Nomor Polisi" },
        { key: "year", label: "Tahun", type: "number" },
      ]}
      columns={[
        { key: "id", label: "ID" },
        { key: "owner", label: "Pemilik" },
        { key: "brand", label: "Merek" },
        { key: "model", label: "Model" },
        { key: "plate", label: "No. Polisi" },
        { key: "year", label: "Tahun" },
      ]}
      detail={(r) => (
        <div className="text-sm">
          <p className="mb-2">
            <b>
              {r.brand} {r.model}
            </b>{" "}
            — {r.plate} ({r.owner})
          </p>
          <b>Riwayat servis:</b>
          <ul className="list-disc pl-5">
            {services
              .filter((s) => s.vehicleId === r.id)
              .map((s) => (
                <li key={s.id}>
                  {s.date}: {s.complaint} — {rp(s.total)}
                </li>
              ))}
          </ul>
        </div>
      )}
    />
  );
}
