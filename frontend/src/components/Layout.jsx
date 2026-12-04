import {useState} from 'react'
import {LayoutDashboard,Users,Car,Package,Wrench,History,Network,LogOut,Menu} from 'lucide-react'
import {useApp} from '../context/AppContext'
export const NAV=[['dashboard','Dashboard',LayoutDashboard],['customers','Pelanggan',Users],['vehicles','Kendaraan',Car],['spareparts','Sparepart',Package],['transactions','Transaksi Servis',Wrench],['history','Riwayat Servis',History],['architecture','Arsitektur Sistem',Network]]
export default function Layout({children}){
  const {page,setPage,user,logout,toast}=useApp(),[open,setOpen]=useState(false)
  const title=NAV.find(n=>n[0]===page)[1]
  return <div className="flex min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 text-slate-800">
    <aside className={`fixed inset-y-3 left-3 z-30 w-60 rounded-[2rem] bg-gradient-to-b from-blue-950 via-blue-900 to-indigo-900 p-5 text-blue-100 shadow-2xl transition-transform md:sticky md:top-3 md:m-3 md:h-[calc(100vh-1.5rem)] md:shrink-0 md:translate-x-0 ${open?'':'-translate-x-[110%]'}`}>
      <h1 className="mb-8 flex items-center gap-3 text-lg font-extrabold text-white"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15"><Wrench size={20}/></span>Bengkel</h1>
      {NAV.map(([k,l,I])=><button key={k} onClick={()=>{setPage(k);setOpen(false)}} className={`mb-1.5 flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition ${page===k?'bg-white text-blue-900 shadow-lg':'hover:bg-white/10'}`}><I size={18}/>{l}</button>)}</aside>
    <div className="min-w-0 flex-1 p-3 md:pl-0">
      <header className="mb-4 flex items-center justify-between rounded-full bg-white/70 px-5 py-3 shadow-lg shadow-slate-200/60 backdrop-blur">
        <div className="flex items-center gap-3"><button className="md:hidden" onClick={()=>setOpen(!open)}><Menu/></button>
          <div><h2 className="font-bold leading-tight">{title}</h2><p className="text-xs text-slate-400">Home / {title}</p></div></div>
        <div className="flex items-center gap-3 text-sm"><span className="hidden items-center gap-2 sm:flex"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white">{user.name[0]}</span>{user.name}</span>
          <button onClick={logout} className="flex items-center gap-1 rounded-full bg-slate-100 px-4 py-2 font-medium hover:bg-red-50 hover:text-red-600"><LogOut size={14}/>Logout</button></div></header>
      <main className="p-1 md:p-3">{children}</main></div>
    {toast&&<div className={`fixed bottom-5 right-5 z-50 rounded-full px-5 py-3 text-sm font-medium text-white shadow-2xl ${toast.type==='err'?'bg-red-500':'bg-emerald-500'}`}>{toast.msg}</div>}</div>}