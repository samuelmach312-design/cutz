import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Bell, CalendarDays, Banknote, PartyPopper } from 'lucide-react'
export default function Notifications(){
  const [items,setItems]=useState([])
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser(); if(!user) return
    const {data:bookings}=await supabase.from('bookings').select('*, clients(full_name)').eq('user_id',user.id).order('booking_date',{ascending:false})
    const {data:payments}=await supabase.from('salon_payments').select('*').eq('user_id',user.id)
    const today=new Date().toISOString().slice(0,10); const list=[]
    ;(bookings||[]).filter(b=>b.booking_date===today).forEach(b=>list.push({id:b.id,icon:CalendarDays,text:`Today: ${b.clients?.full_name||'Client'} - ${b.service} at ${(b.booking_time||'').slice(0,5)}`,time:'Today'}))
    const paid=id=>(payments||[]).filter(p=>p.booking_id===id).reduce((s,p)=>s+(Number(p.amount)||0),0)
    ;(bookings||[]).filter(b=>b.status!=='cancelled'&&paid(b.id)<(Number(b.price)||0)).slice(0,5).forEach(b=>list.push({id:'u'+b.id,icon:Banknote,text:`Unpaid: ${b.clients?.full_name||'Client'} - ${b.service} - Balance Ksh ${((Number(b.price)||0)-paid(b.id)).toLocaleString()}`,time:b.booking_date}))
    if(!list.length) list.push({id:'none',icon:PartyPopper,text:'No bookings today and no unpaid balances.',time:'Now'})
    setItems(list)
  })()},[])
  return <div>
    <h1 style={{display:'flex',gap:10,alignItems:'center'}}><Bell color="#22c55e"/> Notifications</h1>
    <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:16}}>
      {items.map(n=>{const Icon=n.icon;return <div key={n.id} className="card" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,margin:0}}>
        <span style={{display:'flex',gap:10,alignItems:'center'}}><Icon color="#22c55e"/>{n.text}</span>
        <span style={{color:'#94a3b8',fontSize:12,whiteSpace:'nowrap'}}>{n.time}</span>
      </div>})}
    </div>
  </div>
}

