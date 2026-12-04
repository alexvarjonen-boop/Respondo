// These templates render only complete, bounded source statements supported
// by the grammar below. Everything else uses the normal language path.
export function localizeSimpleEvidence(text, lang) {
  const value = String(text).trim();
  const fixedPrice = /^(.{3,90}?)\s+(?:maksaa|costs|kostar)\s+(\d+(?:[.,]\d{1,2})?)\s*(EUR|SEK|GBP|USD|€|£|\$)\.?$/iu.exec(value);
  if (fixedPrice) {
    const price = fixedPrice[2] + ' ' + fixedPrice[3];
    return { fi:`Ilmoitettu hinta on ${price}.`, sv:`Det angivna priset är ${price}.`, en:`The listed price is ${price}.` }[lang];
  }
  const payment = /^(?:you can pay (?:using|by|with)|voit maksaa|du kan betala med)\s+((?:Visa|Mastercard|American Express|PayPal|Klarna|MobilePay|Apple Pay|Google Pay)(?:(?:, ?| (?:or|and|tai|ja|eller|och) )(?:Visa|Mastercard|American Express|PayPal|Klarna|MobilePay|Apple Pay|Google Pay))*)\.?$/i.exec(value);
  if (payment) {
    const methods = payment[1].split(/, ?| (?:or|and|tai|ja|eller|och) /i).join(', ');
    return { fi:`Maksutavat ovat ${methods}.`, sv:`Betalningsalternativen är ${methods}.`, en:`The accepted payment methods are ${methods}.` }[lang];
  }
  const delivery = /^(?:orders are delivered in|tilaukset toimitetaan|beställningar levereras inom)\s+(\d{1,2})\s+(?:business days?|arkipäivissä?|vardagar)\.?$/i.exec(value);
  if (delivery) {
    const n = Number(delivery[1]);
    return {
      fi:`Tilaukset toimitetaan ${n} arkipäivässä.`,
      sv:`Beställningar levereras inom ${n} ${n === 1 ? 'vardag' : 'vardagar'}.`,
      en:`Orders are delivered in ${n} business ${n === 1 ? 'day' : 'days'}.`,
    }[lang];
  }
  const domestic = /^(?:Kotimaiset tilaukset saapuvat|Domestic orders arrive in)\s+(\d{1,2})[–-](\d{1,2})\s+(?:arkipäivässä|business days)\.?$/i.exec(value);
  if (domestic) {
    const range = domestic[1] + '–' + domestic[2];
    return { fi:`Kotimaiset tilaukset saapuvat ${range} arkipäivässä.`,
      sv:`Inrikes beställningar kommer fram inom ${range} vardagar.`,
      en:`Domestic orders arrive in ${range} business days.` }[lang];
  }
  const returns = /^return within (\d{1,3}) days of purchase\. duties & taxes are non-refundable\.$/i.exec(value);
  if (returns) {
    const n = Number(returns[1]);
    return { fi:`Palauta tuote ${n} päivän kuluessa ostosta. Tulleja ja veroja ei hyvitetä.`,
      sv:`Returnera varan inom ${n} dagar från köpet. Tull och skatt återbetalas inte.`,
      en:value }[lang];
  }
  const warranty = /^(?:our warranty lasts\s+(\d{1,3})\s+months? from purchase|takuu kestää\s+(\d{1,3})\s+kuukautta ostopäivästä|garantin gäller i\s+(\d{1,3})\s+månader från inköpet)\.?$/i.exec(value);
  if (warranty) {
    const n = Number(warranty.slice(1).find(Boolean));
    return {
      fi:`Takuu kestää ${n} kuukautta ostopäivästä.`,
      sv:`Garantin gäller i ${n} ${n === 1 ? 'månad' : 'månader'} från inköpet.`,
      en:`The warranty lasts ${n} ${n === 1 ? 'month' : 'months'} from purchase.`,
    }[lang];
  }
  const hours = /^(?:vi har öppet på vardagar kl\.|open on weekdays(?: from)?|arkisin avoinna klo\.?)\s+([0-2]\d:[0-5]\d)\s*[–-]\s*([0-2]\d:[0-5]\d)\.?$/i.exec(value);
  if (hours) return {
    fi:`Olemme avoinna arkisin klo ${hours[1]}–${hours[2]}.`,
    sv:`Vi har öppet på vardagar kl. ${hours[1]}–${hours[2]}.`,
    en:`We are open on weekdays from ${hours[1]}–${hours[2]}.`,
  }[lang];
  return '';
}
