const icons={clock:'M3 12a9 9 0 1 0 3-6L3 9m0-5v5h5m4-2v6l4 2',help:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9 9a3 3 0 1 1 4 3l-1 2m0 3v.1',search:'M2 10a8 8 0 1 0 16 0 8 8 0 1 0-16 0m14 6 6 6',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',nodes:'M9 5h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 10v3m-6 3v-3h12v3',chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3'}
const icon=k=>'<svg viewBox="0 0 24 24" stroke=currentColor stroke-width=1.7 stroke-linecap=round stroke-linejoin=round fill=none><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.outerHTML=icon(i.dataset.i))
function wave(t){
 const w=innerWidth,c=sky.getContext('2d');sky.width=w*2;sky.height=1060;c.scale(2,2)
 for(let j=0;j<46;j++){
 c.fillStyle='rgba(133,70,99,'+(.12+.6*Math.pow(Math.cos(j*.14),2))+')'
 for(let x=0;x<w;x+=4){
 const a=x/w,b=Math.abs(a-.5)*2,y=324+89*Math.cos(a*7+2.75+j*.036)+j*2.1+45*Math.sin(a*14+j*.052+t*.00045)
 if(b>.38){c.globalAlpha=Math.min(1,(b-.38)*2);c.fillRect(x,y,1.55,1.55)}
 }}
}
wave(0);onresize=()=>wave(0);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{if(!document.hidden&&report.hidden)wave(performance.now())},65)
const samples=[
['Can retrieval reduce AI hallucinations?','layers','Retrieval can improve factuality [1], but adding passages indiscriminately can hurt performance [2]. Even relevant facts can be missed in the middle of a long prompt [3]. Compare selective retrieval with a fixed number of passages on the same questions.',[
['2005.11401','Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks','On generation tasks, retrieval produced more factual language than the authors’ model-only baseline.'],
['2310.11511','Self-RAG','The model learns when to retrieve and how to critique its own responses. Unnecessary passages can introduce noise.'],
['2307.03172','Lost in the Middle','On long-context tasks, answer quality often fell when key information appeared in the middle.']]],
['How do transformers learn language?','nodes','Attention is the shared mechanism [1]. BERT learns from both sides of a masked word [2], while GPT-3 predicts continuations and can use examples inside a prompt [3]. The difference matters when choosing between text understanding and generation.',[
['1706.03762','Attention Is All You Need','The original Transformer replaces recurrent layers with attention in a translation system.'],
['1810.04805','BERT','Masked token prediction lets the encoder use context on both sides of a word.'],
['2005.14165','Language Models are Few-Shot Learners','GPT-3 performs tasks from prompts containing examples without updating weights during evaluation.']]],
['Can you fine-tune an LLM on one GPU?','chip','QLoRA reports a 65B model on one 48 GB GPU [3]. Prefix-tuning [1] and LoRA [2] reduce trainable parameters. QLoRA also reduces the memory needed for frozen weights. Smaller cards still require a separate memory estimate.',[
['2101.00190','Prefix-Tuning','Training updates a small task-specific prefix while leaving model parameters fixed.'],
['2106.09685','LoRA','Trainable low-rank matrices adapt a frozen network instead of updating every weight.'],
['2305.14314','QLoRA','The authors train adapters through a frozen 4-bit model and demonstrate a 65B run on a 48 GB GPU.']]]]
examples.innerHTML=samples.map(([q,k],i)=>'<button class=card onclick="sample('+i+')">'+icon(k)+'<b>'+q+'</b><small>3 papers · arXiv</small></button>').join('')
function sample(i){const [q,k,note,list]=samples[i];show({q,note,mode:'Curated sample',docs:list.map(([id,title,body])=>({title,body,url:'https://arxiv.org/abs/'+id,via:'arXiv · '+id}))})}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const words=s=>[...new Set(s.toLowerCase().match(/[\p{L}\d]+/gu)||[])].filter(x=>x.length>1&&!('what are how why when where can does did do and for the that with this from has have which will into about between their were was using study research there effect effects than these its our such would could should'.split(' ').includes(x)))
const overlap=(a,b)=>a.filter(x=>b.includes(x)).length
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(11000)});if(!r.ok)throw Error(r.status);return r.json()}
const providers={
'Wikipedia':async k=>{
 const data=await get('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=10&prop=extracts&exintro=1&explaintext=1&exlimit=10&gsrsearch='+encodeURIComponent(k.join(' ')))
 return Object.values(data.query?.pages||{}).map(p=>({title:p.title,body:p.extract,url:'https://en.wikipedia.org/?curid='+Number(p.pageid)}))},
'Crossref':async k=>(await get('https://api.crossref.org/works?filter=has-abstract:true&rows=16&query.bibliographic='+encodeURIComponent(k.join(' ')))).message.items.filter(p=>p.DOI).map(p=>({title:p.title?.[0],body:p.abstract,url:'https://doi.org/'+encodeURI(p.DOI),year:p.issued?.['date-parts']?.[0]?.[0]})),
'Europe PMC':async k=>(await get('https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=core&pageSize=12&query='+encodeURIComponent(k.join(' AND ')+' AND HAS_ABSTRACT:Y'))).resultList.result.map(p=>({title:p.title,body:p.abstractText,url:'https://europepmc.org/article/'+encodeURIComponent(p.source)+'/'+encodeURIComponent(p.id),year:p.pubYear}))}
// Personalized TextRank on an undirected sentence similarity graph.
function bestPassages(lines,k){
 const terms=lines.map(words)
 const weights=terms.map((a,i)=>terms.map((b,j)=>i===j?0:overlap(a,b)/Math.sqrt(a.length*b.length||1)))
 const sums=weights.map(row=>row.reduce((a,b)=>a+b,0))
 const prior=terms.map(a=>0.1+overlap(a,k))
 let scores=prior
 for(let pass=0;pass<10;pass++){
  scores=prior.map((v,i)=>.25*v+.75*weights[i].reduce((acc,w,j)=>acc+w*scores[j]/(sums[j]||1),0))
 }
 return lines.map((s,i)=>({s,value:scores[i]+prior[i]})).sort((a,b)=>b.value-a.value).map(x=>x.s)
}
function rank(pool,k,n){
 const out=[],seen=new Set()
 for(const d of pool){
 const title=clean(d.title),key=title.toLowerCase().replace(/\W/g,'')
 if(!key||seen.has(key))continue
 let lines=clean(d.body).split(/(?<=[.!?])\s+(?=[A-Z0-9])/).filter(s=>s.length>36&&s.length<620)
 const score=s=>overlap(words(s),k)
 lines=bestPassages(lines.slice(0,20),k).filter(score)
 if(!lines.length||!score(lines[0])||overlap(words(title+' '+lines[0]),k)<Math.min(2,k.length))continue
 seen.add(key);out.push({...d,title,body:lines[0],score:score(title)*2+score(lines[0])})
 }
 const picked=[]
 while(out.length&&picked.length<n){
 const value=d=>d.score-Math.max(0,...picked.map(p=>overlap(words(p.body),words(d.body))/words(d.body).length))*3
 out.sort((a,b)=>value(b)-value(a));picked.push(out.shift())
 }return picked
}
const msg=document.getElementById('status')
let run=0,historyData=[]
try{historyData=JSON.parse(localStorage.rp||'[]')}catch{}
function home(){run++;report.hidden=true;homePage.hidden=false;msg.innerHTML='';scrollTo(0,0)}
query.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();searchForm.requestSubmit()}}
searchForm.onsubmit=async e=>{
 e.preventDefault()
 const q=query.value.trim(),k=words(q).slice(0,9),id=++run,n=+depth.value
 if(!k.length){msg.textContent='Enter a specific topic in English.';return}
 const names=Object.keys(providers).filter(x=>!scope.selectedIndex||(scope.selectedIndex===1?x!=='Wikipedia':x==='Wikipedia'))
 msg.innerHTML='Searching '+names.join(', ')+'… <button class=btn onclick="home()">Cancel</button>'
 const results=await Promise.allSettled(names.map(x=>providers[x](k)))
 if(id!==run)return
 const failed=names.filter((x,i)=>results[i].status==='rejected')
 let docs=rank(results.flatMap((r,i)=>(r.value||[]).map(d=>({...d,via:names[i]}))),k,n)
 let retry=''
 if(docs.length<2&&k.length>3&&failed.length<names.length){
  const core=k.filter(w=>!['impact','affect','benefits','challenges','role','influence'].includes(w)).slice(0,3)
  msg.innerHTML='Trying fewer keywords… <button class=btn onclick="home()">Cancel</button>'
  const second=await Promise.allSettled(names.map(x=>providers[x](core)))
  if(id!==run)return
  docs=rank([...docs,...second.flatMap((r,i)=>(r.value||[]).map(d=>({...d,via:names[i]})))],k,n)
  retry='Broader search also used “'+core.join(' ')+'”. '
 }
 const warning=retry+(failed.length?'Unavailable indexes — '+failed.join(', ')+'. ':'')
 if(!docs.length){msg.textContent=warning+'No matching passages. Try fewer keywords or open a sample below.';return}
 show({q,docs,mode:'Live search · '+new Date().toLocaleDateString(),warning})
}
function compare(docs){
 if(docs.length<2)return 'Only one passage matched. A comparison requires another source.'
 let shared={},flags=[]
 docs.forEach(({body},i)=>{for(const w of words(body))if(w.length>3)(shared[w]??=[]).push(i+1)
 for(let j=0;j<i;j++){
 const other=docs[j].body
 if(overlap(words(body),words(other))<2)continue
 const up=/\b(increas\w*|higher|improv\w*|greater|positive)\b/i,down=/\b(decreas\w*|lower|worse|negative|reduc\w*|no significant|not significant)\b/i
 if(up.test(body)&&down.test(other)||down.test(body)&&up.test(other))flags.push('['+(j+1)+'] and ['+(i+1)+']')
 }})
 const themes=Object.entries(shared).filter(([w,a])=>a.length>1).sort((a,b)=>b[1].length-a[1].length).slice(0,4)
 return (themes.length?'Shared terms — '+themes.map(([w,a])=>w+' '+a.map(i=>'['+i+']').join('')).join(', ')+'. ':'Little shared terminology. ')+(flags.length?'Potential opposing claims in '+flags.slice(0,3).join(', ')+'. Check whether outcomes, groups and time periods match.':'No opposite wording flagged. This does not establish agreement.')
}
function save(){try{localStorage.rp=JSON.stringify(historyData)}catch{}}
function historyList(){hist.innerHTML='<div class=row><h2>History</h2><button onclick="hist.close()">Close</button></div>'+(historyData.length?historyData.map((r,i)=>'<button onclick="hist.close();show(historyData['+i+'],false)">'+esc(r.q)+'</button>').join('')+'<button class=btn onclick="historyData=[];save();hist.close()">Clear history</button>':'<p>Your opened reports will appear here.</p>');hist.showModal()}
function show(r,remember=true){
 run++;homePage.hidden=true;report.hidden=false
 if(remember){historyData=[r,...historyData.filter(x=>x.q!==r.q)].slice(0,15);save()}
 const cite=s=>esc(s).replace(/\[(\d+)\]/g,'<a href="#ref$1">[$1]</a>')
 report.innerHTML='<nav><button class=btn onclick="home()">New research</button><button class="btn go" onclick="print()">Print / Save PDF</button></nav><h1>'+esc(r.q)+'</h1><small>'+esc(r.mode)+' · '+r.docs.length+' sources</small><p>'+esc(r.warning||'')+'</p><article><div class=label>'+(r.note?'Key findings':'Selected excerpts')+'</div>'+r.docs.map((d,i)=>'<p>'+cite('['+(i+1)+'] ')+esc(d.body)+'</p>').join('')+'</article><h2>Source comparison</h2><p>'+cite(r.note||compare(r.docs))+'</p><h2>References</h2>'+r.docs.map((d,i)=>'<div class=source id=ref'+(i+1)+'><small>'+esc(d.via)+' '+esc(d.year||'')+'</small><br>['+(i+1)+'] <a target=_blank rel=noopener href="'+esc(/^https:\/\//.test(d.url)?d.url:'#')+'">'+esc(d.title)+'</a></div>').join('')+'<small>Check full texts for context. This brief is based on selected passages.</small>'
 scrollTo(0,0)
}
