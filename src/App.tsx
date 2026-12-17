import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const icons: Record<string, ReactNode> = {
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></>,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="currentColor" stroke="none"/><path d="M9 11h6m-6 4h6"/></>,
  clinic: <><path d="M3 21h18M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16m-8 0v-5h4v5M9 9h6m-3-3v6"/></>,
  warehouse: <><path d="m3 9 9-6 9 6v12H3zM7 21V11h10v10M7 15h10m-10 3h10"/></>,
  pill: <><path d="M8.5 20.5a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7z" transform="translate(2 0)"/><path d="m8.5 8.5 7 7"/></>,
  box: <><path d="m12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5m-9 5v8M7.5 5.5l9 5"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m2-15a3 3 0 0 1 0 6m1 3a4 4 0 0 1 3 4v2"/></>,
  upload: <><path d="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/></>,
  logout: <><path d="M10 17l-5-5 5-5m-5 5h12M10 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-8"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  back: <path d="m15 18-6-6 6-6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  forward: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  external: <path d="M7 17 17 7M7 7h10v10"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  eye: <><path d="M2 12s3.7-6 10-6 10 6 10 6-3.7 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/></>,
  edit: <><path d="m13 6 5 5M4 20l4-.7L20 7a2 2 0 0 0-3-3L5 16z"/></>,
  trash: <path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7"/>,
  restore: <><path d="M3 4v6h6M3 10a9 9 0 1 1 1 8m8-10v5l3 2"/></>,
  alert: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5m0 4h.01"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  switch: <path d="M4 8h15m-4-4 4 4-4 4m5 4H5m4-4-4 4 4 4"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  file: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8m-8 4h6"/></>,
}

function Icon({ name, size = 20, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}

type Kind = 'solicitudes' | 'clinicas' | 'bodegas' | 'medicamentos' | 'inventario' | 'usuarios'
type Role = 'Admin' | 'Manager'
type Row = { id: string; deleted?: boolean } & Record<string, string | boolean | undefined>
type Data = Record<Kind, Row[]>
type Field = { key: string; label: string; type?: string; options?: { value: string; label: string }[]; optional?: boolean }
const config: Record<Kind, { title: string; single: string; icon: string; intro: string; columns: [string, string][]; fields: Field[] }> = {
  solicitudes: { title: 'Solicitudes de suministro', single: 'solicitud', icon: 'clipboard', intro: 'Consulta y haz seguimiento a los pedidos de medicamentos entre clínicas y bodegas.', columns: [['id','#ID'],['medication','Medicamento'],['quantity','Cantidad'],['clinic','Clínica'],['warehouse','Bodega'],['requester','Solicitado por'],['date','Fecha'],['status','Estado']], fields: [{key:'clinic',label:'Clínica'},{key:'medication',label:'Medicamento'},{key:'warehouse',label:'Bodega'},{key:'quantity',label:'Cantidad',type:'number'}] },
  clinicas: { title: 'Clínicas', single: 'clínica', icon: 'clinic', intro: 'Consulta los datos de las clínicas y su historial de solicitudes.', columns: [['name','Nombre'],['nit','NIT'],['address','Dirección'],['phone','Teléfono'],['contact','Responsable']], fields: [{key:'name',label:'Nombre'},{key:'nit',label:'NIT'},{key:'address',label:'Dirección'},{key:'phone',label:'Teléfono',type:'tel'},{key:'contact',label:'Nombre del responsable'}] },
  bodegas: { title: 'Bodegas', single: 'bodega', icon: 'warehouse', intro: 'Consulta las bodegas, sus datos de contacto y su inventario.', columns: [['name','Nombre'],['address','Ubicación'],['phone','Teléfono']], fields: [{key:'name',label:'Nombre'},{key:'address',label:'Ubicación'},{key:'phone',label:'Teléfono',type:'tel'}] },
  medicamentos: { title: 'Medicamentos', single: 'medicamento', icon: 'pill', intro: 'Explora el catálogo de medicamentos y sus unidades de suministro.', columns: [['name','Nombre'],['description','Descripción'],['unit','Unidad']], fields: [{key:'name',label:'Nombre'},{key:'description',label:'Descripción',type:'textarea'},{key:'unit',label:'Unidad'}] },
  inventario: { title: 'Inventario', single: 'existencia', icon: 'box', intro: 'Consulta las existencias de cada medicamento por bodega. Las cantidades de 20 unidades o menos se marcan como bajas.', columns: [['warehouse','Bodega'],['medication','Medicamento'],['quantity','Cantidad disponible']], fields: [{key:'warehouse',label:'Bodega'},{key:'medication',label:'Medicamento'},{key:'quantity',label:'Cantidad disponible',type:'number'}] },
  usuarios: { title: 'Usuarios', single: 'usuario', icon: 'users', intro: 'Administra los usuarios y consulta sus roles de acceso al panel.', columns: [['name','Nombre'],['email','Correo'],['role','Rol'],['state','Estado']], fields: [{key:'name',label:'Nombre'},{key:'email',label:'Correo',type:'email'},{key:'password',label:'Contraseña',type:'password'},{key:'role',label:'Rol',options:[{value:'Admin',label:'Admin'},{value:'Manager',label:'Manager'}]}] },
}
const statuses = ['Pendiente','Aprobada','Rechazada','Entregada','Cancelada']
const tones: Record<string, string> = {
  Pendiente: 'bg-[#fff3d9] text-[#80530b]', Aprobada: 'bg-[#e7f0ff] text-[#244f97]', Rechazada: 'bg-[#fce9e8] text-[#9b312b]',
  Entregada: 'bg-[#e1f5ea] text-[#196647]', Cancelada: 'bg-[#edf0f2] text-[#50606b]', Eliminado: 'bg-[#edf0f2] text-[#50606b]',
  Activo: 'bg-[#e1f5ea] text-[#196647]', Admin: 'bg-brand-light text-brand-dark', Manager: 'bg-[#eeeafd] text-[#57448a]',
  'Stock bajo': 'bg-[#fff3d9] text-[#80530b]',
}
const dateAgo = (days: number) => { const d = new Date(); d.setDate(d.getDate() - days); return d.toISOString() }
const dateLabel = (value: string) => new Intl.DateTimeFormat('es-CO',{day:'numeric',month:'short',year:'numeric'}).format(new Date(value))
const wholeNumber = new Intl.NumberFormat('es-CO')
const clinicNames = ['Clínica Las Américas','Clínica Country','Clínica El Rosario','Clínica de Occidente','Clínica Medellín','Clínica del Prado','Clínica Imbanaco','Clínica Reina Sofía','Clínica Santa Fe','Clínica León XIII','Clínica Palermo','Clínica La Cardio','Clínica San Rafael']
const warehouseNames = ['Bodega Medellín','Bodega Bogotá','Bodega Rionegro','Bodega Cali','Bodega Itagüí']
const medicationNames = ['Acetaminofén 500 mg','Amoxicilina 500 mg','Ibuprofeno 400 mg','Loratadina 10 mg','Omeprazol 20 mg','Losartán 50 mg','Metformina 850 mg','Cetirizina 10 mg','Naproxeno 250 mg','Azitromicina 500 mg','Enalapril 10 mg','Salbutamol 100 mcg','Solución salina 0,9%','Vitamina C 500 mg','Diclofenaco 50 mg','Clorhexidina 2%','Furosemida 40 mg','Ácido fólico 1 mg','Dexametasona 4 mg','Cefalexina 500 mg','Hidrocortisona 1%','Amlodipino 5 mg','Suero oral 500 ml','Sales de rehidratación','Ketoprofeno 100 mg']
const contacts = ['Laura Gómez','Andrés Ramírez','Mariana López','Carlos Rojas','Valentina Pérez']
const warehouseAddresses = ['Calle 30 # 65-120, Medellín','Calle 22 # 96-35, Bogotá','Vereda El Tablazo, Rionegro','Cra. 8 # 46-55, Cali','Cra. 50 # 76-40, Itagüí']

function initialData(): Data {
  return {
    clinicas: clinicNames.map((name,i)=>({id:`c${i}`,name,nit:`900.${123+i}.${450+i}-${i%9}`,address:['Cra. 70 # 1-135, Medellín','Cra. 16 # 82-57, Bogotá','Cra. 20 # 2 Sur-185, Medellín','Av. de las Américas # 71C-29, Bogotá'][i%4],phone:`+57 (60${i%2?1:4}) 340 ${5700+i}`,contact:contacts[i%5],deleted:i===12})),
    bodegas: warehouseNames.map((name,i)=>({id:`b${i}`,name,address:warehouseAddresses[i],phone:`+57 (60${i===1?1:4}) 450 ${1200+i}`,deleted:i===4})),
    medicamentos: medicationNames.map((name,i)=>({id:`m${i}`,name,description:[ 'Analgésico y antipirético de uso oral.','Antibiótico de administración oral.','Antiinflamatorio de administración oral.','Antihistamínico de administración oral.' ][i] ?? 'Presentación comercial para suministro institucional.',unit:[1,4,9,19].includes(i)?'Cápsulas':[12,15,22].includes(i)?'ml':[11,20,23].includes(i)?'Cajas':'Tabletas',deleted:i===24})),
    inventario: Array.from({length:19},(_,i)=>({id:`i${i}`,warehouse:`b${i%4}`,medication:`m${i%14}`,quantity:String([840,320,18,130,540,12,250,610,92,10,120,185,320,35,470,51,90,92,140][i]),deleted:i===18})),
    usuarios: [{id:'u0',name:'Sofía Martínez',email:'sofia.martinez@riwimed.co',role:'Admin'},{id:'u1',name:'Andrés Ramírez',email:'andres.ramirez@riwimed.co',role:'Manager'},{id:'u2',name:'Laura Gómez',email:'laura.gomez@riwimed.co',role:'Manager'},{id:'u3',name:'Valentina Pérez',email:'valentina.perez@riwimed.co',role:'Admin'},{id:'u4',name:'Daniel Torres',email:'daniel.torres@riwimed.co',role:'Manager',deleted:true}],
    solicitudes: ['Pendiente','Aprobada','Entregada','Rechazada','Cancelada','Pendiente','Pendiente','Entregada','Pendiente','Aprobada','Pendiente','Entregada','Cancelada'].map((status,i)=>({id:`SOL-${1048-i}`,medication:`m${i}`,clinic:`c${i%12}`,warehouse:`b${i%4}`,quantity:String([120,80,60,40,100,32,40,60,14,72,23,15,90][i]),requester:contacts[i%5],date:dateAgo(i),status,deleted:i===12})),
  }
}

const buttonBase = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:text-muted disabled:bg-slate-100'
const styles = { primary:'bg-brand text-white hover:bg-brand-dark shadow-sm', secondary:'border border-line bg-white text-ink hover:bg-canvas', ghost:'text-brand-dark hover:bg-brand-light', danger:'bg-[#a52c2c] text-white hover:bg-[#852222]' }
function Button({ children, onClick, variant = 'secondary', type = 'button', disabled = false }: { children: ReactNode; onClick?: () => void; variant?: keyof typeof styles; type?: 'button' | 'submit'; disabled?: boolean }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`${buttonBase} ${styles[variant]}`}>{children}</button>
}
function IconButton({ icon, label, onClick, disabled = false }: { icon: string; label: string; onClick: () => void; disabled?: boolean }) {
  return <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className="inline-grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-brand-light hover:text-brand-dark disabled:opacity-55"><Icon name={icon} size={17}/></button>
}
function Badge({ label, dot = true }: { label: string; dot?: boolean }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[label] ?? tones.Cancelada}`}>{dot && <span className="size-1.5 rounded-full bg-current"/>}{label}</span>
}
function Logo() {
  return <div className="flex items-center gap-2.5 whitespace-nowrap">
    <div className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-brand text-white shadow-sm"><Icon name="cross" size={23}/></div>
    <div><div className="font-display text-[17px] leading-tight font-extrabold tracking-[-.035em]">RiwiMediCare <span className="text-brand">Plus</span></div><div className="mt-0.5 font-medium text-muted">Gestión de suministro</div></div>
  </div>
}

function HeroArt() {
  return <svg aria-hidden="true" viewBox="0 0 490 198" className="absolute inset-y-0 right-0 hidden h-full w-[49%] text-[#409e90] md:block" fill="none" preserveAspectRatio="xMaxYMid meet">
    <defs>
      <pattern id="medical-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0v22" stroke="#96cfc5" strokeOpacity=".45"/></pattern>
      <linearGradient id="medical-fade"><stop stopColor="white" stopOpacity="0"/><stop offset=".36" stopColor="white"/><stop offset="1" stopColor="white"/></linearGradient>
      <mask id="medical-mask"><rect width="490" height="198" fill="url(#medical-fade)"/></mask>
      <linearGradient id="case-front" x1="260" y1="59" x2="383" y2="166" gradientUnits="userSpaceOnUse"><stop stopColor="#effaf7"/><stop offset="1" stopColor="#c9eae3"/></linearGradient>
    </defs>
    <rect width="490" height="198" fill="url(#medical-grid)" mask="url(#medical-mask)"/>
    <ellipse cx="321" cy="164" rx="117" ry="14" fill="#6db9ac" opacity=".17"/>
    <circle cx="322" cy="98" r="79" fill="#ccebe4" fillOpacity=".74" stroke="#a8d9cf" strokeDasharray="4 5"/>
    <circle cx="322" cy="98" r="92" stroke="#a8d9cf" strokeOpacity=".6"/>
    <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M299 60V48q0-8 8-8h29q8 0 8 8v12h-10V50h-25v10Z" fill="#ecf9f6"/>
      <path d="m356 60 16 8q8 4 8 13v62q0 8-9 11l-13 5Z" fill="#a3d7cc"/>
      <rect x="252" y="59" width="113" height="101" rx="12" fill="url(#case-front)"/>
      <path d="M253 87h111" strokeOpacity=".65"/>
      <rect x="270" y="83" width="15" height="9" rx="2" fill="#a8dacf"/><rect x="332" y="83" width="15" height="9" rx="2" fill="#a8dacf"/>
      <circle cx="309" cy="120" r="23" fill="#f2fbf8" stroke="#8cc7ba"/>
      <path d="M305 106h8v10h10v8h-10v10h-8v-10h-10v-8h10Z" fill="#65b8a9" stroke="none"/>
      <g transform="rotate(-37 385 146)"><rect x="363" y="135" width="57" height="22" rx="11" fill="#edf9f7"/><path d="M392 135h17a11 11 0 0 1 0 22h-17Z" fill="#85c9bb"/><path d="M371 143q3-4 9-4" stroke="#b0dcd3"/></g>
      <path d="M218 56v17m-8-8h16m193-17v23m-11-11h22m13 66v12m-6-6h12m-253-11v10m-5-5h10" stroke="#57a99b" strokeOpacity=".85"/>
      <circle cx="235" cy="112" r="3" fill="#77bfb2" stroke="none"/><circle cx="448" cy="93" r="3" fill="#77bfb2" stroke="none"/>
    </g>
  </svg>
}

function Overlay({ title, subtitle, drawer = false, onClose, children }: { title: string; subtitle?: string; drawer?: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog?.showModal()
    return () => { dialog?.close(); if (previous instanceof HTMLElement) previous.focus() }
  }, [])
  return <dialog ref={ref} aria-label={title} onCancel={e=>{e.preventDefault(); onClose()}} onClick={e=>{if(e.target===e.currentTarget) onClose()}} className={`fixed border border-line bg-white text-ink shadow-2xl backdrop:bg-[#122e39]/40 ${drawer ? 'inset-y-0 top-0 right-0 left-auto m-0 h-full max-h-full w-full max-w-[535px] rounded-none' : 'm-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg rounded-2xl'}`}>
    <div className="min-h-full">
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-white px-6 py-4"><div className="py-1"><h2 className="font-display text-xl font-extrabold">{title}</h2>{subtitle && <p className="mt-1 text-muted">{subtitle}</p>}</div><IconButton icon="close" label="Cerrar" onClick={onClose}/></div>
      <div className="p-6">{children}</div>
    </div>
  </dialog>
}

function Empty({ title = 'No hay resultados', text = 'Prueba con otra búsqueda o cambia los filtros.' }: { title?: string; text?: string }) {
  return <div className="grid justify-items-center gap-2 px-5 py-12 text-center"><span className="grid size-12 place-items-center rounded-xl bg-brand-light text-brand"><Icon name="box"/></span><p className="mt-1 font-semibold">{title}</p><p className="text-muted">{text}</p></div>
}
const inputClass = 'min-h-11 w-full rounded-lg border border-[#ccdadd] bg-white px-3 text-ink placeholder:text-muted focus:border-brand'
function FieldControl({ field, value, update }: { field: Field; value: string; update: (value: string) => void }) {
  return <label className="grid gap-1.5 font-medium"><span>{field.label}</span>{field.options
    ? <select className={inputClass} value={value} onChange={e=>update(e.target.value)} required={!field.optional}><option value="">Selecciona una opción</option>{field.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>
    : field.type === 'textarea' ? <textarea className={`${inputClass} py-2.5`} rows={3} value={value} onChange={e=>update(e.target.value)} required={!field.optional}/>
    : <input className={inputClass} type={field.type ?? 'text'} min={field.type==='number'?1:undefined} step={field.type==='number'?1:undefined} autoComplete={field.type==='password'?'new-password':undefined} value={value} onChange={e=>update(e.target.value)} required={!field.optional}/>}</label>
}

function Segments({ options, value, onChange }: { options: string[]; value: string; onChange: (value: string) => void }) {
  return <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl bg-[#edf3f4] p-1">{options.map(option=><button key={option} type="button" aria-pressed={option===value} onClick={()=>onChange(option)} className={`min-h-11 rounded-lg px-3.5 font-semibold ${option===value?'bg-white text-brand-dark shadow-sm':'text-muted hover:text-ink'}`}>{option}</button>)}</div>
}

const getRoute = () => window.location.hash.slice(1).replace(/^\//,'') || 'login'
const errors = [
  ['400','Dato inválido. Revisa los campos e inténtalo de nuevo.'],['401','Sesión expirada. Vuelve a iniciar sesión.'],['403','No tienes permiso para realizar esta acción'],['404','No se encontró el registro solicitado.'],['409','Conflicto: el registro ya existe.'],
]
type Modal = { type: 'form' | 'delete' | 'restore'; kind: Kind; row?: Row } | { type: 'errors' }
type Toast = { text: string; code?: string }
const authFields: Record<string, Field[]> = {
  login: [{key:'email',label:'Correo electrónico',type:'email'},{key:'password',label:'Contraseña',type:'password'}],
  registro: [{key:'name',label:'Nombre completo'},{key:'email',label:'Correo electrónico',type:'email'},{key:'password',label:'Contraseña',type:'password'}, config.usuarios.fields[3]],
}

export default function App() {
  const [data,setData] = useState(initialData)
  const [route,setRoute] = useState(getRoute)
  const [role,setRole] = useState<Role>('Admin')
  const [adminId,setAdminId] = useState('u0')
  const [managerId,setManagerId] = useState('u1')
  const [mobileNav,setMobileNav] = useState(false)
  const [drawer,setDrawer] = useState<{kind:Kind; id:string} | null>(null)
  const [detailTab,setDetailTab] = useState('Datos generales')
  const [modal,setModal] = useState<Modal | null>(null)
  const [toast,setToast] = useState<Toast | null>(null)
  const [form,setForm] = useState<Row>({id:''})
  const [formError,setFormError] = useState<Toast | null>(null)
  const [status,setStatus] = useState('')
  const [file,setFile] = useState<File | null>(null)
  const [fileError,setFileError] = useState('')
  const [dragging,setDragging] = useState(false)
  const [result,setResult] = useState(false)

  const active = role === 'Admin' ? adminId : managerId
  const user = data.usuarios.find(row=>row.id===active) ?? data.usuarios[0]
  const userName = String(user.name ?? '')
  const initials = userName.split(' ').slice(0,2).map(part=>part[0]).join('')
  const admin = role==='Admin'
  const auth = route==='login' || route==='registro'
  const kind = Object.prototype.hasOwnProperty.call(config,route) ? route as Kind : null
  const accessible = admin || (route!=='usuarios' && route!=='semilla')
  const title = route==='panel'?'Panel principal':route==='perfil'?'Mi perfil':route==='semilla'?'Carga de datos semilla':kind?config[kind].title:'Ruta no encontrada'
  const currentRow = drawer && data[drawer.kind].find(row=>row.id===drawer.id)

  useEffect(()=>{
    const readRoute = () => {
      setRoute(getRoute()); setDrawer(null); setModal(null); setForm({id:''}); setFormError(null); setMobileNav(false)
      window.scrollTo(0,0)
    }
    window.addEventListener('hashchange',readRoute)
    return ()=>window.removeEventListener('hashchange',readRoute)
  },[])
  useEffect(()=>{
    if (!toast) return
    const timer = window.setTimeout(()=>setToast(null),5500)
    return ()=>window.clearTimeout(timer)
  },[toast])

  function go(url: string) {
    if (getRoute()===url) { setDrawer(null); setModal(null); setMobileNav(false); return }
    window.location.hash=`/${url}`
  }
  const notify = (text: string, code?: string) => setToast({text,code})
  const openDetail = (k: Kind, row: Row) => { setDrawer({kind:k,id:row.id}); setDetailTab('Datos generales'); setStatus(String(row.status ?? '')) }
  const openForm = (k: Kind, row?: Row) => { setForm(row ? {...row,password:''} : {id:''}); setFormError(null); setModal({type:'form',kind:k,row}) }
  const updateForm = (key: string,value: string) => {setForm(old=>({...old,[key]:value})); setFormError(null)}
  const relation: Record<string, Kind> = {clinic:'clinicas',warehouse:'bodegas',medication:'medicamentos'}
  const nameFor = (key: string,value: Row[string]) => String(data[relation[key]]?.find(row=>row.id===value)?.name ?? value ?? '—')
  const stock = (warehouse: Row[string],medication: Row[string]) => Number(data.inventario.find(row=>!row.deleted&&row.warehouse===warehouse&&row.medication===medication)?.quantity ?? 0)
  const resolveField = (field: Field) => relation[field.key] ? {...field, options:data[relation[field.key]].filter(r=>!r.deleted || r.id===form[field.key]).map(r=>({value:r.id,label:String(r.name)}))} : field
  const visibleText = (row: Row,key: string,k: Kind): string => key==='date' ? dateLabel(String(row.date)) : key==='state' ? (row.deleted?'Eliminado':'Activo') : key==='quantity'?wholeNumber.format(Number(row.quantity)):relation[key]?nameFor(key,row[key]):key==='id'&&k==='solicitudes'?`#${row.id}`:String(row[key] ?? '—')
  const allowCreate = (k: Kind) => admin || k==='solicitudes'
  const entityButton = (k: Kind) => `${['solicitudes','clinicas','bodegas','inventario'].includes(k)?'Nueva':'Nuevo'} ${config[k].single}`

  function saveRecord(e: FormEvent, k: Kind) {
    e.preventDefault()
    const quantity = Number(form.quantity)
    const fail = (code: string,text: string) => setFormError({code,text})
    if (Object.values(form).some(value=>typeof value==='string' && value.length && !value.trim())) return fail('400','Dato inválido. No uses campos en blanco.')
    if (['inventario','solicitudes'].includes(k)&&(!Number.isSafeInteger(quantity)||quantity<1)) return fail('400','Ingresa una cantidad entera positiva.')
    if (k==='solicitudes') {
      const available=stock(form.warehouse,form.medication)
      if(quantity>available) return fail('409',`Inventario insuficiente: solo hay ${available} unidades disponibles`)
    }
    if (k==='clinicas' && data.clinicas.some(row=>row.id!==form.id && row.nit===form.nit)) return fail('409','Ya existe una clínica con ese NIT')
    if (k==='usuarios' && data.usuarios.some(row=>row.id!==form.id && row.email===form.email)) return fail('409','El correo ya está registrado')
    if (k==='inventario' && data.inventario.some(row=>row.id!==form.id && !row.deleted && row.medication===form.medication && row.warehouse===form.warehouse)) return fail('409','Ya existe una existencia para esta bodega y medicamento.')

    const record={...form}
    delete record.password
    if (!record.id) {
      record.id=k==='solicitudes'?`SOL-${Math.max(1048,...data.solicitudes.map(row=>Number(row.id.split('-')[1])))+1}`:`nuevo-${Date.now()}`
      if(k==='solicitudes') Object.assign(record,{date:new Date().toISOString(),requester:userName,status:'Pendiente'})
    }
    setData(old=>({...old,[k]:form.id ? old[k].map(row=>row.id===form.id?record:row) : [record,...old[k]]}))
    setModal(null)
    notify(form.id?'Cambios guardados correctamente.':'Registro creado correctamente.')
  }

  function confirmRecord(k: Kind,row: Row,deleted: boolean) {
    setData(old=>({...old,[k]:old[k].map(record=>record.id===row.id?{...record,deleted}:record)}))
    setModal(null)
    notify(deleted?'Registro eliminado. Puedes restaurarlo desde Eliminados.':'Registro restaurado correctamente.')
  }

  function submitAuth(e: FormEvent) {
    e.preventDefault()
    const account=data.usuarios.find(row=>String(row.email).toLowerCase()===String(form.email).trim().toLowerCase())
    if(route==='registro'){
      if(account) { setFormError({code:'409',text:'El correo ya está registrado'}); return }
      setData(old=>({...old,usuarios:[...old.usuarios,{id:`nuevo-${Date.now()}`,name:form.name,email:form.email,role:form.role}]}))
      go('login'); notify('Cuenta de demostración creada. Ya puedes ingresar.'); return
    }
    if(!account || account.deleted || form.password!=='Demo1234') {setFormError({code:'401',text:'Credenciales inválidas'}); return}
    setRole(account.role==='Manager'?'Manager':'Admin')
    if(account.role==='Manager') setManagerId(account.id); else setAdminId(account.id)
    go('panel')
  }

  function acceptFile(next?: File) {
    if(!next) return
    setResult(false)
    if (!next.name.toLowerCase().endsWith('.json') || next.size>5*1024*1024) { setFile(null); setFileError(!next.name.toLowerCase().endsWith('.json')?'Solo se permiten archivos .json':'El archivo no puede superar los 5 MB.'); return }
    setFile(next); setFileError('')
  }

  function renderValue(k: Kind,row: Row,key: string) {
    const text=visibleText(row,key,k)
    if (['state','role','status'].includes(key)) return <span className="inline-flex flex-wrap items-center gap-1.5"><Badge label={text} dot={key!=='role'}/>{key==='status'&&row.deleted&&<Badge label="Eliminado"/>}</span>
    if (k==='inventario'&&key==='quantity'&&Number(row.quantity)<=20&&!row.deleted) return <span className="inline-flex flex-wrap items-center gap-2 font-semibold text-[#80530b]">{text}<Badge label="Stock bajo"/></span>
    return text
  }

  function renderTable(k: Kind, rows: Row[], columns = config[k].columns, compact = false) {
    return rows.length ? <div className="overflow-x-auto"><table className="w-full border-collapse text-left">
      <thead className="bg-[#f3f7f8] text-muted"><tr>{columns.map(([key,label])=><th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold first:pl-5" key={key}>{label}</th>)}<th scope="col" className="px-4 py-3 text-right font-semibold">{compact?<span className="sr-only">Detalle</span>:'Acciones'}</th></tr></thead>
      <tbody>{rows.map(row=><tr key={row.id} className={`border-t border-line transition-colors ${row.deleted?'bg-[#f1f3f4] text-muted':'hover:bg-[#f6fbfa]'}`}>{columns.map(([key])=><td className={`px-4 py-2.5 first:pl-5 ${key==='id'||key==='name'||key==='medication'?'font-semibold':''} ${['date','id','status'].includes(key)?'whitespace-nowrap':''}`} key={key}>{key==='id'?<button className="min-h-11 whitespace-nowrap rounded text-brand-dark hover:underline" onClick={()=>openDetail(k,row)}>{visibleText(row,key,k)}</button>:renderValue(k,row,key)}</td>)}<td className="px-2 py-1"><div className="flex justify-end">
        <IconButton icon={compact?'chevron':'eye'} label={`Ver detalle de ${String(row.name ?? row.id)}`} onClick={()=>openDetail(k,row)}/>
        {!compact&&admin&&(row.deleted?<IconButton icon="restore" label="Restaurar" onClick={()=>setModal({type:'restore',kind:k,row})}/>:<><IconButton icon="edit" label="Editar" onClick={()=>openForm(k,row)}/><IconButton icon="trash" label="Eliminar" onClick={()=>setModal({type:'delete',kind:k,row})}/></>)}
      </div></td></tr>)}</tbody>
    </table></div> : <Empty/>
  }

  const navGroups: {label:string;items:{route:string;label:string;icon:string}[]}[] = [
    {label:'GENERAL',items:[{route:'panel',label:'Panel principal',icon:'grid'}]},
    {label:'OPERACIONES',items:[{route:'solicitudes',label:'Solicitudes',icon:'clipboard'},...(['clinicas','bodegas','medicamentos','inventario'] as const).map(k=>({route:k,label:config[k].title,icon:config[k].icon}))]},
    ...(admin?[{label:'ADMINISTRACIÓN',items:[{route:'usuarios',label:'Usuarios',icon:'users'},{route:'semilla',label:'Carga de datos',icon:'upload'}]}]:[]),
  ]
  const totals = [
    { label:'Clínicas', note:'Clínicas activas', icon:'clinic', key:'clinicas', color:'bg-[#e4f4f1] text-[#08766b]' },
    { label:'Bodegas', note:'Bodegas activas', icon:'warehouse', key:'bodegas', color:'bg-[#e7effd] text-[#2d5d9e]' },
    { label:'Medicamentos', note:'En el catálogo activo', icon:'pill', key:'medicamentos', color:'bg-[#efebfb] text-[#6947a3]' },
    { label:'Solicitudes pendientes', note:'Por revisar', icon:'clock', key:'solicitudes', color:'bg-[#fff1d9] text-[#85530b]' },
  ] as const
  const recent = data.solicitudes.filter(row=>!row.deleted).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,5)

  return <>
    {auth ? <AuthScreen route={route} form={form} error={formError} update={updateForm} onSubmit={submitAuth} onForgot={()=>notify('Te enviamos un enlace de recuperación (demostración).')}/> : <>
      {mobileNav&&<button aria-label="Cerrar navegación" onClick={()=>setMobileNav(false)} className="fixed inset-0 z-20 bg-ink/40 lg:hidden"/>}
      <aside className={`fixed inset-y-0 left-0 z-30 w-[248px] flex-col border-r border-line bg-white ${mobileNav?'flex':'hidden lg:flex'}`}>
        <a href="#/panel" className="flex min-h-[86px] items-center px-4.5" aria-label="RiwiMediCare Plus, Panel principal"><Logo/></a>
        <nav aria-label="Navegación principal" className="flex-1 overflow-y-auto px-3.5 pb-3 pt-2">
          {navGroups.map(group=><div key={group.label} className="mb-5"><div className="mb-2 px-3 font-semibold tracking-wider text-muted">{group.label}</div><div className="grid gap-0.5">{group.items.map(item=><a key={item.route} href={`#/${item.route}`} onClick={()=>setMobileNav(false)} aria-current={route===item.route?'page':undefined} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium ${route===item.route?'bg-brand-light font-semibold text-brand-dark':'text-muted hover:bg-canvas hover:text-ink'}`}><Icon name={item.icon} size={19}/>{item.label}{route===item.route&&<span className="ml-auto size-1.5 rounded-full bg-brand"/>}</a>)}</div></div>)}
          <div className="border-t border-line pt-2"><a aria-current={route==='perfil'?'page':undefined} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium ${route==='perfil'?'bg-brand-light font-semibold text-brand-dark':'text-muted hover:bg-canvas hover:text-ink'}`} href="#/perfil"><Icon name="user" size={19}/>Mi perfil</a></div>
        </nav>
        <div className="border-t border-line p-3.5">
          <div className="rounded-xl border border-line bg-canvas px-3 py-2"><div className="flex items-center gap-2 pt-0.5 font-semibold text-ink"><span className="size-2 rounded-full bg-brand"/>Modo demostración</div>
          <button onClick={()=>{const next=admin?'Manager':'Admin';setRole(next); setDrawer(null); setModal(null);setMobileNav(false); if(admin&&(route==='usuarios'||route==='semilla'))go('panel');notify(`Ahora estás viendo el panel como ${next}.`)}} className="flex min-h-11 w-full items-center justify-between gap-1 rounded-lg text-left font-medium text-brand-dark hover:underline">Ver como {admin?'Manager':'Admin'}<Icon name="switch" size={17}/></button></div>
        </div>
      </aside>
      <div className="min-h-screen lg:ml-[248px]">
        <header className="sticky top-0 z-10 flex min-h-[73px] flex-wrap items-center justify-between gap-x-4 border-b border-line bg-white px-4 sm:px-7 lg:px-8">
          <div className="flex min-h-12 items-center gap-2.5"><span className="lg:hidden"><IconButton icon="menu" label="Abrir navegación" onClick={()=>setMobileNav(true)}/></span><span className="hidden text-muted sm:inline">Administración</span><Icon name="chevron" size={14} className="hidden text-muted sm:block"/><span className="font-semibold">{title}</span></div>
          <div className="flex min-h-12 flex-wrap items-center gap-2 sm:gap-3">
            <a href="#/perfil" className="flex min-h-11 items-center gap-2 rounded-lg font-semibold hover:text-brand"><span className="grid size-9 place-items-center rounded-full bg-brand-light text-brand-dark">{initials}</span><span className="hidden xl:inline">{userName}</span><span className="sr-only xl:hidden">{userName}</span></a><Badge label={role} dot={false}/><span className="mx-0.5 hidden h-7 w-px bg-line sm:block"/><Button onClick={()=>go('login')}><Icon name="logout" size={16}/>Cerrar sesión</Button>
          </div>
        </header>
        <main className="mx-auto max-w-[1540px] px-4 pt-7 pb-4 sm:px-7 lg:px-8">
          {route==='panel' ? <>
            <section className="relative isolate flex min-h-[194px] items-center overflow-hidden rounded-[16px] border border-[#c8e7e0] bg-[linear-gradient(105deg,#e9f7f4_0%,#e3f4f0_48%,#d7eee9_100%)] px-6 py-6 sm:px-7">
              <HeroArt/><div className="relative"><p className="flex items-center gap-2 text-sm font-bold tracking-[.075em] text-brand-dark"><span className="size-2 rounded-full bg-brand"/>CENTRO DE OPERACIONES</p>
                <h1 className="mt-2 font-display text-[36px] leading-tight font-extrabold tracking-[-.045em] sm:text-[42px]">Panel principal</h1>
                <p className="mt-2 max-w-[470px] text-[15px] text-[#355661]">Gestiona el suministro de medicamentos entre clínicas y bodegas.</p>
                <p className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#cae6df] bg-white/70 px-2.5 py-1.5 font-medium text-brand-dark"><Icon name="calendar" size={16}/><span className="first-letter:uppercase">{new Intl.DateTimeFormat('es-CO',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())}</span></p>
              </div>
            </section>
            <section aria-label="Indicadores generales" className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {totals.map(item=><a key={item.key} href={`#/${item.key}`} className="group block rounded-xl border border-line bg-white p-4 shadow-[0_2px_3px_#173b4605] transition-colors hover:border-[#90c9be]">
                <div className="flex items-start justify-between"><span className={`grid size-10 place-items-center rounded-[10px] ${item.color}`}><Icon name={item.icon} size={21}/></span><Icon name="external" size={17} className="text-muted group-hover:text-brand"/></div>
                <p className="mt-3 font-semibold text-muted">{item.label}</p>
                <p className="mt-0.5 font-display text-[32px] leading-[1.12] font-extrabold tracking-tight">{data[item.key].filter(row=>!row.deleted&&(item.key!=='solicitudes'||row.status==='Pendiente')).length}</p>
                <p className="mt-1.5 text-muted">{item.note}</p>
              </a>)}
            </section>
            <div className="mt-6 grid items-start gap-5 2xl:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_278px]">
              <section className="min-w-0 overflow-hidden rounded-xl border border-line bg-white shadow-[0_2px_3px_#173b4605]">
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"><div><h2 className="font-display text-xl font-extrabold tracking-tight">Últimas solicitudes</h2><p className="mt-1 text-muted">Actividad reciente de suministro.</p></div><a href="#/solicitudes" className={`${buttonBase} ${styles.secondary} text-brand-dark`}>Ver todas <Icon name="forward" size={16}/></a></div>
                {renderTable('solicitudes',recent,[['id','Solicitud'],['medication','Medicamento'],['clinic','Clínica'],['date','Fecha'],['status','Estado']],true)}
              </section>
              <section className="rounded-xl border border-line bg-white p-4 shadow-[0_2px_3px_#173b4605]">
                <h2 className="px-1 font-display text-xl font-extrabold tracking-tight">Accesos rápidos</h2><p className="mt-1 px-1 text-muted">Tareas frecuentes del panel.</p>
                <div className="mt-4 grid gap-2.5">
                  <button onClick={()=>openForm('solicitudes')} className="flex min-h-[60px] items-center gap-2.5 rounded-lg bg-brand p-2.5 text-left font-semibold text-white hover:bg-brand-dark"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#096458]"><Icon name="plus" size={19}/></span>Nueva solicitud<Icon name="forward" size={17} className="ml-auto"/></button>
                  {[{href:'inventario',icon:'box',label:'Consultar inventario'},{href:'clinicas',icon:'clinic',label:'Ver clínicas'},...(admin?[{href:'semilla',icon:'upload',label:'Carga de datos'}]:[])].map(item=><a key={item.href} href={`#/${item.href}`} className="flex min-h-[60px] items-center gap-2.5 rounded-lg border border-line p-2.5 font-semibold hover:bg-canvas"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-brand"><Icon name={item.icon} size={18}/></span>{item.label}<Icon name="chevron" size={16} className="ml-auto text-muted"/></a>)}
                </div>
              </section>
            </div>
          </> : !accessible ? <section className="rounded-xl border border-line bg-white"><Empty title="403 · Acceso restringido" text="No tienes permiso para realizar esta acción"/><div className="pb-6 text-center"><Button onClick={()=>go('panel')}>Volver al panel</Button></div></section>
          : kind ? <Listing key={kind} kind={kind} rows={data[kind]} inventoryFilters={kind==='inventario'?[{key:'warehouse',label:'Todas las bodegas',options:data.bodegas},{key:'medication',label:'Todos los medicamentos',options:data.medicamentos}]:[]} nameFor={visibleText} table={rows=>renderTable(kind,rows)} action={allowCreate(kind)?<Button variant="primary" onClick={()=>openForm(kind)}><Icon name="plus" size={19}/>{entityButton(kind)}</Button>:null}/>
          : route==='perfil' ? <><Heading eyebrow="CUENTA" title="Mi perfil" text="Actualiza tu nombre y tu contraseña en esta demostración."/><Profile key={user.id} user={user} onSave={name=>{setData(old=>({...old,usuarios:old.usuarios.map(row=>row.id===user.id?{...row,name}:row)})); notify('Perfil actualizado correctamente.')}}/></>
          : route==='semilla' ? <><Heading eyebrow="ADMINISTRACIÓN" title="Carga de datos semilla" text="Simula la importación de usuarios, clínicas, bodegas y medicamentos."/>
            <section className="rounded-xl border border-line bg-white p-5 sm:p-6"><h2 className="font-display text-xl font-extrabold">Archivo de datos</h2><p className="mt-1 text-muted">Formato .json · Tamaño máximo de 5 MB.</p>
              <div onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);acceptFile(e.dataTransfer.files[0])}} className={`mt-4 grid justify-items-center gap-2 rounded-xl border border-dashed p-7 text-center ${dragging?'border-brand bg-brand-light':'border-[#9ebfba] bg-canvas'}`}>
                <span className="grid size-11 place-items-center rounded-lg bg-brand-light text-brand"><Icon name={file?'file':'upload'}/></span>
                <p className="font-semibold break-all">{file?.name ?? 'Arrastra y suelta un archivo aquí'}</p>
                <label className={`${buttonBase} ${styles.secondary} relative cursor-pointer focus-within:outline-2 focus-within:outline-brand`}>Seleccionar archivo<input type="file" accept=".json,application/json" className="absolute inset-0 w-full cursor-pointer opacity-0" onChange={e=>{acceptFile(e.target.files?.[0]); e.target.value=''}}/></label>
              </div>
              {fileError&&<div className="mt-4"><InlineError error={{code:'400',text:fileError}}/></div>}
              <div className="mt-4 flex flex-wrap items-center gap-3"><Button variant="primary" disabled={!file} onClick={()=>{setResult(true);notify('Procesamiento simulado completado.')}}><Icon name="upload" size={17}/>Subir y procesar</Button><span className="text-muted">No se carga el archivo ni se modifican los listados.</span></div>
            </section>
            {result&&<section className="mt-6" aria-live="polite"><h2 className="font-display text-xl font-extrabold">Resultado de ejemplo</h2><div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{(['usuarios','clinicas','bodegas','medicamentos'] as const).map((k,i)=><div key={k} className="rounded-xl border border-line bg-white p-4"><Icon name={config[k].icon} className="text-brand"/><h3 className="mt-2 font-semibold">{config[k].title}</h3><p className="mt-2"><strong>{[3,5,2,8][i]}</strong> creados</p><p><strong>{[1,2,0,3][i]}</strong> omitidos por duplicado</p><div className="mt-3 border-t border-line pt-2 text-muted"><strong>Errores por fila</strong>{i===1||i===3?<ul className="ml-4 mt-1 list-disc"><li>{i===1?'Fila 4: NIT inválido.':'Fila 7: falta la unidad.'}</li></ul>:<p>Sin errores.</p>}</div></div>)}</div></section>}
          </>
          : <section className="rounded-2xl border border-line bg-white px-6 py-16 text-center"><div className="text-sm font-bold text-brand">ERROR 404</div><h1 className="mt-2 font-display text-4xl font-extrabold">Ruta no encontrada</h1><p className="mt-3 mb-6 text-muted">La página que buscas no existe o cambió de ubicación.</p><Button variant="primary" onClick={()=>go('panel')}>Volver al panel</Button></section>}
          <footer className="mt-5 flex flex-wrap items-center justify-between gap-x-4 border-t border-line text-muted"><p className="py-3">RiwiMediCare Plus <span aria-hidden="true">·</span> Prototipo de administración</p><button onClick={()=>setModal({type:'errors'})} className="min-h-11 rounded font-medium text-brand-dark hover:underline">Estados de ejemplo</button></footer>
        </main>
      </div>
    </>}

    {drawer&&currentRow&&<Overlay drawer title={drawer.kind==='solicitudes'?`Solicitud #${currentRow.id}`:String(currentRow.name ?? 'Detalle de existencias')} subtitle={config[drawer.kind].title} onClose={()=>setDrawer(null)}>
      {(drawer.kind==='clinicas'||drawer.kind==='bodegas')&&<div className="mb-5"><Segments options={['Datos generales',drawer.kind==='clinicas'?'Historial de solicitudes':'Inventario de esta bodega']} value={detailTab} onChange={setDetailTab}/></div>}
      {detailTab==='Datos generales' ? <>
        {currentRow.deleted&&<div className="mb-4"><Badge label="Eliminado"/></div>}
        <dl className="grid grid-cols-2 gap-3">{config[drawer.kind].columns.map(([key,label])=><div key={key} className="min-w-0 rounded-lg border border-line bg-canvas p-3"><dt className="text-muted">{label}</dt><dd className="mt-1 font-semibold break-words">{renderValue(drawer.kind,currentRow,key)}</dd></div>)}</dl>
        {drawer.kind==='solicitudes'&&<><div className="mt-6"><h3 className="font-display text-lg font-extrabold">Línea de tiempo</h3><ol className="mt-3 space-y-3 border-l-2 border-brand-light pl-4">
          <li><Badge label="Pendiente"/><p className="mt-1 text-muted">Solicitud creada · {dateLabel(String(currentRow.date))}</p></li>
          {currentRow.status!=='Pendiente'&&<li><Badge label={String(currentRow.status)}/><p className="mt-1 text-muted">Último estado{currentRow.statusDate?` · ${dateLabel(String(currentRow.statusDate))}`:''}</p></li>}</ol></div>
          {!currentRow.deleted&&<div className="mt-6 rounded-xl border border-line bg-canvas p-4"><h3 className="mb-3 font-display text-lg font-extrabold">Cambiar estado</h3><div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"><FieldControl field={{key:'status',label:'Estado de la solicitud',options:statuses.map(value=>({label:value,value}))}} value={status} update={setStatus}/><Button variant="primary" disabled={status===currentRow.status||!status} onClick={()=>{setData(old=>({...old,solicitudes:old.solicitudes.map(row=>row.id===currentRow.id?{...row,status,statusDate:new Date().toISOString()}:row)}));notify('Estado actualizado correctamente.')}}>Guardar estado</Button></div></div>}</>}
        {admin&&<div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4">{currentRow.deleted?<Button onClick={()=>setModal({type:'restore',kind:drawer.kind,row:currentRow})}><Icon name="restore" size={16}/>Restaurar</Button>:<><Button onClick={()=>openForm(drawer.kind,currentRow)}><Icon name="edit" size={16}/>Editar</Button><Button onClick={()=>setModal({type:'delete',kind:drawer.kind,row:currentRow})}><Icon name="trash" size={16}/>Eliminar</Button></>}</div>}
      </> : <div className="overflow-hidden rounded-xl border border-line">
        {drawer.kind==='clinicas'?renderTable('solicitudes',data.solicitudes.filter(row=>row.clinic===currentRow.id).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))),[['id','Solicitud'],['medication','Medicamento'],['status','Estado']],true):renderTable('inventario',data.inventario.filter(row=>row.warehouse===currentRow.id&&!row.deleted),[['medication','Medicamento'],['quantity','Disponible']],true)}
      </div>}
    </Overlay>}

    {modal?.type==='form'&&<Overlay title={modal.row?`Editar ${config[modal.kind].single}`:entityButton(modal.kind)} subtitle={modal.row?'Actualiza los datos del registro.':'Completa los datos para crear el registro.'} onClose={()=>setModal(null)}>
      <form className="grid gap-4" onSubmit={e=>saveRecord(e,modal.kind)}>
        {config[modal.kind].fields.filter(field=>!(modal.kind==='usuarios'&&modal.row&&['email','role'].includes(field.key))).map(original=>{const field=modal.kind==='usuarios'&&modal.row&&original.key==='password'?{...original,label:'Nueva contraseña (opcional)',optional:true}:original;return <div key={field.key}><FieldControl field={resolveField(field)} value={String(form[field.key]??'')} update={value=>updateForm(field.key,value)}/>{modal.kind==='solicitudes'&&field.key==='quantity'&&<p className="mt-2 flex items-center gap-2 text-brand-dark"><Icon name="box" size={17}/>Disponible en bodega: {form.warehouse&&form.medication?wholeNumber.format(stock(form.warehouse,form.medication)):'—'} unidades</p>}</div>})}
        {modal.kind==='solicitudes'&&<div className="flex items-center justify-between rounded-lg border border-line bg-canvas p-3"><span className="font-medium">{modal.row?'Estado actual':'Estado inicial'}</span><Badge label={String(form.status??'Pendiente')}/></div>}
        {formError&&<InlineError error={formError}/>}
        <div className="mt-1 flex flex-wrap justify-end gap-2 border-t border-line pt-4"><Button onClick={()=>setModal(null)}>Cancelar</Button><Button type="submit" variant="primary">{modal.row?'Guardar cambios':modal.kind==='solicitudes'?'Crear solicitud':'Crear registro'}</Button></div>
      </form>
    </Overlay>}
    {(modal?.type==='delete'||modal?.type==='restore')&&modal.row&&<Overlay title={modal.type==='delete'?'Confirmar eliminación':'Restaurar registro'} onClose={()=>setModal(null)}>
      <div className="flex gap-3"><span className={`grid size-11 shrink-0 place-items-center rounded-xl ${modal.type==='delete'?'bg-[#fce9e8] text-[#9b312b]':'bg-brand-light text-brand'}`}><Icon name={modal.type==='delete'?'trash':'restore'}/></span>
        <p className="text-muted"><strong className="text-ink">{String(modal.row.name??(modal.kind==='solicitudes'?`#${modal.row.id}`:nameFor('medication',modal.row.medication)))}</strong><br/>{modal.type==='delete'?'El registro se moverá a Eliminados. Podrás restaurarlo más adelante.':'El registro volverá a aparecer en el listado de Activos.'}</p></div>
      <div className="mt-5 flex justify-end gap-2"><Button onClick={()=>setModal(null)}>Cancelar</Button><Button variant={modal.type==='delete'?'danger':'primary'} onClick={()=>modal.row&&confirmRecord(modal.kind,modal.row,modal.type==='delete')}>{modal.type==='delete'?'Eliminar':'Restaurar'}</Button></div>
    </Overlay>}
    {modal?.type==='errors'&&<Overlay title="Estados de ejemplo" subtitle="Selecciona un código para ver su mensaje." onClose={()=>setModal(null)}><div className="grid gap-2">{errors.map(([code,text])=><button key={code} onClick={()=>{setModal(null);notify(text,code)}} className="flex min-h-11 items-center gap-3 rounded-lg border border-line p-2 text-left hover:bg-canvas"><strong className="rounded bg-[#fce9e8] px-2 py-1 text-[#9b312b]">{code}</strong>{text}</button>)}<Button onClick={()=>go('ruta-no-encontrada')}>Ver pantalla 404</Button></div></Overlay>}
    {toast&&<div role={toast.code?'alert':'status'} className="fixed right-4 bottom-4 z-40 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-xl border border-line bg-white p-3 shadow-xl sm:right-7 sm:bottom-6"><span className={`grid size-9 shrink-0 place-items-center rounded-lg ${toast.code?'bg-[#fce9e8] text-[#9b312b]':'bg-brand-light text-brand-dark'}`}><Icon name={toast.code?'alert':'check'} size={18}/></span><p className="font-semibold">{toast.code&&`${toast.code} · `}{toast.text}</p><IconButton icon="close" label="Cerrar notificación" onClick={()=>setToast(null)}/></div>}
  </>
}

const demoAccounts = [
  { email:'sofia.martinez@riwimed.co', name:'Sofía Martínez', role:'Admin' },
  { email:'andres.ramirez@riwimed.co', name:'Andrés Ramírez', role:'Manager' },
]
function AuthScreen({ route, form, error, update, onSubmit, onForgot }: { route: string; form: Row; error: Toast | null; update: (key: string, value: string) => void; onSubmit: (e: FormEvent) => void; onForgot: () => void }) {
  const [show,setShow]=useState(false)
  const [remember,setRemember]=useState(true)
  const login=route==='login'
  const password=<label className="grid gap-1.5 font-medium"><span className="flex items-center justify-between">Contraseña{login&&<button type="button" onClick={onForgot} className="min-h-8 font-semibold text-brand-dark hover:underline">¿Olvidaste tu contraseña?</button>}</span>
    <span className="relative"><input className={`${inputClass} pr-12`} type={show?'text':'password'} autoComplete={login?'current-password':'new-password'} placeholder="••••••••" value={String(form.password??'')} onChange={e=>update('password',e.target.value)} required/>
    <button type="button" onClick={()=>setShow(v=>!v)} aria-label={show?'Ocultar contraseña':'Mostrar contraseña'} aria-pressed={show} className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-muted hover:text-brand-dark"><Icon name={show?'close':'eye'} size={17}/></button></span></label>
  return <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
    <section className="relative hidden overflow-hidden bg-[linear-gradient(155deg,#08786d,#0b5149)] p-12 text-white lg:flex lg:flex-col">
      <svg aria-hidden="true" className="absolute inset-0 size-full opacity-[.13]"><defs><pattern id="auth-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0v28" fill="none" stroke="white"/></pattern></defs><rect width="100%" height="100%" fill="url(#auth-grid)"/></svg>
      <div className="absolute -right-24 -bottom-24 size-[420px] rounded-full border border-white/15"/><div className="absolute -right-8 -bottom-8 size-[280px] rounded-full bg-white/[.06]"/>
      <div className="relative flex items-center gap-2.5"><div className="grid size-10 place-items-center rounded-[11px] bg-white text-brand"><Icon name="cross" size={23}/></div><div className="font-display text-[17px] font-extrabold tracking-[-.035em]">RiwiMediCare <span className="text-[#9fe3d6]">Plus</span></div></div>
      <div className="relative my-auto max-w-md">
        <p className="font-semibold tracking-wide text-[#9fe3d6]">GESTIÓN DE SUMINISTRO</p>
        <h2 className="mt-3 font-display text-4xl leading-tight font-extrabold tracking-[-.03em]">Medicamentos a tiempo, en cada clínica.</h2>
        <p className="mt-4 text-base text-white/80">Coordina solicitudes, inventario y bodegas desde un solo panel.</p>
        <ul className="mt-8 grid gap-3.5 text-[15px]">{['Seguimiento de solicitudes en tiempo real','Alertas de stock bajo por bodega','Roles de acceso para Admin y Manager'].map(item=><li key={item} className="flex items-center gap-3"><span className="grid size-7 place-items-center rounded-full bg-white/15"><Icon name="check" size={15}/></span>{item}</li>)}</ul>
        <div className="mt-10 grid grid-cols-3 gap-3">{[['12','Clínicas'],['4','Bodegas'],['1.048','Solicitudes']].map(([n,l])=><div key={l} className="rounded-xl border border-white/15 bg-white/[.07] p-3.5"><div className="font-display text-2xl font-extrabold">{n}</div><div className="text-white/70">{l}</div></div>)}</div>
      </div>
      <p className="relative text-white/60">© 2026 RiwiMediCare Plus · Entorno de demostración</p>
    </section>
    <section className="grid place-items-center bg-[radial-gradient(ellipse_at_top_right,#e4f4f1,transparent_60%)] p-5 sm:p-10">
      <div className="w-full max-w-[420px]">
        <div className="lg:hidden"><Logo/></div>
        <h1 className="mt-8 font-display text-3xl font-extrabold tracking-[-.02em] lg:mt-0">{login?'Bienvenido de nuevo':'Crear cuenta'}</h1>
        <p className="mt-2 text-muted">{login?'Ingresa tus credenciales para acceder al panel.':'Registra un usuario de demostración.'}</p>
        <form className="mt-7 grid gap-4" onSubmit={onSubmit}>
          {login ? <FieldControl field={authFields.login[0]} value={String(form.email??'')} update={v=>update('email',v)}/> : authFields.registro.filter(f=>f.key!=='password').slice(0,2).map(f=><FieldControl key={f.key} field={f} value={String(form[f.key]??'')} update={v=>update(f.key,v)}/>)}
          {password}
          {!login&&<FieldControl field={authFields.registro[3]} value={String(form.role??'')} update={v=>update('role',v)}/>}
          {login&&<label className="flex min-h-8 items-center gap-2.5 text-muted"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} className="size-4 accent-brand"/>Mantener sesión iniciada</label>}
          {error&&<InlineError error={error}/>}
          <Button type="submit" variant="primary">{login?'Ingresar':'Crear cuenta'}<Icon name="forward" size={17}/></Button>
        </form>
        {login&&<div className="mt-7"><div className="flex items-center gap-3 text-muted"><span className="h-px flex-1 bg-line"/>Cuentas de demostración<span className="h-px flex-1 bg-line"/></div>
          <div className="mt-4 grid gap-2.5">{demoAccounts.map(a=><button key={a.email} type="button" onClick={()=>{update('email',a.email);update('password','Demo1234')}} className="flex min-h-14 items-center gap-3 rounded-xl border border-line bg-white px-3.5 text-left hover:border-brand hover:bg-[#f6fbfa]">
            <span className="grid size-9 place-items-center rounded-full bg-brand-light font-semibold text-brand-dark">{a.name.split(' ').map(p=>p[0]).join('')}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{a.name}</span><span className="block truncate text-muted">{a.email}</span></span><Badge label={a.role} dot={false}/></button>)}</div>
          <p className="mt-3 text-muted">Selecciona una cuenta para rellenar el formulario. Clave: <strong>Demo1234</strong></p></div>}
        <p className="mt-6 text-muted">{login?'¿No tienes cuenta?':'¿Ya tienes cuenta?'} <a className="inline-flex min-h-11 items-center font-semibold text-brand-dark hover:underline" href={login?'#/registro':'#/login'}>{login?'Crear cuenta':'Iniciar sesión'}</a></p>
      </div>
    </section>
  </div>
}
function InlineError({ error }: { error: Toast }) {
  return <p role="alert" className="flex items-start gap-2 rounded-lg bg-[#fce9e8] p-3 text-[#9b312b]"><Icon name="alert" size={18}/><span>{error.code&&<strong>{error.code} · </strong>}{error.text}</span></p>
}
function Heading({ eyebrow, title, text, action }: { eyebrow: string; title: string; text: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="font-semibold tracking-wider text-brand-dark">{eyebrow}</p><h1 className="mt-1 font-display text-[34px] leading-tight font-extrabold tracking-[-.035em] sm:text-[38px]">{title}</h1><p className="mt-2 text-[15px] text-muted">{text}</p></div>{action}</div>
}
function Profile({ user,onSave }: { user: Row; onSave: (name: string) => void }) {
  const [name,setName]=useState(String(user.name??''))
  const [password,setPassword]=useState('')
  const [error,setError]=useState(false)
  return <form onSubmit={e=>{e.preventDefault();if(!name.trim()){setError(true);return}onSave(name.trim());setPassword('');setError(false)}} className="grid max-w-xl gap-4 rounded-xl border border-line bg-white p-6">
    <h2 className="font-display text-xl font-extrabold">Datos personales</h2>
    <div className="flex flex-wrap items-center gap-2 text-muted">{user.email}<Badge label={String(user.role)} dot={false}/></div>
    <FieldControl field={{key:'name',label:'Nombre completo'}} value={name} update={setName}/>
    <FieldControl field={{key:'password',label:'Nueva contraseña (opcional)',type:'password',optional:true}} value={password} update={setPassword}/>
    {error&&<InlineError error={{code:'400',text:'Ingresa un nombre válido.'}}/>}
    <p className="text-muted">La contraseña de demostración no cambia.</p>
    <div className="border-t border-line pt-4"><Button type="submit" variant="primary">Guardar cambios</Button></div>
  </form>
}
function Listing({ kind,rows,inventoryFilters,nameFor,table,action }: { kind: Kind; rows: Row[]; inventoryFilters: {key:string;label:string;options:Row[]}[]; nameFor: (row: Row,key: string,kind: Kind) => string; table: (rows: Row[]) => ReactNode; action: ReactNode }) {
  const [tab,setTab]=useState('Activos')
  const [search,setSearch]=useState('')
  const [filters,setFilters]=useState<Record<string,string>>({})
  const [page,setPage]=useState(0)
  const meta=config[kind]
  const sortRows=(a: Row,b: Row)=>kind==='solicitudes'?String(b.date).localeCompare(String(a.date)):0
  const simplify=(value: string)=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()
  const filtered=rows.filter(row=>(tab==='Historial completo'||Boolean(row.deleted)===(tab==='Eliminados'))&&meta.columns.some(([key])=>simplify(nameFor(row,key,kind)).includes(simplify(search.trim())))&&Object.entries(filters).every(([key,value])=>!value||row[key]===value)).slice().sort(sortRows)
  const size=8
  const pages=Math.max(1,Math.ceil(filtered.length/size))
  const currentPage=Math.min(page,pages-1)
  return <>
    <Heading eyebrow={kind==='usuarios'?'ADMINISTRACIÓN':'OPERACIONES'} title={meta.title} text={meta.intro} action={action}/>
    <section aria-label={`Listado de ${meta.title.toLowerCase()}`} className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <Segments options={kind==='solicitudes'?['Activos','Eliminados','Historial completo']:['Activos','Eliminados']} value={tab} onChange={value=>{setTab(value);setPage(0)}}/>
        <label className="relative min-w-0 grow sm:max-w-[270px]"><span className="sr-only">Buscar registros</span><Icon name="search" size={18} className="pointer-events-none absolute top-3.5 left-3 text-muted"/><input className={`${inputClass} pl-9`} type="search" placeholder="Buscar registros…" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/></label>
      </div>
      {inventoryFilters.length>0&&<div className="flex flex-wrap gap-3 px-4 pb-4">{inventoryFilters.map(filter=><label key={filter.key} className="min-w-0 grow sm:grow-0"><span className="sr-only">{filter.label}</span><select className={inputClass} value={filters[filter.key]??''} onChange={e=>{setFilters(old=>({...old,[filter.key]:e.target.value}));setPage(0)}}><option value="">{filter.label}</option>{filter.options.map(row=><option key={row.id} value={row.id}>{String(row.name)}</option>)}</select></label>)}</div>}
      {table(filtered.slice(currentPage*size,(currentPage+1)*size))}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-muted"><p aria-live="polite">{filtered.length?`Mostrando ${currentPage*size+1}–${Math.min((currentPage+1)*size,filtered.length)} de ${filtered.length} registros`:'0 registros'}</p><div className="flex items-center gap-1"><IconButton icon="back" label="Página anterior" disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}/><span>Página {currentPage+1} de {pages}</span><IconButton icon="chevron" label="Página siguiente" disabled={currentPage>=pages-1} onClick={()=>setPage(currentPage+1)}/></div></div>
    </section>
  </>
}
