// Localized public pricing; direct self-service ordering and optional demo.
export const SEO_PRICING_TIERS=Object.freeze([{name:'Respondo AI',code:'respondo_monthly',monthly:250,yearlyCode:'respondo_yearly',yearlyMonthly:200,yearlyTotal:2400}]);
const data={
fi:['AI-asiakaspalvelu yrityksille','Yksi tilaus. Kaikki ydintoiminnot.','250 €/kk (sis. ALV Suomessa)','Valinnainen käyttöönottopalvelu: 200 € kertamaksu (sis. ALV Suomessa).','Varaa maksuton demo'],
sv:['AI-kundservice för företag','Ett abonnemang. Alla kärnfunktioner.','250 €/mån (inkl. moms i Finland)','Valfri installationstjänst: 200 € engångsavgift (inkl. moms i Finland).','Boka en kostnadsfri demo'],
en:['AI customer service for businesses','One subscription. All core capabilities.','€250/month (includes VAT in Finland)','Optional assisted setup: €200 one-time fee (includes VAT in Finland).','Book a free demo']
};
export function seoPricingMarkup(lang='fi'){
 const L=Object.hasOwn(data,lang)?lang:'fi',d=data[L],annual={fi:'200 €/kk · 2 400 €/vuosi, laskutetaan vuosittain (sis. ALV Suomessa) · Säästä 20 %',sv:'200 €/mån · 2 400 €/år, faktureras årsvis (inkl. moms i Finland) · Spara 20 %',en:'€200/month equivalent · €2,400 billed annually (includes VAT in Finland) · Save 20%'}[L],annualOrder={fi:'Valitse vuositilaus',sv:'Välj årsabonnemang',en:'Choose annual plan'}[L],order={fi:'Kokeile ilmaiseksi',sv:'Prova gratis',en:'Try free'}[L];
 return '<main class="ai-topic-page seo-pricing-page"><section class="seo-landing-hero"><div class="container seo-landing-hero-inner"><h1>'+d[0]+'</h1><p>'+d[1]+'</p></div></section><section class="section ai-topic-body"><div class="container ai-topic-prose"><article class="ai-topic-section seo-pricing-choice"><h2>Respondo AI</h2><p><strong>'+d[2]+'</strong></p><p><strong>'+annual+'</strong></p><p>'+d[3]+'</p><a class="seo-pricing-buy" href="/tilaus?plan=respondo_monthly&amp;lang='+L+'">'+order+' →</a> <a class="seo-pricing-buy" href="/tilaus?plan=respondo_yearly&amp;lang='+L+'">'+annualOrder+' →</a> <a class="seo-pricing-buy" href="/yhteystiedot?intent=demo&amp;lang='+L+'">'+d[4]+' →</a></article></div></section></main>';
}
