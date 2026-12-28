import { Link } from 'react-router-dom'
import { Check, Crown, Sparkles } from 'lucide-react'
export default function Pricing(){
  const plans=[
    {name:'Free Trial',price:0,icon:Sparkles,features:['Try all features','Bookings and clients','Payments tracking']},
    {name:'Growth',price:500,icon:Check,features:['Up to 3 staff','Bookings, clients, payments','WhatsApp reminders','Reports and commission']},
    {name:'Pro',price:1000,icon:Crown,features:['Unlimited staff','Everything in Growth','Priority WhatsApp support','Best for busy salon + barbershop']},
  ]
  return <div>
    <h1 style={{textAlign:'center'}}>Cutz Pricing</h1>
    <p style={{textAlign:'center',color:'#64748b'}}>Simple monthly pricing for salons and barbershops in Kenya.</p>
    <div style={{display:'flex',gap:16,flexWrap:'wrap',marginTop:20}}>
      {plans.map(p=>{const Icon=p.icon;return <div key={p.name} className="card" style={{flex:1,minWidth:240,border:p.name==='Pro'?'2px solid #22c55e':'1px solid #f1f5f9'}}>
        <Icon color="#22c55e" size={28}/><h2>{p.name}</h2>
        <h1 style={{margin:'8px 0'}}>Ksh {p.price.toLocaleString()}<span style={{fontSize:14,color:'#64748b'}}>/month</span></h1>
        {p.features.map(f=><p key={f} style={{display:'flex',gap:8}}><Check size={18} color="#16a34a"/>{f}</p>)}
        {p.price>0&&<Link to="/pay" style={{display:'block',textAlign:'center',background:'#111827',color:'white',padding:13,borderRadius:12,fontWeight:900,textDecoration:'none',marginTop:14}}>Choose {p.name}</Link>}
      </div>})}
    </div>
    <p style={{textAlign:'center',color:'#64748b',fontSize:14}}>Pay via M-Pesa Till 6880156 · Support WhatsApp 0748440035</p>
  </div>
}

