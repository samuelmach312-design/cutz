import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { BarChart3, Banknote, CalendarDays, Scissors, Users } from 'lucide-react'
export default function Reports(){
  const [bookings,setBookings]=useState([]); const [payments,setPayments]=useState([])
  const [month,setMonth]=useState(new Date().toISOString().slice(0,7))
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser(); if(!user) return
    const {data:b}=await supabase.from('bookings').select('*').eq('user_id',user.id)
    const {data:p}=await supabase.from('salon_payments').select('*').eq('user_id',user.id)
    setBookings(b||[]); setPayments(p||[])
  })()},[])
  const mb=bookings.filter(b=>(b.booking_date||'').startsWith(month)&&b.status!=='cancelled')
  const mp=payments.filter(p=>(p.created_at||'').startsWith(month))
  const expected=mb.reduce((s,b)=>s+(Number(b.price)||0),0)
  const collected=mp.reduce((s,p)=>s+(Number(p.amount)||0),0)
  const rate=expected?Math.round(collected/expected*100):0
  const group=(key)=>{const o={};mb.forEach(b=>{const k=b[key]||'Unassigned';if(!o[k])o[k]={jobs:0,sales:0};o[k].jobs++;o[k].sales+=Number(b.price)||0});return Object.entries(o).sort((a,b)=>b[1].sales-a[1].sales)}
  const card={background:'white',padding:18,borderRadius:18,flex:1,minWidth:150,boxShadow:'0 4px 20px rgba(0,0,0,.06)'}
  return <div>
    <h1 style={{display:'flex',gap:10,alignItems:'center'}}><BarChart3 color="#22c55e"/> Reports</h1>
    <input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={{padding:12,border:'1px solid #e2e8f0',borderRadius:12,marginBottom:16,fontWeight:700}}/>
    <div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
      <div style={card}><CalendarDays color="#22c55e"/><p style={{color:'#64748b',fontWeight:700}}>Bookings</p><h2 style={{margin:0}}>{mb.length}</h2></div>
      <div style={card}><Scissors color="#2563eb"/><p style={{color:'#64748b',fontWeight:700}}>Expected</p><h2 style={{margin:0}}>Ksh {expected.toLocaleString()}</h2></div>
      <div style={card}><Banknote color="#16a34a"/><p style={{color:'#64748b',fontWeight:700}}>Collected</p><h2 style={{margin:0,color:'#16a34a'}}>Ksh {collected.toLocaleString()}</h2></div>
      <div style={card}><BarChart3 color="#111827"/><p style={{color:'#64748b',fontWeight:700}}>Collection Rate</p><h2 style={{margin:0}}>{rate}%</h2></div>
    </div>
    <h3 style={{marginTop:22}}>Best Services</h3>
    {group('service').length===0&&<div className="card">No bookings this month.</div>}
    {group('service').map(([n,d])=><div key={n} className="card" style={{display:'flex',justifyContent:'space-between'}}><span><b>{n}</b> · {d.jobs} jobs</span><b>Ksh {d.sales.toLocaleString()}</b></div>)}
    <h3 style={{marginTop:22,display:'flex',gap:8,alignItems:'center'}}><Users size={20}/> Staff Performance</h3>
    {group('stylist').map(([n,d])=><div key={n} className="card" style={{display:'flex',justifyContent:'space-between'}}><span><b>{n}</b> · {d.jobs} jobs</span><b>Ksh {d.sales.toLocaleString()}</b></div>)}
  </div>
}

