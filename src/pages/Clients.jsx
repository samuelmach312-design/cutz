import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Users, Search, MessageCircle, Pencil, Trash2, Plus, X } from 'lucide-react'

export default function Clients() {
  const [clients,setClients]=useState([]); const [bookings,setBookings]=useState([])
  const [search,setSearch]=useState(''); const [editing,setEditing]=useState(null)
  const [form,setForm]=useState({ full_name:'', phone:'' })

  async function load(){
    const { data:{ user } }=await supabase.auth.getUser(); if(!user) return
    const { data:c }=await supabase.from('clients').select('*').eq('user_id',user.id).order('created_at',{ascending:false})
    const { data:b }=await supabase.from('bookings').select('client_id,booking_date,price').eq('user_id',user.id)
    setClients(c||[]); setBookings(b||[])
  }
  useEffect(()=>{load()},[])

  async function save(e){
    e.preventDefault()
    const { data:{ user } }=await supabase.auth.getUser()
    const payload={ full_name:form.full_name.trim(), phone:form.phone.trim() }
    const { error }=editing
      ? await supabase.from('clients').update(payload).eq('id',editing)
      : await supabase.from('clients').insert([{...payload,user_id:user.id}])
    if(error) return alert(error.message)
    setForm({full_name:'',phone:''}); setEditing(null); load()
  }

  async function del(id,name){
    if(!confirm(`Delete client ${name} and all their bookings and payments?`)) return
    const { data:bks }=await supabase.from('bookings').select('id').eq('client_id',id)
    const ids=(bks||[]).map(b=>b.id)
    if(ids.length) await supabase.from('salon_payments').delete().in('booking_id',ids)
    await supabase.from('bookings').delete().eq('client_id',id)
    await supabase.from('clients').delete().eq('id',id); load()
  }

  function whatsapp(c){
    const phone=(c.phone||'').replace(/\D/g,'')
    if(!phone) return alert('No phone number')
    window.open(`https://wa.me/254${phone.slice(-9)}?text=${encodeURIComponent(`Hi ${c.full_name}, from Cutz.`)}`,'_blank')
  }

  const filtered=clients.filter(c=>(c.full_name||'').toLowerCase().includes(search.toLowerCase())||(c.phone||'').includes(search))
  const input={flex:1,minWidth:170,padding:12,border:'1px solid #e2e8f0',borderRadius:12,fontSize:15}
  const btn={padding:'9px 13px',border:'none',borderRadius:10,fontWeight:800,display:'flex',gap:6,alignItems:'center',cursor:'pointer'}

  return <div>
    <h1 style={{display:'flex',gap:10,alignItems:'center'}}><Users color="#22c55e"/> Clients</h1>
    <form onSubmit={save} className="card" style={{display:'flex',gap:10,flexWrap:'wrap'}}>
      <input style={input} placeholder="Full Name" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} required/>
      <input style={input} placeholder="Phone 0712345678" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} required/>
      <button style={{...btn,background:'#111827',color:'white',padding:'12px 18px'}}>{editing?<><Pencil size={17}/> Save</>:<><Plus size={17}/> Add Client</>}</button>
      {editing && <button type="button" onClick={()=>{setEditing(null);setForm({full_name:'',phone:''})}} style={{...btn,background:'#e5e7eb'}}><X size={17}/> Cancel</button>}
    </form>

    <div style={{position:'relative',margin:'14px 0'}}>
      <Search size={18} style={{position:'absolute',left:12,top:13,color:'#94a3b8'}}/>
      <input style={{...input,width:'100%',paddingLeft:38}} placeholder="Search name or phone" value={search} onChange={e=>setSearch(e.target.value)}/>
    </div>
    <h3>All Clients ({filtered.length})</h3>
    {filtered.length===0 && <div className="card">No clients found.</div>}
    {filtered.map(c=>{
      const mine=bookings.filter(b=>b.client_id===c.id)
      const last=mine.map(b=>b.booking_date).sort().pop()
      return <div key={c.id} className="card" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}>
        <div><b>{c.full_name}</b><div style={{color:'#64748b',fontSize:14}}>{c.phone} · {mine.length} visits{last?` · Last ${last}`:''}</div></div>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
          <button onClick={()=>whatsapp(c)} style={{...btn,background:'#25D366',color:'white'}}><MessageCircle size={16}/> WhatsApp</button>
          <button onClick={()=>{setEditing(c.id);setForm({full_name:c.full_name||'',phone:c.phone||''});window.scrollTo({top:0,behavior:'smooth'})}} style={{...btn,background:'#dcfce7',color:'#166534'}}><Pencil size={16}/> Edit</button>
          <button onClick={()=>del(c.id,c.full_name)} style={{...btn,background:'#fee2e2',color:'#b91c1c'}}><Trash2 size={16}/> Delete</button>
        </div>
      </div>
    })}
  </div>
}

