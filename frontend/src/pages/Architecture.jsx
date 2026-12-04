import { useState } from "react";
import {
  Laptop,
  Smartphone,
  Globe,
  Scale,
  Server,
  Zap,
  Database,
  ArrowRight,
} from "lucide-react";
import { btn, card } from "../components/ui";
const Node = ({ icon: I, title, sub, on }) => (
  <div
    className={`rounded-3xl p-4 text-center transition duration-300 ${on ? "scale-105 bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xl shadow-indigo-500/40" : "bg-white shadow-lg shadow-slate-200/60"}`}
  >
    <div
      className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-2xl ${on ? "bg-white/20" : "bg-blue-100 text-blue-700"}`}
    >
      <I size={20} />
    </div>
    <p className="text-sm font-semibold">{title}</p>
    <p className={`text-xs ${on ? "text-blue-100" : "text-slate-500"}`}>
      {sub}
    </p>
  </div>
);
const Arrow = () => (
  <ArrowRight className="mx-auto shrink-0 rotate-90 text-slate-400 lg:rotate-0" />
);
export default function Architecture() {
  const [n, setN] = useState(0),
    vm = n % 2;
  return (
    <div className="space-y-5">
      <div
        className={card + " flex flex-wrap items-center justify-between gap-3"}
      >
        <p className="text-sm text-slate-600">
          {n ? (
            <>
              Request #{n} → <b>BE VM {vm + 1}</b> (Round-Robin)
            </>
          ) : (
            "Klik tombol untuk mensimulasikan request."
          )}
        </p>
        <button className={btn} onClick={() => setN(n + 1)}>
          Kirim Request
        </button>
      </div>
      <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
        <div className="space-y-3">
          <Node icon={Laptop} title="Laptop" sub="Client" on={!!n} />
          <Node icon={Smartphone} title="Handphone" sub="Client" on={!!n} />
        </div>
        <Arrow />
        <Node
          icon={Globe}
          title="Front-end App"
          sub="1 VM · 1 vCPU · 1GB · 2GB"
          on={!!n}
        />
        <Arrow />
        <Node icon={Scale} title="Load Balancer" sub="Round-Robin" on={!!n} />
        <Arrow />
        <div className="space-y-3">
          <Node
            icon={Server}
            title="BE (VM 1)"
            sub="4 vCPU · 4GB · 5GB"
            on={!!n && vm === 0}
          />
          <Node
            icon={Server}
            title="BE (VM 2)"
            sub="4 vCPU · 4GB · 5GB"
            on={!!n && vm === 1}
          />
        </div>
        <Arrow />
        <Node icon={Zap} title="Cache" sub="Data sering dibaca" on={!!n} />
        <Arrow />
        <Node
          icon={Database}
          title="Database"
          sub="Pelanggan, Kendaraan, Sparepart, Transaksi"
          on={!!n}
        />
      </div>
      <p className="text-xs text-slate-500">
        Catatan: sesuai aturan tugas, Cache dan Database direpresentasikan oleh
        JSON hardcoded + React state di project ini.
      </p>
    </div>
  );
}
