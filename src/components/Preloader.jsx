export default function Preloader() {
  return (
    <div style={{ position:'fixed', inset:0, background:'#050505', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', zIndex:9999 }}>
      <img src="/logo.png" alt="Cutz" style={{ width:190, height:190, objectFit:'contain', animation:'pulseCutz 1.2s ease-in-out infinite', filter:'drop-shadow(0 0 28px rgba(34,197,94,.75))' }} />
      <div style={{ color:'#d1d5db', fontSize:13, marginTop:14, letterSpacing:2, fontWeight:700 }}>SALON & BARBERSHOP</div>
      <style>{`@keyframes pulseCutz { 0%,100% { transform:scale(1); } 50% { transform:scale(1.06); } }`}</style>
    </div>
  )
}
