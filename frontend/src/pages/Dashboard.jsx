import { Users, Car, Package, Wrench } from "lucide-react";
import { StatCard, Badge } from "../components/ui";
import { useApp } from "../context/AppContext";
import { rp, stockStatus } from "../utils/helpers";
export default function Dashboard() {
  const { customers, vehicles, spareparts, services } = useApp();
  const low = spareparts.filter((p) => p.stock <= p.minStock),
    omzet = services.reduce((a, s) => a + s.total, 0);
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total Pelanggan"
          value={customers.length}
        />
        <StatCard icon={Car} label="Total Kendaraan" value={vehicles.length} />
        <StatCard
          icon={Package}
          label="Total Sparepart"
          value={spareparts.length}
        />
        <StatCard
          icon={Wrench}
          label="Total Transaksi"
          value={services.length}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-4 shadow-lg shadow-slate-200/60">
          <h3 className="mb-3 font-semibold">Stok Rendah</h3>
          {low.map((p) => {
            const s = stockStatus(p);
            return (
              <p
                key={p.id}
                className="flex justify-between border-t py-2 text-sm"
              >
                <span>
                  {p.name}: {p.stock} pcs
                </span>
                <Badge c={s.c}>{s.label}</Badge>
              </p>
            );
          })}
          {!low.length && (
            <p className="text-sm text-slate-400">Semua stok aman</p>
          )}
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-lg shadow-slate-200/60">
          <h3 className="mb-3 font-semibold">Transaksi Terbaru</h3>
          {[...services]
            .reverse()
            .slice(0, 5)
            .map((s) => (
              <p
                key={s.id}
                className="flex justify-between border-t py-2 text-sm"
              >
                <span>
                  {s.date} ·{" "}
                  {customers.find((c) => c.id === s.customerId)?.name} ·{" "}
                  {s.complaint}
                </span>
                <b>{rp(s.total)}</b>
              </p>
            ))}
          <p className="mt-3 text-sm text-slate-500">
            Total pendapatan: <b>{rp(omzet)}</b>
          </p>
        </div>
      </div>
    </div>
  );
}
