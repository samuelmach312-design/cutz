import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CalendarDays, Banknote, Wallet, Clock, Scissors, Percent, Plus } from 'lucide-react'

export default function Dashboard() {
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState([])
  const [allBookings, setAllBookings] = useState([])
  const [commissionRate, setCommissionRate] = useState(() => parseInt(localStorage.getItem('cutz_commission') || '40'))
  const today = new Date().toISOString().slice(0, 10)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: b } = await supabase.from('bookings').select('*, clients(full_name, phone)').eq('user_id', user.id).eq('booking_date', today).order('booking_time')
      const { data: ab } = await supabase.from('bookings').select('*').eq('user_id', user.id)
      const { data: p } = await supabase.from('salon_payments').select('*').eq('user_id', user.id)
      setBookings(b || []); setAllBookings(ab || []); setPayments(p || [])
    }
    load()
  }, [])

  function changeRate(v) {
    const n = Math.min(100, Math.max(0, parseInt(v) || 0))
    setCommissionRate(n); localStorage.setItem('cutz_commission', String(n))
  }

  const todaySales = payments.filter(p => (p.created_at || '').slice(0,10) === today).reduce((s,p)=>s+(Number(p.amount)||0),0)
  const totalSales = payments.reduce((s,p)=>s+(Number(p.amount)||0),0)
  const expectedToday = bookings.reduce((s,b)=>s+(Number(b.price)||0),0)
  const byStylist = {}
  allBookings.forEach(b => {
    const name = b.stylist || 'Unassigned'
    if (!byStylist[name]) byStylist[name] = { sales:0, jobs:0 }
    byStylist[name].sales += Number(b.price)||0; byStylist[name].jobs += 1
  })

  const card = { background:'white', padding:18, borderRadius:18, flex:1, minWidth:150, boxShadow:'0 4px 20px rgba(0,0,0,.06)', border:'1px solid #f1f5f9' }
  const label = { color:'#64748b', fontSize:13, fontWeight:700, margin:'8px 0 4px' }

  return (
    <div>
      <div style={{ borderRadius:22, overflow:'hidden', position:'relative', minHeight:170, backgroundImage:'linear-gradient(90deg,rgba(0,0,0,.82),rgba(0,0,0,.35)),url(https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&auto=format&fit=crop)', backgroundSize:'cover', backgroundPosition:'center', color:'white', padding:24, display:'flex', flexDirection:'column', justifyContent:'flex-end' }}>
        <div style={{ fontSize:13, color:'#4ade80', fontWeight:800, letterSpacing:1 }}>CUTZ DASHBOARD</div>
        <h1 style={{ margin:'4px 0', fontSize:30 }}>Today at your shop</h1>
        <div style={{ color:'#e5e7eb', fontSize:14 }}>{new Date().toLocaleDateString('en-KE',{ weekday:'long', day:'numeric', month:'long', year:'numeric' })}</div>
        <Link to="/bookings" style={{ marginTop:14, alignSelf:'flex-start', background:'#22c55e', color:'#111827', padding:'10px 16px', borderRadius:12, fontWeight:900, textDecoration:'none', display:'flex', gap:6, alignItems:'center' }}><Plus size={18}/> New Booking</Link>
      </div>

      <div style={{ display:'flex', gap:14, margin:'16px 0', flexWrap:'wrap' }}>
        <div style={card}><CalendarDays color="#22c55e"/><p style={label}>Today's Bookings</p><h2 style={{margin:0}}>{bookings.length}</h2></div>
        <div style={card}><Banknote color="#16a34a"/><p style={label}>Sales Today</p><h2 style={{margin:0,color:'#16a34a'}}>Ksh {todaySales.toLocaleString()}</h2></div>
        <div style={card}><Clock color="#2563eb"/><p style={label}>Expected Today</p><h2 style={{margin:0}}>Ksh {expectedToday.toLocaleString()}</h2></div>
        <div style={card}><Wallet color="#111827"/><p style={label}>Total Sales</p><h2 style={{margin:0}}>Ksh {totalSales.toLocaleString()}</h2></div>
      </div>

      <div className="card" style={{ display:'flex', alignItems:'center', gap:12, flexWrap:'wrap' }}>
        <Percent color="#22c55e"/>
        <h3 style={{ margin:0 }}>Staff Commission</h3>
        <input type="number" min="0" max="100" value={commissionRate} onChange={e=>changeRate(e.target.value)} style={{ width:72, padding:'8px 10px', border:'1px solid #e2e8f0', borderRadius:10, fontWeight:800, textAlign:'center' }}/>
        <b>%</b><span style={{ fontSize:13, color:'#64748b' }}>of each staff member's sales, saved automatically</span>
      </div>

      {Object.entries(byStylist).map(([name,d]) => (
        <div key={name} className="card" style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
          <span><b>{name}</b> · {d.jobs} jobs · Sales Ksh {d.sales.toLocaleString()}</span>
          <span style={{ color:'#16a34a', fontWeight:800 }}>Commission: Ksh {Math.round(d.sales*commissionRate/100).toLocaleString()}</span>
        </div>
      ))}

      <h3 style={{ marginTop:22, display:'flex', gap:8, alignItems:'center' }}><Scissors size={20}/> Today's Bookings</h3>
      {bookings.length===0 && <div className="card">No bookings today yet. Tap New Booking above.</div>}
      {bookings.map(b => (
        <div key={b.id} className="card" style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
          <span><b>{b.clients?.full_name || 'Client'}</b><br/><span style={{color:'#64748b'}}>{b.service} · {b.stylist || 'Unassigned'} · {(b.booking_time||'').slice(0,5)}</span></span>
          <b>Ksh {(Number(b.price)||0).toLocaleString()}</b>
        </div>
      ))}
    </div>
  )
}

