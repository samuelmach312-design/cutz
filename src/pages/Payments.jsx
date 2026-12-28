import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { CreditCard, Banknote, Wallet, Trash2, Plus } from 'lucide-react'

export default function Payments(){
  const [bookings,setBookings]=useState([]); const [payments,setPayments]=useState([])
  const [form,setForm]=useState({booking_id:'',amount:'',mpesa_code:''})
  const today=new Date().toISOString().slice(0,10)

  async function load(){
    const { data:{ user } }=await supabase.auth.getUser(); if(!user) return
    const { data:b }=await supabase.from('bookings').select('*, clients(full_name,phone)').eq('user_id',user.id).order('booking_date',{ascending:false})
    const { data:p }=await supabase.from('salon_payments').select('*, bookings(service,price,clients(full_name))').eq('user_id',user.id).order('created_at',{ascending:false})
    setBookings(b||[]); setPayments(p||[])
  }
  useEffect(()=>{load()},[])

  const paidFor=id=>payments.filter(p=>p.booking_id===id).reduce((s,p)=>s+(Number(p.amount)||0),0)
  const unpaid=bookings.filter(b=>b.status!=='cancelled' && paidFor(b.id)<(Number(b.price)||0))
  const todayTotal=payments.filter(p=>(p.created_at||'').slice(0,10)===today).reduce((s,p)=>s+(Number(p.amount)||0),0)
  const total=payments.reduce((s,p)=>s+(Number(p.amount)||0),0)
  const unpaidTotal=unpaid.reduce((s,b)=>s+((Number(b.price)||0)-paidFor(b.id)),0)

  async function add(e){
    e.preventDefault()
    const code=form.mpesa_code.trim().toUpperCase()
    if(code && payments.some(p=>(p.mpesa_code||'').toUpperCase()===code)) return alert('That M-Pesa code already recorded')
    const { data:{ user } }=await supabase.auth.getUser()
    const amount=Number(form.amount)||0
    const { error }=await supabase.from('salon_payments').insert([{booking_id:form.booking_id,amount,mpesa_code:code||null,user_id:user.id}])
    if(error) return alert(error.message)
    const b=bookings.find(x=>x.id===form.booking_id)
    if(b && paidFor(b.id)+amount>=(Number(b.price)||0)) await supabase.from('bookings').update({status:'done'}).eq('id',b.id)
    setForm({booking_id:'',amount:'',mpesa_code:''}); load()
  }

  async function del(p){
    if(!confirm('Delete this payment?')) return
    await supabase.from('salon_payments').delete().eq('id',p.id); load()
  }

  const input={flex:1,minWidth:160,padding:12,border:'1px solid #e2e8f0',borderRadius:12,fontSize:15,background:'white'}
  const card={background:'white',padding:18,borderRadius:18,flex:1,minWidth:150,boxShadow:'0 4px 20px rgba(0,0,0,.06)'}

  return <div>
    <h1 style={{display:'flex',gap:10,alignItems:'center'}}><CreditCard color="#22c55e"/> Payments</h1>
    <div style={{display:'flex',gap:14,flexWrap:'wrap',marginBottom:16}}>
      <div style={card}><Banknote color="#16a34a"/><p style={{color:'#64748b',fontWeight:700,margin:'8px 0 4px'}}>Today</p><h2 style={{margin:0,color:'#16a34a'}}>Ksh {todayTotal.toLocaleString()}</h2></div>
      <div style={card}><Wallet color="#111827"/><p style={{color:'#64748b',fontWeight:700,margin:'8px 0 4px'}}>Total Collected</p><h2 style={{margin:0}}>Ksh {total.toLocaleString()}</h2></div>
      <div style={card}><CreditCard color="#dc2626"/><p style={{color:'#64748b',fontWeight:700,margin:'8px 0 4px'}}>Unpaid Balance</p><h2 style={{margin:0,color:'#dc2626'}}>Ksh {unpaidTotal.toLocaleString()}</h2></div>
    </div>

    <form onSubmit={add} className="card" style={{display:'flex',gap:10,flexWrap:'wrap'}}>
      <select style={{...input,minWidth:260}} value={form.booking_id} required onChange={e=>{
        const b=bookings.find(x=>x.id===e.target.value)
        setForm({...form,booking_id:e.target.value,amount:b?Math.max(0,(Number(b.price)||0)-paidFor(b.id)):''})
      }}>
        <option value="">Select Unpaid Booking</option>
        {unpaid.map(b=><option key={b.id} value={b.id}>{b.clients?.full_name} - {b.service} - Balance Ksh {((Number(b.price)||0)-paidFor(b.id)).toLocaleString()}</option>)}
      </select>
      <input style={input} placeholder="Amount Ksh" type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required/>
      <input style={input} placeholder="M-Pesa Code (blank = Cash)" value={form.mpesa_code} onChange={e=>setForm({...form,mpesa_code:e.target.value})}/>
      <button style={{padding:'12px 18px',border:'none',borderRadius:12,background:'#111827',color:'white',fontWeight:900,display:'flex',gap:6,alignItems:'center',cursor:'pointer'}}><Plus size={17}/> Save</button>
    </form>
    {unpaid.length===0 && <p style={{color:'#16a34a',fontWeight:700}}>All bookings paid.</p>}

    <h3 style={{marginTop:20}}>Recent Payments</h3>
    {payments.length===0 && <div className="card">No payments yet.</div>}
    {payments.map(p=><div key={p.id} className="card" style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap',alignItems:'center'}}>
      <span><b>{p.bookings?.clients?.full_name||'Client'}</b> · {p.bookings?.service||''}<br/><span style={{color:'#64748b',fontSize:14}}>{p.mpesa_code||'Cash'} · {new Date(p.created_at).toLocaleString('en-KE')}</span></span>
      <span style={{display:'flex',gap:10,alignItems:'center'}}><b style={{color:'#16a34a'}}>Ksh {(Number(p.amount)||0).toLocaleString()}</b>
      <button onClick={()=>del(p)} style={{border:'none',background:'#fee2e2',color:'#b91c1c',padding:9,borderRadius:10,cursor:'pointer'}}><Trash2 size={16}/></button></span>
    </div>)}
  </div>
}

