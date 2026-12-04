export const rp=n=>'Rp'+Number(n||0).toLocaleString('id-ID')
export const calcParts=items=>items.reduce((s,i)=>s+Number(i.price)*Number(i.qty),0)
export const calcTotal=(items,labor)=>Number(labor||0)+calcParts(items)
export const nextId=(p,list)=>p+String(Math.max(0,...list.map(x=>+x.id.slice(p.length)))+1).padStart(3,'0')
export const stockStatus=p=>p.stock<=0?{label:'Habis',c:'bg-red-100 text-red-700'}
:p.stock<=p.minStock?{label:'Menipis',c:'bg-yellow-100 text-yellow-700'}:{label:'Normal',c:'bg-green-100 text-green-700'}