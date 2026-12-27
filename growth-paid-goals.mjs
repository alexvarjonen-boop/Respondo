// Count distinct live customers on active subscriptions with a positive, paid
// latest invoice and an independently recognized Respondo subscription line.
export const payingGoals=Object.freeze([10,50,100,250,500,1000]);
export async function activePaidCustomers(stripe,history){
 if(!stripe)throw new Error('Stripe unavailable');
 const members=await history(),customers=new Set();
 let after;
 for(let page=0;page<50;page++){
  const result=await stripe.subscriptions.list({status:'active',limit:100,expand:['data.latest_invoice'],...(after?{starting_after:after}:{})});
  for(const s of result.data){
   const customer=typeof s.customer==='string'?s.customer:s.customer?.id;
   const invoice=s.latest_invoice;
   if(s.livemode===true&&s.status==='active'&&invoice?.status==='paid'&&invoice.amount_paid>0&&invoice.paid_out_of_band!==true&&members.get(customer)?.paidSubscriptions?.has(customer+':'+s.id))customers.add(customer);
  }
  if(!result.has_more)return customers.size;
  after=result.data.at(-1)?.id;if(!after)break;
 }
 throw new Error('Incomplete Stripe subscription inventory');
}
