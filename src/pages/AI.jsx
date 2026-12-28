import { useEffect, useRef, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Bot, Send } from 'lucide-react'

export default function AI(){
  const [bookings,setBookings]=useState([]); const [payments,setPayments]=useState([]); const [clients,setClients]=useState([])
  const [question,setQuestion]=useState(''); const [loading,setLoading]=useState(false)
  const [chat,setChat]=useState([{role:'ai',text:'Sasa! Mimi ni Cutz AI. Uliza kuhusu biashara yako, English, Kiswahili ama Sheng. Eg: Nime-make pesa ngapi leo?'}])
  const bottomRef=useRef(null)
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth'})},[chat,loading])
  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser(); if(!user) return
    const {data:b}=await supabase.from('bookings').select('*, clients(full_name)').eq('user_id',user.id)
    const {data:p}=await supabase.from('salon_payments').select('*').eq('user_id',user.id)
    const {data:c}=await supabase.from('clients').select('id').eq('user_id',user.id)
    setBookings(b||[]); setPayments(p||[]); setClients(c||[])
  })()},[])

  function localAnswer(q){
    const s=q.toLowerCase(); const today=new Date().toISOString().slice(0,10); const month=today.slice(0,7)
    const sum=(arr,f)=>arr.reduce((a,x)=>a+(Number(f(x))||0),0)
    const todaySales=sum(payments.filter(p=>(p.created_at||'').slice(0,10)===today),p=>p.amount)
    const monthSales=sum(payments.filter(p=>(p.created_at||'').startsWith(month)),p=>p.amount)
    const totalSales=sum(payments,p=>p.amount)
    const todayBookings=bookings.filter(b=>b.booking_date===today)
    const paid=id=>sum(payments.filter(p=>p.booking_id===id),p=>p.amount)
    const unpaid=bookings.filter(b=>b.status!=='cancelled'&&paid(b.id)<(Number(b.price)||0))
    const unpaidTotal=sum(unpaid,b=>(Number(b.price)||0)-paid(b.id))
    const group=key=>{const o={};bookings.forEach(b=>{const k=b[key]||'Unassigned';o[k]=(o[k]||0)+(Number(b.price)||0)});return Object.entries(o).sort((a,b)=>b[1]-a[1])}

    if(/(pesa|make|sales|revenue|earned|income)/.test(s)&&/(leo|today)/.test(s)) return `Leo ume-make Ksh ${todaySales.toLocaleString()} kutoka booking ${todayBookings.length}.`
    if(/(pesa|make|sales|revenue|earned)/.test(s)&&/(mwezi|month)/.test(s)) return `Mwezi huu ume-make Ksh ${monthSales.toLocaleString()}.`
    if(/(pesa|make|sales|revenue|total|jumla)/.test(s)) return `Total sales ni Ksh ${totalSales.toLocaleString()}. Leo Ksh ${todaySales.toLocaleString()}, mwezi huu Ksh ${monthSales.toLocaleString()}.`
    if(/booking/.test(s)&&/(leo|today|ngapi|how many)/.test(s)) return `Leo uko na booking ${todayBookings.length}${todayBookings.length?': '+todayBookings.map(b=>`${b.clients?.full_name||'Client'} ${b.service} ${(b.booking_time||'').slice(0,5)}`).join(', '):''}.`
    if(/booking/.test(s)) return `Total bookings ni ${bookings.length}, leo ${todayBookings.length}.`
    if(/(best|top|bora)/.test(s)&&/(stylist|barber|staff|mfanyakazi)/.test(s)){const g=group('stylist');return g.length?`Best staff ni ${g[0][0]}, sales Ksh ${g[0][1].toLocaleString()}.`:'Bado hakuna staff data. Weka staff name kwa booking.'}
    if(/(best|top|bora|popular)/.test(s)&&/(service|huduma)/.test(s)){const g=group('service');return g.length?`Best service ni ${g[0][0]}, sales Ksh ${g[0][1].toLocaleString()}.`:'Bado hakuna booking.'}
    if(/(unpaid|deni|balance|hajalipa|hawajalipa|not paid)/.test(s)) return unpaid.length?`Kuna booking ${unpaid.length} hazijalipwa full, balance Ksh ${unpaidTotal.toLocaleString()}. Angalia Payments page.`:'Hakuna deni. Booking zote zimelipwa.'
    if(/(client|wateja|customers)/.test(s)) return `Uko na client ${clients.length}.`
    if(/(commission|mshahara|salary)/.test(s)){const g=group('stylist');const rate=parseInt(localStorage.getItem('cutz_commission')||'40');return g.length?g.map(([n,v])=>`${n}: Ksh ${Math.round(v*rate/100).toLocaleString()} (${rate}%)`).join('\n'):'Bado hakuna commission data.'}
    if(/^(hi|hello|sasa|niaje|habari)/.test(s)) return 'Sasa! Uliza: Nime-make pesa ngapi leo? / Niko na booking ngapi leo? / Who is my best stylist?'
    return null
  }

  async function askText(userQ){
    if(!userQ.trim()||loading) return
    setChat(prev=>[...prev,{role:'user',text:userQ}]); setQuestion('')
    const local=localAnswer(userQ)
    if(local){ setTimeout(()=>setChat(prev=>[...prev,{role:'ai',text:local}]),150); return }
    setLoading(true)
    try{
      const today=new Date().toISOString().slice(0,10)
      const summary=`Bookings ${bookings.length}, today ${bookings.filter(b=>b.booking_date===today).length}, total sales Ksh ${payments.reduce((s,p)=>s+(Number(p.amount)||0),0)}, clients ${clients.length}`
      const apiKey=import.meta.env.VITE_GEMINI_API_KEY
      if(!apiKey) throw new Error('Gemini key missing')
      const models=['gemini-3.5-flash-lite','gemini-flash-latest','gemini-3.8-flash']
      let data=null
      for(const model of models){
        const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),20000)
        try{
          const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,{
            method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
            body:JSON.stringify({contents:[{parts:[{text:`You are Cutz AI for Kenyan salons and barbershops. Answer in same language as user: English, Kiswahili or Sheng. Short, practical, max 120 words. Data: ${summary}. Question: ${userQ}`}]}],generationConfig:{maxOutputTokens:300,temperature:0.7}})
          })
          data=await res.json()
          if(data?.candidates?.[0]?.content?.parts?.[0]?.text) break
        }catch(e){ data={error:{message:e.message}} }
        clearTimeout(timer)
      }
      const text=data?.candidates?.[0]?.content?.parts?.[0]?.text
      setChat(prev=>[...prev,{role:'ai',text:text||('Gemini error: '+(data?.error?.message||JSON.stringify(data).slice(0,200)))}])
    }catch(err){
      setChat(prev=>[...prev,{role:'ai',text:'AI imechelewa. Jaribu tena, ama uliza pesa/booking/best stylist, hizo najibu instant bila internet ya AI.'}])
    }
    setLoading(false)
  }

  const quick=['Nime-make pesa ngapi leo?','Who is my best stylist?','Niko na booking ngapi leo?','Nani hajalipa?','Nipe advice ya ku-grow biashara yangu']
  return <div>
    <h1 style={{display:'flex',gap:10,alignItems:'center'}}><Bot color="#22c55e"/> Cutz AI</h1>
    <p style={{color:'#64748b',fontSize:14}}>Sheng / Kiswahili / English · Pesa na booking answers ni instant</p>
    <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:16}}>
      {chat.map((m,i)=><div key={i} style={{alignSelf:m.role==='user'?'flex-end':'flex-start',background:m.role==='user'?'#111827':'white',color:m.role==='user'?'white':'#1e293b',padding:'12px 16px',borderRadius:16,maxWidth:'85%',lineHeight:1.5,boxShadow:'0 1px 3px rgba(0,0,0,.08)',whiteSpace:'pre-wrap'}}>{m.text}</div>)}
      {loading&&<div style={{color:'#64748b'}}>AI inafikiria...</div>}
      <div ref={bottomRef}/>
    </div>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'14px 0'}}>
      {quick.map(q=><button key={q} onClick={()=>askText(q)} style={{background:'white',border:'1px solid #e2e8f0',padding:'8px 12px',borderRadius:20,cursor:'pointer',fontSize:13}}>{q}</button>)}
    </div>
    <form onSubmit={e=>{e.preventDefault();askText(question)}} style={{display:'flex',gap:10}}>
      <input style={{flex:1,padding:13,border:'1px solid #e2e8f0',borderRadius:12,fontSize:15}} placeholder="Uliza chochote..." value={question} onChange={e=>setQuestion(e.target.value)} required/>
      <button style={{padding:'13px 18px',border:'none',borderRadius:12,background:'#111827',color:'white',fontWeight:900,display:'flex',gap:7,alignItems:'center',cursor:'pointer'}}><Send size={17}/> Send</button>
    </form>
  </div>
}




