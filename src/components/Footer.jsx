export default function Footer() {
  return (
    <footer style={{ background:'#0a0a0a', color:'#9ca3af', textAlign:'center', padding:'22px 16px 96px', fontSize:13, lineHeight:1.8 }}>
      <div style={{ color:'white', fontWeight:900, fontSize:17 }}>CUTZ</div>
      <div>Salon & Barbershop Management for Kenya</div>
      <div>WhatsApp 0748440035 · M-Pesa Till 6880156</div>
      <div>© {new Date().getFullYear()} Cutz · Made in Kenya</div>
    </footer>
  )
}
