export default function Legal({type}){
  const content={
    privacy:{title:'Privacy Policy',body:['Cutz collects account email, client names, phone numbers, bookings and payment records you enter, only to run your salon or barbershop account.','We do not sell your data. Payment codes are used to verify subscription payments.','You can request correction or deletion of your account data via WhatsApp 0748440035 or samuelmach.312@gmail.com.']},
    terms:{title:'Terms of Service',body:['Cutz is provided by Samuel Macharia, Kenya, for salon and barbershop management.','You are responsible for accuracy of client, booking and payment records you enter.','Subscriptions are monthly. Access may be paused if payment is not renewed.','Support: WhatsApp 0748440035, Mon-Sat 8am-8pm.']},
    refund:{title:'Refund Policy',body:['If you paid for Cutz and activation fails, contact us within 7 days for correction or refund review.','Refunds are sent to the M-Pesa number that paid, after verification of the M-Pesa code.','Used subscription periods are not refundable.']}
  }[type]||{title:'Legal',body:[]}
  return <div className="card" style={{maxWidth:760,margin:'0 auto',lineHeight:1.8}}>
    <h1>{content.title}</h1><p style={{color:'#64748b'}}>Cutz · Last updated December 2026</p>
    {content.body.map((p,i)=><p key={i}>{p}</p>)}
  </div>
}
