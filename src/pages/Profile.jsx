import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CircleUserRound, Users, CalendarDays, Banknote, Mail, MessageCircle, CreditCard, LogOut, Pencil, Save } from 'lucide-react'
export default function Profile(){
  const [user,setUser]=useState(null); const [stats,setStats]=useState({clients:0,bookings:0,sales:0})
  const [editing,setEditing]=useState(false)
  const [form,setForm]=useState({business:'',owner:'',phone:'',location:'',type:'Salon & Barbershop'})
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser(); setUser(user); if(!user) return
    const m=user.user_metadata||{}
    setForm({business:m.business||'',owner:m.owner||'',phone:m.phone||'',location:m.location||'',type:m.type||'Salon & Barbershop'})
    const {data:c}=await supabase.from('clients').select('id').eq('user_id',user.id)
    const {data:b}=await supabase.from('bookings').select('id').eq('user_id',user.id)
    const {data:p}=await supabase.from('salon_payments').select('amount').eq('user_id',user.id)
    setStats({clients:(c||[]).length,bookings:(b||[]).length,sales:(p||[]).reduce((s,x)=>s+(Number(x.amount)||0),0)})
  })()},[])
  async function save(){
    const {data,error}=await supabase.auth.updateUser({data:form})
    if(error) return alert(error.message)
    setUser(data.user); setEditing(false); alert('Profile saved')
  }
  async function logout(){await supabase.auth.signOut();window.location.href='/'}
  const input={width:'100%',padding:12,border:'1px solid #e2e8f0',borderRadius:12,marginTop:6}
  const initial=(form.business||user?.email||'C').slice(0,1).toUpperCase()
  return <div>
    <h1 style={{display:'flex',gap:10,alignItems:'center'}}><CircleUserRound color="#22c55e"/> Profile</h1>
    <div className="card" style={{textAlign:'center'}}>
      <div style={{width:84,height:84,background:'linear-gradient(135deg,#22c55e,#15803d)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36,color:'#111827',margin:'0 auto 12px',fontWeight:900}}>{initial}</div>
      <h2 style={{margin:0}}>{form.business||'Your Business'}</h2>
      <p style={{color:'#64748b'}}>{form.type} · Cutz</p>
      <p>{user?.email}</p>
    </div>
    <div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
      <div className="card" style={{flex:1,minWidth:140}}><Users color="#22c55e"/><p style={{color:'#64748b',fontWeight:700}}>Clients</p><h2 style={{margin:0}}>{stats.clients}</h2></div>
      <div className="card" style={{flex:1,minWidth:140}}><CalendarDays color="#2563eb"/><p style={{color:'#64748b',fontWeight:700}}>Bookings</p><h2 style={{margin:0}}>{stats.bookings}</h2></div>
      <div className="card" style={{flex:1,minWidth:140}}><Banknote color="#16a34a"/><p style={{color:'#64748b',fontWeight:700}}>Sales</p><h2 style={{margin:0}}>Ksh {stats.sales.toLocaleString()}</h2></div>
    </div>

    {!editing && <div className="card" style={{lineHeight:2}}>
      <div><b>Owner:</b> {form.owner||'Not set'}</div>
      <div><b>Phone:</b> {form.phone||'Not set'}</div>
      <div><b>Location:</b> {form.location||'Not set'}</div>
      <div><b>Joined:</b> {user?.created_at?.slice(0,10)}</div>
      <button onClick={()=>setEditing(true)} style={{marginTop:10,padding:'11px 16px',border:'none',borderRadius:12,background:'#111827',color:'white',fontWeight:900,display:'flex',gap:8,cursor:'pointer'}}><Pencil size={17}/> Edit Profile</button>
    </div>}

    {editing && <div className="card" style={{display:'flex',flexDirection:'column',gap:12}}>
      <label>Business Name<input style={input} value={form.business} onChange={e=>setForm({...form,business:e.target.value})} placeholder="e.g. Fresh Cutz Barbershop"/></label>
      <label>Owner Name<input style={input} value={form.owner} onChange={e=>setForm({...form,owner:e.target.value})}/></label>
      <label>Phone / WhatsApp<input style={input} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="0712345678"/></label>
      <label>Location<input style={input} value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Town, County"/></label>
      <label>Business Type<select style={input} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
        <option>Salon</option><option>Barbershop</option><option>Salon & Barbershop</option><option>Nail Spa</option>
      </select></label>
      <button onClick={save} style={{padding:13,border:'none',borderRadius:12,background:'#16a34a',color:'white',fontWeight:900,display:'flex',justifyContent:'center',gap:8,cursor:'pointer'}}><Save size={18}/> Save Profile</button>
    </div>}

    <div className="card" style={{lineHeight:2.1}}>
      <div style={{display:'flex',gap:10,alignItems:'center'}}><Mail size={18}/> {user?.email}</div>
      <div style={{display:'flex',gap:10,alignItems:'center'}}><MessageCircle size={18}/> Support: 0748440035</div>
      <div style={{display:'flex',gap:10,alignItems:'center'}}><CreditCard size={18}/> M-Pesa Till: 6880156</div>
      <Link to="/pricing" style={{fontWeight:900,color:'#15803d'}}>View Pricing</Link>
    </div>
    <button onClick={logout} style={{marginTop:16,width:'100%',padding:14,background:'#ef4444',color:'white',border:'none',borderRadius:12,fontWeight:900,display:'flex',justifyContent:'center',gap:8,cursor:'pointer'}}><LogOut size={18}/> Logout</button>
  </div>
}

