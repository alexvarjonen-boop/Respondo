// Reusable, dark Respondo AI transactional email shell. Keep email-client-safe table markup.
export const RESPONDO_BRAND_LINE = 'RESPONDO AI - Älykkäämpää asiakaspalvelua';
export function brandedEmailHtml({language='fi',eyebrow='',title='',content=''}) {
  const lang=['fi','sv','en'].includes(language)?language:'fi';
  const esc=(v)=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const footerBrandLine=lang==='sv'?'RESPONDO AI - Smartare kundservice'
    :lang==='en'?'RESPONDO AI - Smarter customer service'
    :RESPONDO_BRAND_LINE;
  const origin='https://respondoai.fi';
  const footerItems=[
    ['/',lang==='sv'?'Webbplats':lang==='en'?'Website':'Verkkosivut'],
    ['/tietosuoja',lang==='sv'?'Integritet':lang==='en'?'Privacy':'Tietosuoja'],
    ['/kayttoehdot',lang==='sv'?'Villkor':lang==='en'?'Terms':'Käyttöehdot'],
    ['/yhteystiedot',lang==='sv'?'Kontakt':lang==='en'?'Contact':'Yhteystiedot'],
    ['/trust','Trust Center'],['/status','Status']
  ];
  const footerLinks=footerItems.map(([route,label])=>`<a href="${esc(origin+route)}" style="display:inline-block;color:#bcbcbc;text-decoration:underline;font-size:12px;line-height:26px;margin:0 8px 0 0">${esc(label)}</a>`).join(' ');
  const disclaimer=lang==='sv'?'Detta är ett automatiskt servicemeddelande från Respondo AI.':lang==='en'?'This is an automated service message from Respondo AI.':'Tämä on Respondo AI:n automaattinen palveluviesti.';
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${esc(title)}</title><style>html,body{margin:0!important;padding:0!important;background-color:#000000;background-image:linear-gradient(#000000,#000000)!important}a{color:#eeeeee} u + .mail-body .gmail-screen{background:#000;mix-blend-mode:screen} u + .mail-body .gmail-difference{background:#000;mix-blend-mode:difference} @media only screen and (max-width:600px){.mail-outer{padding:20px 12px!important}.mail-main{padding:26px 23px 28px!important}.mail-header{padding:22px 23px!important}.mail-footer{padding:22px 23px!important}.mail-title{font-size:27px!important;line-height:1.21!important}.mail-logo{width:38px!important;height:38px!important}}</style></head><body class="mail-body" bgcolor="#000000" style="margin:0;padding:0;background-color:#000000;background-image:linear-gradient(#000000,#000000);color:#f5f5f5;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%">
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#000000" style="border-spacing:0;background-color:#000000;background-image:linear-gradient(#000000,#000000)"><tr><td class="mail-outer" align="center" style="padding:36px 16px 46px;background-color:#000000;background-image:linear-gradient(#000000,#000000)">
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#0a0a0a" style="max-width:600px;border-spacing:0;background-color:#0a0a0a;background-image:linear-gradient(#0a0a0a,#0a0a0a);border:1px solid #303030;border-radius:20px">
<tr><td class="mail-header" bgcolor="#0a0a0a" style="padding:25px 32px;border-bottom:1px solid #292929;background-color:#0a0a0a;background-image:linear-gradient(#0a0a0a,#0a0a0a)"><table role="presentation" border="0" cellpadding="0" cellspacing="0"><tr><td style="padding:0;vertical-align:middle"><img class="mail-logo" src="${origin}/respondo-email-arrow-20261012-2fe95894.png" alt="" width="44" height="44" style="display:block;width:44px;height:44px;border:0;border-radius:11px"></td><td style="padding:0 0 0 13px;vertical-align:middle;font-size:19px;font-weight:700;letter-spacing:0.2px;color:#ffffff"><div class="gmail-screen"><div class="gmail-difference">RESPONDO AI</div></div></td></tr></table></td></tr>
<tr><td class="mail-main" bgcolor="#0a0a0a" style="padding:44px 38px 44px;background-color:#0a0a0a;background-image:linear-gradient(#0a0a0a,#0a0a0a)">
<div class="gmail-screen"><div class="gmail-difference">
${eyebrow?`<div style="font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#b3b3b3;margin:0 0 20px">${esc(eyebrow)}</div>`:''}
<h1 class="mail-title" style="font-size:34px;line-height:1.18;letter-spacing:-1.1px;margin:0 0 25px;font-weight:700;color:#ffffff">${esc(title)}</h1>${content}</div></div></td></tr>
<tr><td class="mail-footer" bgcolor="#080808" style="padding:23px 34px 28px;border-top:1px solid #292929;background-color:#080808;background-image:linear-gradient(#080808,#080808);color:#aaaaaa;font-size:12px;line-height:1.7">
<div class="gmail-screen"><div class="gmail-difference"><div style="margin:0 0 11px;color:#ffffff;font-weight:700">${esc(footerBrandLine)}</div>
<div style="margin:0 0 9px">${footerLinks}</div>
<div style="color:#aaaaaa">${esc(disclaimer)}</div><div style="margin:7px 0 0;color:#aaaaaa">© ${new Date().getUTCFullYear()} Respondo AI · <a href="${origin}/" style="color:#bcbcbc;text-decoration:none">respondoai.fi</a></div></div></div>
</td></tr></table></td></tr></table></body></html>`;
}
