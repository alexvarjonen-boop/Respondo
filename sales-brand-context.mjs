import {withLeadActor} from './sales-leads.mjs';

export const HOUSE_STYLE_RULES = "Style rules: sentence case only, no all caps, no emojis, no exclamation marks, no hype words, no gradients of enthusiasm. Direct, specific, human. Short sentences. Never start with 'I hope this finds you well'.";
const FALLBACK = 'No agency profile filled in yet. Write in a calm, direct, professional voice.';
const STORY_HEADER = 'Story bank (use one only if it genuinely fits, and name which one you used):';
const FIELDS = Object.freeze([
 ['agency_name','Agency'],['owner_name','Owner'],['niche','Niche served'],['main_offer','Main offer'],
 ['mission','Mission'],['dream_client','Dream client'],['brand_enemy','What we stand against'],['tone_description','Tone']
].map(Object.freeze));
const hasText = value => typeof value==='string' && value.trim().length>0;
const oneLine = value => hasText(value)?value.trim().replace(/[\r\n\u2028\u2029]+/g,' '):'';

export function assembleBrandContext(profile,stories=[]){
 const lines=[];
 for(const [field,label] of FIELDS){
  if(hasText(profile?.[field]))lines.push(label+': '+oneLine(profile[field]));
 }
 // Writing samples retain their original punctuation and line breaks.
 if(hasText(profile?.voice_samples))lines.push('Voice samples (match this style closely):\n'+profile.voice_samples);
 const pillars=Array.isArray(profile?.pillars)?profile.pillars.filter(p=>hasText(p?.name)||hasText(p?.description)):[];
 if(pillars.length)lines.push('Content pillars: '+pillars.map(p=>oneLine(p.name)+' — '+oneLine(p.description)).join('; '));
 let context=lines.length?lines.join('\n'):FALLBACK;
 const recent=(Array.isArray(stories)?stories:[]).slice(0,20);
 if(recent.length){
  context+='\n\n'+STORY_HEADER+'\n'+recent.map(s=>'['+oneLine(s.title)+']'+(hasText(s.text)?' '+oneLine(s.text):'')).join('\n');
 }
 return context;
}

// Server-only context loader. Callers must pass the authenticated Sales actor.
// Even an admin receives only their own profile and story bank, not another
// seller's private writing samples. No data is sent to an AI by this function.
export async function buildBrandContext(pool,sales){
 return withLeadActor(pool,sales,async(c,who)=>{
  const profile=(await c.query('SELECT * FROM respondo_crm.brand_profiles WHERE created_by=$1 ORDER BY updated_at DESC,id LIMIT 1',[who.id])).rows[0]??null;
  const stories=(await c.query('SELECT id,title,text FROM respondo_crm.stories WHERE created_by=$1 ORDER BY updated_at DESC,id LIMIT 20',[who.id])).rows;
  return {profile,context:assembleBrandContext(profile,stories),storyTitles:stories.map(s=>oneLine(s.title)).filter(Boolean)};
 });
}
