import {X} from 'lucide-react'
export const inp='w-full rounded-2xl bg-slate-50 px-4 py-2.5 text-sm ring-1 ring-slate-200 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500'
export const btn='rounded-full bg-gradient-to-r from-blue-700 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:-translate-y-0.5 hover:shadow-xl'
export const card='rounded-3xl bg-white p-5 shadow-lg shadow-slate-200/60'
export const Modal=({title,onClose,children})=>(
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-blue-950/40 p-4 backdrop-blur-sm" onClick={onClose}>
    <div className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-[2rem] bg-white p-6 shadow-2xl" onClick={e=>e.stopPropagation()}>
      <div className="mb-5 flex items-center justify-between"><h3 className="text-lg font-bold text-slate-800">{title}</h3>
        <button className="rounded-full bg-slate-100 p-2 hover:bg-slate-200" onClick={onClose}><X size={16}/></button></div>{children}</div></div>)
export const Field=({label,children})=><label className="mb-3 block text-sm font-medium text-slate-600">{label}<div className="mt-1.5">{children}</div></label>
export const StatCard=({icon:I,label,value})=>(
  <div className="relative overflow-hidden rounded-3xl bg-white p-5 shadow-lg shadow-slate-200/60">
    <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100"/>
    <div className="relative mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/30"><I size={20}/></div>
    <p className="relative text-sm text-slate-500">{label}</p><p className="relative text-3xl font-extrabold text-slate-800">{value}</p></div>)
export const Badge=({c,children})=><span className={`rounded-full px-3 py-1 text-xs font-semibold ${c}`}>{children}</span>
export const Table=({cols,rows,actions})=>(
  <div className="overflow-x-auto rounded-3xl bg-white p-2 shadow-lg shadow-slate-200/60"><table className="w-full text-left text-sm">
    <thead className="text-xs font-semibold text-slate-400"><tr>{cols.map(c=><th key={c.label} className="px-4 py-3">{c.label}</th>)}{actions&&<th className="px-4 py-3">Aksi</th>}</tr></thead>
    <tbody>{rows.map(r=><tr key={r.id} className="transition hover:bg-indigo-50/60 [&>td:first-child]:rounded-l-2xl [&>td:last-child]:rounded-r-2xl">{cols.map(c=><td key={c.label} className="px-4 py-3">{c.render?c.render(r):r[c.key]}</td>)}
      {actions&&<td className="px-4 py-3"><div className="flex gap-2">{actions(r)}</div></td>}</tr>)}
      {!rows.length&&<tr><td colSpan={9} className="p-8 text-center text-slate-400">Tidak ada data</td></tr>}</tbody></table></div>)