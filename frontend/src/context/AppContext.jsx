import {createContext,useContext,useRef,useState} from 'react'
import {api} from '../api/client'
const Ctx=createContext()
export const useApp=()=>useContext(Ctx)
export function AppProvider({children}){
  const [user,setUser]=useState(null)
  const [authError,setAuthError]=useState('')
  const [page,setPage]=useState('dashboard')
  const [customers,setCustomers]=useState([])
  const [vehicles,setVehicles]=useState([])
  const [spareparts,setSpareparts]=useState([])
  const [services,setServices]=useState([])
  const [toast,setToast]=useState(null)
  const token=useRef(null)
  const notify=(msg,type='ok')=>{setToast({msg,type});setTimeout(()=>setToast(null),2500)}
  const clearSession=(message='')=>{
    token.current=null
    setUser(null);setAuthError(message)
    setCustomers([]);setVehicles([]);setSpareparts([]);setServices([])
  }
  // Semua request setelah login lewat sini; 401 berarti sesi di server sudah tidak berlaku.
  const request=async(path,options)=>{
    const t=token.current
    try{return await api(path,{...options,token:t})}
    catch(e){if(e.status===401&&t===token.current)clearSession(e.message);throw e}
  }
  // Mengembalikan pesan error, atau null jika berhasil.
  const attempt=async fn=>{try{await fn();return null}catch(e){return e.message}}
  const login=(username,password)=>attempt(async()=>{
    setAuthError('')
    const res=await api('/login',{method:'POST',body:{username,password}})
    const [c,v,s,sv]=await Promise.all(['/customers','/vehicles','/spareparts','/services'].map(p=>api(p,{token:res.token})))
    token.current=res.token
    setCustomers(c);setVehicles(v);setSpareparts(s);setServices(sv)
    setPage('dashboard');setUser(res.user)
  })
  const logout=()=>{
    // Sesi lokal tetap diakhiri walaupun server tidak bisa dihubungi.
    api('/logout',{method:'POST',token:token.current}).catch(()=>{})
    clearSession()
  }
  const save=(path,set,it,edit)=>attempt(async()=>{
    const saved=await request(edit?`${path}/${it.id}`:path,{method:edit?'PUT':'POST',body:it})
    set(list=>edit?list.map(x=>x.id===saved.id?saved:x):[...list,saved])
  })
  const remove=(path,set,id)=>attempt(async()=>{
    await request(`${path}/${id}`,{method:'DELETE'})
    set(list=>list.filter(x=>x.id!==id))
  })
  // Total dan pengurangan stok dihitung server, jadi stok diambil ulang setelah transaksi.
  const addService=async s=>{
    const error=await attempt(async()=>{
      const saved=await request('/services',{method:'POST',body:s})
      setServices(list=>[...list,saved])
    })
    if(!error)await attempt(async()=>setSpareparts(await request('/spareparts')))
    return error
  }
  return <Ctx.Provider value={{user,authError,login,logout,page,setPage,toast,notify,customers,vehicles,spareparts,services,addService,
    cC:{save:(it,edit)=>save('/customers',setCustomers,it,edit),remove:id=>remove('/customers',setCustomers,id)},
    cV:{save:(it,edit)=>save('/vehicles',setVehicles,it,edit),remove:id=>remove('/vehicles',setVehicles,id)},
    cS:{save:(it,edit)=>save('/spareparts',setSpareparts,it,edit),remove:id=>remove('/spareparts',setSpareparts,id)}}}>{children}</Ctx.Provider>
}
