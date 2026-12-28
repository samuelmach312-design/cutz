import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { CalendarDays, MessageCircle, Trash2, Plus, Search } from 'lucide-react'

const SERVICES = [
  ['Haircut',300],['Fade',400],['Beard Trim',200],['Shave',200],
  ['Braiding',1500],['Weaving',2000],['Dreadlocks',2000],['Relaxer',1000],
  ['Hair Treatment',800],['Dye / Colour',1200],['Manicure',500],['Pedicure',700],
  ['Facial',1000],['Other',0]
]

export default function Bookings() {
  const today = new Date().toISOString().slice(0,10)
  const [bookings,setBookings] = useState([])
  const [clients,setClients] = useState([])
  const [loading,setLoading] = useState(true)
  const [filter,setFilter] = useState('today')
  const [search,setSearch] = useState('')
  const [form,setForm] = useState({ client_id:'', service:'Haircut', stylist:'', booking_date:today, booking_time:'10:00', price:300, notes:'' })

  async function load() {
    const { data:{ user } } = await supabase.auth.getUser()
    if (!user) return
    const { data:c } = await supabase.from('clients').select('*').eq('user_id',user.id).order('full_name')
    const { data:b } = await supabase.from('bookings').select('*, clients(full_name, phone)').eq('user_id',user.id).order('booking_date',{ascending:false}).order('booking_time')
    setClients(c||[]); setBookings(b||[]); setLoading(false)
  }
  useEffect(()=>{ load() },[])

  async function addBooking(e) {
    e.preventDefault()
    const { data:{ user } } = await supabase.auth.getUser()
    if (!user) return alert('Login first')
    if (!form.client_id) return alert('Choose client')
    const { error } = await supabase.from('bookings').insert([{
      user_id:user.id, client_id:form.client_id, service:form.service,
      stylist:form.stylist.trim() || null, booking_date:form.booking_date,
      booking_time:form.booking_time, price:Number(form.price)||0,
      notes:form.notes, status:'confirmed'
    }])
    if (error) return alert(error.message)
    setForm({ ...form, notes:'' }); load()
  }

  async function setStatus(b,status) {
    const { error } = await supabase.from('bookings').update({ status }).eq('id',b.id)
    if (error) return alert(error.message)
    load()
  }

  async function deleteBooking(id) {
    if (!confirm('Delete this booking?')) return
    await supabase.from('bookings').delete().eq('id',id); load()
  }

  function sendWhatsApp(b) {
    const phone = (b.clients?.phone||'').replace(/\D/g,'')
    if (!phone) return alert('Client has no phone number')
    const msg = `Hi ${b.clients?.full_name}, reminder from Cutz.\n\nBooking: ${b.service}\nDate: ${b.booking_date}\nTime: ${(b.booking_time||'').slice(0,5)}\nStaff: ${b.stylist||'Any'}\nPrice: Ksh ${(Number(b.price)||0).toLocaleString()}\n\nSee you then!`
    window.open(`https://wa.me/254${phone.slice(-9)}?text=${encodeURIComponent(msg)}`,'_blank')
  }

  const shown = bookings.filter(b=>{
    if (filter==='today' && b.booking_date!==today) return false
    if (filter==='upcoming' && b.booking_date<today) return false
    const q = search.toLowerCase()
    return !q || (b.clients?.full_name||'').toLowerCase().includes(q) || (b.service||'').toLowerCase().includes(q) || (b.stylist||'').toLowerCase().includes(q)
  })

  if (loading) return <div>Loading bookings...</div>
  const input = { width:'100%', padding:'12px', border:'1px solid #e2e8f0', borderRadius:12, fontSize:15, background:'white' }

  return (
    <div>
      <h1 style={{ display:'flex', gap:10, alignItems:'center' }}><CalendarDays color="#22c55e"/> Bookings</h1>

      <form onSubmit={addBooking} className="card" style={{ display:'flex', flexDirection:'column', gap:10 }}>
        <select style={input} value={form.client_id} onChange={e=>setForm({...form,client_id:e.target.value})} required>
          <option value="">Select Client</option>
          {clients.map(c=><option key={c.id} value={c.id}>{c.full_name} - {c.phone||''}</option>)}
        </select>
        {clients.length===0 && <p style={{color:'#15803d',margin:0,fontSize:14}}>No clients yet. Add client first in Clients page.</p>}

        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <select style={{...input,flex:1,minWidth:160}} value={form.service} onChange={e=>{
            const s = SERVICES.find(x=>x[0]===e.target.value)
            setForm({...form,service:e.target.value,price:s?s[1]:form.price})
          }}>
            {SERVICES.map(([name,price])=><option key={name} value={name}>{name} - Ksh {price}</option>)}
          </select>
          <input style={{...input,flex:1,minWidth:160}} placeholder="Staff / Barber / Stylist name" value={form.stylist} onChange={e=>setForm({...form,stylist:e.target.value})} />
        </div>

        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <input style={{...input,flex:1}} type="date" value={form.booking_date} onChange={e=>setForm({...form,booking_date:e.target.value})} required />
          <input style={{...input,flex:1}} type="time" value={form.booking_time} onChange={e=>setForm({...form,booking_time:e.target.value})} required />
          <input style={{...input,flex:1}} type="number" placeholder="Price Ksh" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} />
        </div>

        <input style={input} placeholder="Notes (optional)" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} />
        <button type="submit" style={{ padding:13, background:'#111827', color:'white', border:'none', borderRadius:12, fontWeight:900, display:'flex', justifyContent:'center', gap:8, alignItems:'center', cursor:'pointer' }}><Plus size={18}/> Add Booking</button>
      </form>

      <div style={{ display:'flex', gap:8, margin:'16px 0 10px', flexWrap:'wrap' }}>
        {[['today','Today'],['upcoming','Upcoming'],['all','All']].map(([v,l])=>(
          <button key={v} onClick={()=>setFilter(v)} style={{ padding:'9px 16px', borderRadius:999, border:'none', fontWeight:800, cursor:'pointer', background:filter===v?'#22c55e':'#e5e7eb', color:'#111827' }}>{l}</button>
        ))}
      </div>
      <div style={{ position:'relative', marginBottom:12 }}>
        <Search size={18} style={{ position:'absolute', left:12, top:13, color:'#94a3b8' }}/>
        <input style={{...input,paddingLeft:38}} placeholder="Search client, service, staff" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {shown.length===0 && <div className="card">No bookings here.</div>}
      {shown.map(b=>(
        <div key={b.id} className="card">
          <div style={{ display:'flex', justifyContent:'space-between', gap:10 }}>
            <b>{b.clients?.full_name||'Client'}</b><b>Ksh {(Number(b.price)||0).toLocaleString()}</b>
          </div>
          <p style={{ color:'#64748b', margin:'5px 0' }}>{b.service} · {b.stylist||'Unassigned'} · {b.booking_date} {(b.booking_time||'').slice(0,5)}</p>
          {b.notes && <p style={{ margin:'4px 0', fontSize:14 }}>{b.notes}</p>}
          <div style={{ display:'flex', gap:8, marginTop:10, flexWrap:'wrap', alignItems:'center' }}>
            <select value={b.status||'confirmed'} onChange={e=>setStatus(b,e.target.value)} style={{ padding:'9px', borderRadius:10, border:'1px solid #e2e8f0', fontWeight:700 }}>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="done">Done</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button onClick={()=>sendWhatsApp(b)} style={{ padding:'9px 13px', border:'none', borderRadius:10, background:'#25D366', color:'white', fontWeight:800, display:'flex', gap:6, alignItems:'center', cursor:'pointer' }}><MessageCircle size={17}/> WhatsApp</button>
            <button onClick={()=>deleteBooking(b.id)} style={{ padding:'9px 13px', border:'none', borderRadius:10, background:'#fee2e2', color:'#b91c1c', fontWeight:800, display:'flex', gap:6, alignItems:'center', cursor:'pointer' }}><Trash2 size={17}/> Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}

