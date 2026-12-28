import { Link } from 'react-router-dom'
import { Scissors, CalendarDays, MessageCircle, Bot, Percent, Banknote, Users, Check } from 'lucide-react'
import Footer from '../components/Footer'

export default function Landing(){
  const features=[
    [CalendarDays,'Bookings','Today, upcoming, staff, service and price in one place. No notebook, no lost 【entity-WhatsApp¦canonical_name=WhatsApp】 bookings.'],
    [MessageCircle,'【entity-WhatsApp¦canonical_name=WhatsApp】 Reminders','One tap reminder to client. Fewer no-shows.'],
    [Banknote,'Payments','Record cash or M-Pesa, see unpaid balances instantly.'],
    [Percent,'Staff Commission','Owner sets %. See what each barber or stylist earned.'],
    [Users,'Clients','Visits, last visit, phone and 【entity-WhatsApp¦canonical_name=WhatsApp】 in one tap.'],
    [Bot,'AI Assistant','Ask in English, Kiswahili or Sheng: Nime-make pesa ngapi leo?'],
  ]
  return <div>
    <div style={{minHeight:'88vh',backgroundImage:'linear-gradient(90deg,rgba(0,0,0,.88),rgba(0,0,0,.45)),url(https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1600&auto=format&fit=crop)',backgroundSize:'cover',backgroundPosition:'center',color:'white',display:'flex',alignItems:'center'}}>
      <div style={{maxWidth:1100,margin:'0 auto',padding:'36px 22px',width:'100%'}}>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <span style={{background:'linear-gradient(135deg,#22c55e,#15803d)',color:'#111827',width:48,height:48,borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center'}}><Scissors size={27}/></span>
          <span><b style={{fontSize:24,letterSpacing:1}}>CUTZ</b><br/><span style={{color:'#4ade80',fontSize:13,fontWeight:700}}>Salon & Barbershop</span></span>
        </div>
        <h1 style={{fontSize:'clamp(38px,7vw,64px)',lineHeight:1.05,maxWidth:720,margin:'54px 0 16px'}}>Run your salon or barbershop from your phone.</h1>
        <p style={{fontSize:18,color:'#e5e7eb',maxWidth:620,lineHeight:1.6}}>Bookings, clients, payments, staff commission and reports for Kenyan salons and barbershops.</p>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:26}}>
          <Link to="/login" style={{background:'#22c55e',color:'#111827',padding:'16px 26px',borderRadius:14,fontWeight:900,textDecoration:'none'}}>Start Free Trial</Link>
          <a href="https://wa.me/254748440035?text=Hi,%20I%20want%20Cutz%20for%20my%20salon/barbershop" target="_blank" rel="noreferrer" style={{background:'#25D366',color:'white',padding:'16px 26px',borderRadius:14,fontWeight:900,textDecoration:'none',display:'flex',gap:8,alignItems:'center'}}><MessageCircle size={19}/> 【entity-WhatsApp¦canonical_name=WhatsApp】 0748440035</a>
        </div>
        <p style={{color:'#d1d5db',fontSize:14}}>No card needed · Pay with M-Pesa Till 6880156</p>
      </div>
    </div>

    <div style={{maxWidth:1100,margin:'0 auto',padding:'34px 18px'}}>
      <h2 style={{textAlign:'center',fontSize:30}}>Why Salons & Barbershops Choose Cutz</h2>
      <div style={{display:'flex',gap:16,flexWrap:'wrap',marginTop:20}}>
        {features.map(([Icon,title,text])=><div key={title} className="card" style={{flex:1,minWidth:260}}>
          <Icon color="#22c55e" size={28}/><h3>{title}</h3><p style={{color:'#64748b',lineHeight:1.6}}>{text}</p>
        </div>)}
      </div>

      <div style={{display:'flex',gap:16,flexWrap:'wrap',marginTop:18}}>
        <img src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=900&auto=format&fit=crop" alt="Barbershop" style={{flex:1,minWidth:280,height:260,objectFit:'cover',borderRadius:20}}/>
        <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900&auto=format&fit=crop" alt="Salon" style={{flex:1,minWidth:280,height:260,objectFit:'cover',borderRadius:20}}/>
      </div>

      <h2 style={{textAlign:'center',fontSize:30,marginTop:38}}>Pricing</h2>
      <div style={{display:'flex',gap:16,flexWrap:'wrap'}}>
        {[['Growth',500,'Up to 3 staff'],['Pro',1000,'Unlimited staff']].map(([name,price,note])=>
          <div key={name} className="card" style={{flex:1,minWidth:260,textAlign:'center',border:name==='Pro'?'2px solid #22c55e':'1px solid #f1f5f9'}}>
            <h3>{name}</h3><div style={{fontSize:36,fontWeight:900}}>Ksh {price.toLocaleString()}<span style={{fontSize:14,color:'#64748b'}}>/month</span></div>
            <p style={{color:'#64748b'}}>{note}</p>
            {['Bookings and clients','Payments and unpaid balance','WhatsApp reminders','Reports and commission'].map(f=><p key={f} style={{display:'flex',gap:8,justifyContent:'center'}}><Check size={18} color="#16a34a"/>{f}</p>)}
            <Link to="/login" style={{display:'block',background:'#111827',color:'white',padding:13,borderRadius:12,fontWeight:900,textDecoration:'none',marginTop:12}}>Start {name}</Link>
          </div>)}
      </div>
    </div>
    <Footer/>
  </div>
}

