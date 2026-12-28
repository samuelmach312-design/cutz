import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CalendarDays, Bot, CircleUserRound, CreditCard, BarChart3, BadgeDollarSign, Bell, ShieldCheck, FileText, RotateCcw, LogOut, ChevronRight, LayoutGrid } from 'lucide-react'
export default function More(){
  async function logout(){await supabase.auth.signOut();window.location.href='/'}
  const sections=[
    ['Business',[{to:'/bookings',icon:CalendarDays,label:'Bookings'},{to:'/reports',icon:BarChart3,label:'Reports'},{to:'/notifications',icon:Bell,label:'Notifications'},{to:'/ai',icon:Bot,label:'AI Assistant'}]],
    ['Account',[{to:'/profile',icon:CircleUserRound,label:'Profile'},{to:'/pricing',icon:BadgeDollarSign,label:'Pricing'},{to:'/pay',icon:CreditCard,label:'Upgrade / Pay'}]],
    ['Legal',[{to:'/privacy',icon:ShieldCheck,label:'Privacy Policy'},{to:'/terms',icon:FileText,label:'Terms of Service'},{to:'/refund',icon:RotateCcw,label:'Refund Policy'}]],
  ]
  return <div>
    <h1 style={{display:'flex',gap:10,alignItems:'center'}}><LayoutGrid color="#22c55e"/> More</h1>
    {sections.map(([title,links])=><div key={title}>
      <h3 style={{color:'#64748b',margin:'20px 0 10px'}}>{title}</h3>
      <div style={{display:'flex',flexDirection:'column',gap:10}}>
        {links.map(l=>{const Icon=l.icon;return <Link key={l.to} to={l.to} className="card" style={{display:'flex',gap:12,alignItems:'center',textDecoration:'none',color:'#111827',margin:0}}>
          <span style={{background:'#dcfce7',padding:10,borderRadius:12,display:'flex'}}><Icon size={20} color="#15803d"/></span><b>{l.label}</b><ChevronRight style={{marginLeft:'auto',color:'#94a3b8'}}/>
        </Link>})}
      </div>
    </div>)}
    <button onClick={logout} style={{marginTop:22,width:'100%',padding:14,background:'#fee2e2',color:'#b91c1c',border:'none',borderRadius:14,fontWeight:900,display:'flex',justifyContent:'center',gap:8,cursor:'pointer'}}><LogOut size={19}/> Logout</button>
    <div className="card" style={{marginTop:16,textAlign:'center',color:'#64748b',fontSize:13}}>Cutz · WhatsApp 0748440035 · Till 6880156</div>
  </div>
}

