import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../assets/portfolio-analytics.js',import.meta.url),'utf8');
function fixture({host='rammeshgar.github.io',embedded=false,dnt=false,gpc=false}={}){
 const tags=[],doc={readyState:'complete',cookie:'',querySelector:()=>null,createElement:()=>({dataset:{}}),head:{appendChild:t=>tags.push(t)}};
 const self={};const window={self,top:embedded?{}:self,requestIdleCallback:f=>f(),dispatchEvent(){}};
 const ctx={window,document:doc,navigator:{doNotTrack:dnt?'1':'0',globalPrivacyControl:gpc},location:{hostname:host,origin:'https://'+host,pathname:'/seneschal/'},CustomEvent:class{}};
 runInNewContext(source,ctx);return {window,tags,repeat(){runInNewContext(source,ctx);}};
}
const allowed=fixture();assert.equal(allowed.tags.length,2);assert(allowed.tags.some(t=>t.src.endsWith('G-THJ1V23VJJ')));assert(allowed.tags.some(t=>t.src.endsWith('whwno3sxgm')));assert.equal(allowed.window.dataLayer[0][1],'default');assert(Object.values(allowed.window.dataLayer[0][2]).every(x=>x==='denied'));assert.equal(allowed.window.clarity.q[0][1].analytics_Storage,'denied');console.log('PASS production GA4 and Clarity IDs, denied consent');
allowed.repeat();assert.equal(allowed.tags.length,2);console.log('PASS no duplicate tags');
for(const flags of [{host:'localhost'},{host:'127.0.0.1'},{embedded:true},{dnt:true},{gpc:true}]){const result=fixture(flags);assert.equal(result.tags.length,0);assert(!result.window.__portfolioAnalyticsStarted);console.log('PASS analytics disabled',JSON.stringify(flags));}
console.log('7 analytics guard scenarios passed without real requests.');
