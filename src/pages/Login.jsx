import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { Scissors, Mail, Lock } from 'lucide-react'
export default function Login(){
  const [isSignup,setIsSignup]=useState(false)
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [loading,setLoading]=useState(false)
  async function submit(e){
    e.preventDefault(); setLoading(true)
    const {error}=isSignup
      ? await supabase.auth.signUp({email,password})
      : await supabase.auth.signInWithPassword({email,password})
    setLoading(false)
    if(error) return alert(error.message)
    if(isSignup) alert('Account created. Login now.')
    else window.location.href='/'
  }
  const input={width:'100%',padding:'13px 13px 13px 42px',border:'1px solid #e2e8f0',borderRadius:12,fontSize:15}
  return <div style={{minHeight:'100vh',backgroundImage:'linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.72)),url(https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1400&auto=format&fit=crop)',backgroundSize:'cover',backgroundPosition:'center',display:'flex',alignItems:'center',justifyContent:'center',padding:18}}>
    <form onSubmit={submit} style={{background:'white',width:'100%',maxWidth:430,borderRadius:24,padding:28,boxShadow:'0 24px 60px rgba(0,0,0,.35)'}}>
      <div style={{textAlign:'center'}}>
        <span style={{background:'linear-gradient(135deg,#22c55e,#15803d)',color:'#111827',width:64,height:64,borderRadius:18,display:'inline-flex',alignItems:'center',justifyContent:'center'}}><Scissors size={34}/></span>
        <h1 style={{margin:'14px 0 4px'}}>CUTZ</h1>
        <p style={{color:'#64748b',margin:0}}>{isSignup?'Create your business account':'Login to your salon / barbershop'}</p>
      </div>
      <div style={{position:'relative',marginTop:22}}><Mail size={18} style={{position:'absolute',left:13,top:14,color:'#94a3b8'}}/>
        <input style={input} type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/></div>
      <div style={{position:'relative',marginTop:12}}><Lock size={18} style={{position:'absolute',left:13,top:14,color:'#94a3b8'}}/>
        <input style={input} type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required/></div>
      <button disabled={loading} style={{width:'100%',marginTop:16,padding:14,border:'none',borderRadius:12,background:'#111827',color:'white',fontWeight:900,cursor:'pointer'}}>{loading?'Please wait...':isSignup?'Create Account':'Login'}</button>
      <p style={{textAlign:'center',color:'#64748b',fontSize:14}}>
        {isSignup?'Already have account? ':'New to Cutz? '}
        <button type="button" onClick={()=>setIsSignup(!isSignup)} style={{border:'none',background:'none',color:'#15803d',fontWeight:900,cursor:'pointer'}}>{isSignup?'Login':'Create account'}</button>
      </p>
      <p style={{textAlign:'center'}}><Link to="/" style={{color:'#64748b',fontSize:14}}>Back to home</Link></p>
    </form>
  </div>
}

