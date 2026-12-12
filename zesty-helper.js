(function(){
if(window.__zh)return;window.__zh=1;
var onHome=/(^|\/)(index\.html)?$/.test(location.pathname);
function h(p){return onHome&&p.charAt(0)==='#'?p:'index.html'+p}
var items=[
['Find my zesty',h('#zesty-quiz'),'p'],
['Get help or learn from other parents',h('#neurozestea'),'k'],
['IEP help',h('#iep'),'c'],
['Job coaching for my student','resume-chic.html#request-coaching','t'],
['Career pathways',h('#pathways'),'t'],
['Career games',h('#games'),'t'],
['ORBIT: learn about your student through data',h('#about'),'p'],
['Florida families','florida.html','t'],
['Shop for merch',h('#merch'),'a']
];
var social=[
['Instagram','https://www.instagram.com/officialneurozesty/'],
['Facebook',''],
['YouTube','']
].filter(function(x){return x[1]});
var css='#zh{position:relative;z-index:50;max-width:760px;margin:40px auto 0;padding:0 16px 28px;font-family:inherit}'+
'#zh .zh-in{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid #e3ddf3;border-radius:22px;padding:14px 16px}'+
'#zh .zh-kid{width:72px;height:72px;border-radius:50%;border:3px solid #534AB7;background:#fff3e0;flex:none;overflow:hidden;padding:0;cursor:pointer}'+
'#zh .zh-kid img{width:100%;height:100%;object-fit:cover;object-position:50% 15%;display:block}'+
'#zh .zh-body{flex:1;min-width:240px}'+
'#zh .zh-q{font-weight:700;font-size:16px;margin:0 0 2px;color:#26215C}'+
'#zh .zh-s{font-size:14px;margin:0 0 8px;color:#555}'+
'#zh .zh-b{display:inline-flex;align-items:center;border-radius:999px;padding:9px 15px;font-size:14px;font-weight:600;border:1.5px solid;margin:3px 4px 3px 0;text-decoration:none;line-height:1.2;transition:transform .12s}'+
'#zh .zh-b:hover,#zh .zh-b:focus-visible{transform:translateY(-2px)}'+
'#zh .zh-b:focus-visible{outline:3px solid #534AB7;outline-offset:2px}'+
'#zh .p{background:#EEEDFE;border-color:#534AB7;color:#3C3489}#zh .t{background:#E1F5EE;border-color:#0F6E56;color:#085041}#zh .c{background:#FAECE7;border-color:#993C1D;color:#712B13}#zh .k{background:#FBEAF0;border-color:#993556;color:#72243E}#zh .a{background:#FAEEDA;border-color:#854F0B;color:#633806}'+
'#zh .zh-list{display:block}#zh.zh-closed .zh-list{display:none}'+
'@media(prefers-reduced-motion:reduce){#zh .zh-b{transition:none}}'+
'@media(max-width:480px){#zh .zh-kid{width:56px;height:56px}#zh .zh-b{padding:9px 13px}}';
function build(){
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var d=document.createElement('aside');d.id='zh';d.setAttribute('aria-label','Not sure where to go? Pick what you want to do');
var btns=items.map(function(i){return '<a class="zh-b '+i[2]+'" href="'+i[1]+'">'+i[0]+'</a>'}).join('')+social.map(function(i){return '<a class="zh-b k" target="_blank" rel="noopener" href="'+i[1]+'">Follow us on '+i[0]+'</a>'}).join('');
d.innerHTML='<div class="zh-in"><button type="button" class="zh-kid" aria-expanded="true" aria-controls="zh-list" aria-label="Show or hide the menu"><img src="images/tizzy-helper.webp" alt="" width="72" height="72"></button><div class="zh-body"><p class="zh-q">Not sure where to go from here?</p><p class="zh-s">What are you wanting to do?</p><div class="zh-list" id="zh-list">'+btns+'</div></div></div>';
document.body.appendChild(d);
var k=d.querySelector('.zh-kid');
k.addEventListener('click',function(){var c=d.classList.toggle('zh-closed');k.setAttribute('aria-expanded',c?'false':'true')});
}
if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
