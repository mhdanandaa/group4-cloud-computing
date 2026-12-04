import CrudPage from "../components/CrudPage";
import { Badge } from "../components/ui";
import { useApp } from "../context/AppContext";
import { rp, stockStatus } from "../utils/helpers";
export default function Spareparts() {
  const { spareparts, services, cS } = useApp();
  return (
    <CrudPage
      label="Sparepart"
      rows={spareparts}
      onSave={cS.save}
      onDelete={(r) =>
        services.some((s) => s.items.some((i) => i.sparepartId === r.id))
          ? "Sparepart sudah dipakai di transaksi"
          : (cS.remove(r.id), null)
      }
      fields={[
        { key: "name", label: "Nama" },
        { key: "stock", label: "Stok", type: "number" },
        { key: "price", label: "Harga Satuan", type: "number" },
        { key: "minStock", label: "Batas Minimum Stok", type: "number" },
      ]}
      columns={[
        { key: "id", label: "ID" },
        { key: "name", label: "Nama" },
        { key: "stock", label: "Stok" },
        { key: "price", label: "Harga", render: (r) => rp(r.price) },
        { key: "minStock", label: "Min" },
        {
          label: "Status",
          render: (r) => {
            const s = stockStatus(r);
            return <Badge c={s.c}>{s.label}</Badge>;
          },
        },
      ]}
    />
  );
}
