import { Link, useLocation } from 'react-router-dom'
import { Home, CalendarDays, Users, CreditCard, LayoutGrid } from 'lucide-react'
export default function BottomNav() {
  const loc = useLocation()
  const items = [
    { to:'/', icon:Home, label:'Home' },
    { to:'/bookings', icon:CalendarDays, label:'Bookings' },
    { to:'/clients', icon:Users, label:'Clients' },
    { to:'/payments', icon:CreditCard, label:'Payments' },
    { to:'/more', icon:LayoutGrid, label:'More' },
  ]
  return (
    <nav style={{ position:'fixed', bottom:0, left:0, right:0, background:'#111827', display:'flex', borderTop:'1px solid #1f2937', boxShadow:'0 -4px 24px rgba(0,0,0,.25)', zIndex:100, paddingBottom:'env(safe-area-inset-bottom)' }}>
      {items.map(({to,icon:Icon,label})=>{
        const active = loc.pathname===to
        return <Link key={to} to={to} style={{ flex:1, textAlign:'center', textDecoration:'none', color:active?'#22c55e':'#9ca3af', padding:'9px 0 7px' }}>
          <Icon size={22} style={{ margin:'0 auto' }} strokeWidth={active?2.6:2} />
          <div style={{ fontSize:11, fontWeight:active?800:500, marginTop:2 }}>{label}</div>
        </Link>
      })}
    </nav>
  )
}

