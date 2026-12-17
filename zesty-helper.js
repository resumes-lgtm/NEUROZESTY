(function(){
if(window.__zh)return;window.__zh=1;
var cs=document.currentScript;var CH=(cs&&cs.getAttribute('data-char'))||'tizzy';
var CHARS={tizzy:'Tizzy',neurotypie:'Neurotypie',ally:'Ally',lexie:'Lexie'};if(!CHARS[CH])CH='tizzy';
var onHome=/(^|\/)(index\.html)?$/.test(location.pathname);
function h(p){return onHome&&p.charAt(0)==='#'?p:'index.html'+p}
var items=[
['NeuroEval Finder · Find evaluations','neuroeval-finder.html','t'],
['Neurodiversity quiz: find your zesty',h('#zesty-quiz'),'p'],
['Support from other neurodivergent parents',h('#neurozestea'),'k'],
['IEP help for parents, in plain English',h('#iep'),'c'],
['Job coaching for teens with disabilities','resume-chic.html#request-coaching','t'],
['Career pathways for neurodivergent teens',h('#pathways'),'t'],
['Career exploration games for kids',h('#games'),'t'],
['Florida IEP and Step Up scholarship help','florida.html','t'],
['Learn your student\u2019s strengths with ORBIT data',h('#about'),'p'],
['Neurodiversity shirts, planners, and journals',h('#merch'),'a']
];
var social=[
['Instagram','https://www.instagram.com/officialneurozesty/'],
['Facebook',''],
['YouTube','']
].filter(function(x){return x[1]});
var css='#zh{position:relative;z-index:50;max-width:900px;margin:70px auto 0;padding:0 16px 28px;font-family:inherit}'+
'#zh .zh-in{display:flex;gap:6px;align-items:flex-end;background:#fff;border:1px solid #e3ddf3;border-radius:22px;padding:16px 18px 16px 0}'+
'#zh .zh-kid{width:190px;flex:none;align-self:flex-end;margin:-50px 0 -16px 0;padding:0;border:0;background:none;cursor:pointer;line-height:0}'+
'#zh .zh-kid img{width:auto;height:auto;max-width:100%;max-height:270px;display:block;margin:0 auto}'+
'#zh .zh-body{flex:1;min-width:0;padding-top:4px}'+
'#zh .zh-q{font-weight:700;font-size:16px;margin:0 0 2px;color:#26215C}'+
'#zh .zh-s{font-size:14px;margin:0 0 8px;color:#555}'+
'#zh .zh-b{display:inline-flex;align-items:center;border-radius:999px;padding:9px 15px;font-size:14px;font-weight:600;border:1.5px solid;margin:3px 4px 3px 0;text-decoration:none;line-height:1.2;transition:transform .12s}'+
'#zh .zh-b:hover,#zh .zh-b:focus-visible{transform:translateY(-2px)}'+
'#zh .zh-b:focus-visible{outline:3px solid #534AB7;outline-offset:2px}'+
'#zh .p{background:#EEEDFE;border-color:#534AB7;color:#3C3489}#zh .t{background:#E1F5EE;border-color:#0F6E56;color:#085041}#zh .c{background:#FAECE7;border-color:#993C1D;color:#712B13}#zh .k{background:#FBEAF0;border-color:#993556;color:#72243E}#zh .a{background:#FAEEDA;border-color:#854F0B;color:#633806}'+
'#zh .zh-list{display:block}#zh.zh-closed .zh-list{display:none}'+
'@media(prefers-reduced-motion:reduce){#zh .zh-b{transition:none}}'+
'@media(max-width:560px){#zh .zh-in{flex-direction:column;align-items:center;padding:0 14px 16px}#zh .zh-kid{width:140px;margin:-60px 0 0}#zh .zh-body{text-align:center}#zh .zh-b{padding:9px 13px}}';
function build(){
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var d=document.createElement('aside');d.id='zh';d.setAttribute('aria-label','Not sure where to go? Pick what you want to do');
var btns=items.map(function(i){return '<a class="zh-b '+i[2]+'" href="'+i[1]+'">'+i[0]+'</a>'}).join('')+social.map(function(i){return '<a class="zh-b k" target="_blank" rel="noopener" href="'+i[1]+'">Follow NeuroZesty on '+i[0]+'</a>'}).join('');
d.innerHTML='<div class="zh-in"><button type="button" class="zh-kid" aria-expanded="true" aria-controls="zh-list" aria-label="Show or hide the menu"><img src="images/helper-'+CH+'.webp" alt="" width="472" height="560"></button><div class="zh-body"><p class="zh-q">Not sure where to go from here?</p><p class="zh-s">What are you wanting to do?</p><div class="zh-list" id="zh-list">'+btns+'</div></div></div>';
document.body.appendChild(d);
var k=d.querySelector('.zh-kid');
k.addEventListener('click',function(){var c=d.classList.toggle('zh-closed');k.setAttribute('aria-expanded',c?'false':'true')});
}
if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
