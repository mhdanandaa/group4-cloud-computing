import {createContext,useContext,useState} from 'react'
import {users} from '../data/users'
import {customers as c0} from '../data/customers'
import {vehicles as v0} from '../data/vehicles'
import {spareparts as s0} from '../data/spareparts'
import {services as sv0} from '../data/services'
import {nextId} from '../utils/helpers'
const Ctx=createContext()
export const useApp=()=>useContext(Ctx)
export function AppProvider({children}){
  const [user,setUser]=useState(null)
  const [page,setPage]=useState('dashboard')
  const [customers,setCustomers]=useState(c0)
  const [vehicles,setVehicles]=useState(v0)
  const [spareparts,setSpareparts]=useState(s0)
  const [services,setServices]=useState(sv0)
  const [toast,setToast]=useState(null)
  const notify=(msg,type='ok')=>{setToast({msg,type});setTimeout(()=>setToast(null),2500)}
  const login=(u,p)=>{const f=users.find(x=>x.username===u&&x.password===p);if(f){setUser(f);setPage('dashboard')}return !!f}
  const logout=()=>setUser(null)
  const crud=(list,set,prefix)=>({
    save:(it,edit)=>{set(edit?list.map(x=>x.id===it.id?it:x):[...list,{...it,id:nextId(prefix,list)}]);return null},
    remove:id=>set(list.filter(x=>x.id!==id))})
  const addService=s=>{
    setServices([...services,{...s,id:nextId('SV',services)}])
    setSpareparts(ps=>ps.map(p=>{const it=s.items.filter(i=>i.sparepartId===p.id).reduce((a,i)=>a+i.qty,0);return it?{...p,stock:p.stock-it}:p}))
  }
  return <Ctx.Provider value={{user,login,logout,page,setPage,toast,notify,customers,vehicles,spareparts,services,addService,
    cC:crud(customers,setCustomers,'C'),cV:crud(vehicles,setVehicles,'V'),cS:crud(spareparts,setSpareparts,'S')}}>{children}</Ctx.Provider>
}