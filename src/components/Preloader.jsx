import { Scissors } from 'lucide-react'
export default function Preloader() {
  return (
    <div style={{ position:'fixed', inset:0, background:'#0a0a0a', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', zIndex:9999 }}>
      <div style={{ width:100, height:100, background:'linear-gradient(135deg,#f59e0b,#b45309)', borderRadius:26, display:'flex', alignItems:'center', justifyContent:'center', color:'#111827', animation:'pulseC 1.2s ease-in-out infinite', boxShadow:'0 0 60px rgba(245,158,11,.45)' }}>
        <Scissors size={54} strokeWidth={2.4} />
      </div>
      <div style={{ color:'white', fontSize:30, fontWeight:900, marginTop:18, letterSpacing:1 }}>CUTZ</div>
      <div style={{ color:'#9ca3af', fontSize:13, marginTop:6 }}>Salon & Barbershop Management</div>
      <style>{`@keyframes pulseC { 0%,100% { transform:scale(1); } 50% { transform:scale(1.07); } }`}</style>
    </div>
  )
}
