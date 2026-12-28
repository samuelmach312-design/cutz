import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { CreditCard, Copy, Check, MessageCircle } from 'lucide-react'
export default function Pay(){
  const [plan,setPlan]=useState('Growth'); const [code,setCode]=useState(''); const [copied,setCopied]=useState(false)
  const plans={Growth:500,Pro:1000}
  async function submit(e){
    e.preventDefault()
    const clean=code.trim().toUpperCase()
    const {data:{user}}=await supabase.auth.getUser()
    const {data:old}=await supabase.from('subscriptions').select('id').eq('mpesa_code',clean)
    if(old&&old.length) return alert('That M-Pesa code already submitted')
    const {error}=await supabase.from('subscriptions').insert([{user_id:user.id,plan,status:'pending',mpesa_code:clean}])
    if(error) return alert(error.message)
    const msg=`Hi, I have paid for Cutz ${plan} Ksh ${plans[plan]}. M-Pesa code: ${clean}. Email: ${user.email}. Please activate.`
    window.open(`https://wa.me/254748440035?text=${encodeURIComponent(msg)}`,'_blank')
    alert('Submitted. Activation within 1 hour, Mon-Sat 8am-8pm.')
  }
  const input={width:'100%',padding:13,border:'1px solid #e2e8f0',borderRadius:12,fontSize:15,background:'white'}
  return <div className="card" style={{maxWidth:540,margin:'0 auto'}}>
    <h1 style={{display:'flex',gap:10,alignItems:'center'}}><CreditCard color="#22c55e"/> Upgrade / Pay</h1>
    <div style={{display:'flex',gap:10,margin:'14px 0'}}>
      {Object.entries(plans).map(([n,p])=><button key={n} onClick={()=>setPlan(n)} style={{flex:1,padding:16,borderRadius:16,cursor:'pointer',border:plan===n?'2px solid #22c55e':'1px solid #e2e8f0',background:plan===n?'#f0fdf4':'white',fontWeight:900}}>{n}<br/><span style={{fontSize:20}}>Ksh {p.toLocaleString()}</span><br/><span style={{color:'#64748b',fontSize:13}}>/month</span></button>)}
    </div>
    <div style={{background:'#111827',color:'white',padding:18,borderRadius:16,textAlign:'center'}}>
      <div style={{color:'#4ade80',fontWeight:800,fontSize:13}}>M-PESA BUY GOODS TILL</div>
      <div style={{fontSize:34,fontWeight:900,letterSpacing:2}}>6880156</div>
      <div>Amount: <b>Ksh {plans[plan].toLocaleString()}</b></div>
      <button onClick={()=>{navigator.clipboard.writeText('6880156');setCopied(true)}} style={{marginTop:12,padding:'10px 16px',border:'none',borderRadius:10,background:'#22c55e',fontWeight:900,display:'inline-flex',gap:7,cursor:'pointer'}}>{copied?<Check size={17}/>:<Copy size={17}/>} {copied?'Copied':'Copy Till'}</button>
    </div>
    <form onSubmit={submit} style={{display:'flex',flexDirection:'column',gap:10,marginTop:14}}>
      <input style={input} placeholder="M-Pesa Code e.g. QK12345678" value={code} onChange={e=>setCode(e.target.value)} required/>
      <button style={{padding:14,border:'none',borderRadius:12,background:'#16a34a',color:'white',fontWeight:900,display:'flex',justifyContent:'center',gap:8,cursor:'pointer'}}><MessageCircle size={18}/> I Have Paid</button>
    </form>
    <p style={{fontSize:13,color:'#64748b'}}>Activation within 1 hour, Mon-Sat 8am-8pm. Keep your M-Pesa message.</p>
  </div>
}

