import { useRef, useState } from "react";
import { Wrench } from "lucide-react";
import { useApp } from "../context/AppContext";
import { inp, btn, Field } from "../components/ui";
export default function Login() {
  const { login, authError } = useApp(),
    [u, setU] = useState(""),
    [p, setP] = useState(""),
    [err, setErr] = useState(authError);
  const busy = useRef(false);
  const go = async (e) => {
    e.preventDefault();
    if (!u || !p) return setErr("Username dan password wajib diisi");
    if (busy.current) return;
    busy.current = true;
    const message = await login(u, p);
    busy.current = false;
    if (message) setErr(message);
  };
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-800 p-4">
      <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-indigo-500/40 blur-3xl" />
      <div className="absolute -bottom-24 -right-16 h-96 w-96 rounded-full bg-sky-400/30 blur-3xl" />
      <form
        onSubmit={go}
        className="relative w-full max-w-sm rounded-[2rem] bg-white/90 p-8 shadow-2xl backdrop-blur"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/40">
          <Wrench size={22} />
        </div>
        <h1 className="text-2xl font-extrabold text-blue-950">
          Sistem Manajemen Bengkel
        </h1>
        <p className="mb-6 text-sm text-slate-500">
          Silakan login (admin / admin123)
        </p>
        <Field label="Username">
          <input
            className={inp}
            value={u}
            onChange={(e) => setU(e.target.value)}
          />
        </Field>
        <Field label="Password">
          <input
            className={inp}
            type="password"
            value={p}
            onChange={(e) => setP(e.target.value)}
          />
        </Field>
        {err && <p className="mb-3 text-sm text-red-600">{err}</p>}
        <button className={btn + " w-full"}>Login</button>
      </form>
    </div>
  );
}
