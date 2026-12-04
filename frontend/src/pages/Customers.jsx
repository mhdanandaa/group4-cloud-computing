import CrudPage from '../components/CrudPage'
import {useApp} from '../context/AppContext'
export default function Customers(){
  const {customers,vehicles,cC}=useApp()
  return <CrudPage label="Pelanggan" rows={customers} onSave={cC.save}
    onDelete={r=>vehicles.some(v=>v.customerId===r.id)?'Pelanggan masih memiliki kendaraan':(cC.remove(r.id),null)}
    fields={[{key:'name',label:'Nama'},{key:'phone',label:'Telepon'},{key:'address',label:'Alamat'}]}
    columns={[{key:'id',label:'ID'},{key:'name',label:'Nama'},{key:'phone',label:'Telepon'},{key:'address',label:'Alamat'}]}
    detail={r=><div className="text-sm"><p><b>{r.id}</b> — {r.name}</p><p>{r.phone}</p><p className="mb-3">{r.address}</p><b>Kendaraan:</b>
      <ul className="list-disc pl-5">{vehicles.filter(v=>v.customerId===r.id).map(v=><li key={v.id}>{v.brand} {v.model} ({v.plate})</li>)}</ul></div>}/>}