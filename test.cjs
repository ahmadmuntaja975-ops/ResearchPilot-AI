const assert=require('node:assert/strict'),fs=require('node:fs')
const src=fs.readFileSync('app.js','utf8')
eval(src.slice(src.indexOf('const esc='),src.indexOf('const msg='))+src.slice(src.indexOf('function compare'),src.indexOf('function save'))+`
const a={title:'Solar capacity',body:'Solar capacity increased after major investments in new equipment.'}
const b={title:'Capacity report',body:'Solar capacity decreased after a series of winter storms.'}
const ranked=rank([a,b,a,{title:'Weather',body:'There was heavy rain across the region last night.'}],['solar','capacity'],5)
assert.equal(ranked.length,2)
assert.match(compare(ranked),/opposing/)
assert.equal(rank([a,b],['solar'],1).length,1)
assert.equal(rank([a],['absent'],5).length,0)
assert.equal(esc('<x>'),'&lt;x&gt;')
assert.equal(bestPassages([a.body,b.body],['winter'])[0],b.body)
console.log('6 checks passed')
`)
