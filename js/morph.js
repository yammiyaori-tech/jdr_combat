/* ===== Rendu par zones : met à jour le DOM existant au lieu de tout reconstruire =====
   `el.mhtml = html` remplace `el.innerHTML = html` : seuls les nœuds/attributs qui changent sont modifiés,
   donc le focus, le curseur de saisie, le défilement et les listes déroulantes ouvertes sont conservés. */
(function(){
 const act=()=>document.activeElement;
 function attrs(a,b){
  for(const {name,value} of Array.from(b.attributes))if(a.getAttribute(name)!==value)a.setAttribute(name,value);
  for(const {name} of Array.from(a.attributes))if(!b.hasAttribute(name))a.removeAttribute(name);
 }
 function form(a,b){
  const t=a.tagName;
  if(t==='INPUT'){
   if(a.type==='checkbox'||a.type==='radio'){const c=b.hasAttribute('checked');if(a.checked!==c)a.checked=c}
   else if(a!==act()){const v=b.getAttribute('value')??'';if(a.value!==v)a.value=v}
  }else if(t==='SELECT'){
   if(a!==act()){const o=Array.from(b.options).find(x=>x.hasAttribute('selected'));const v=o?o.value:(a.options[0]?a.options[0].value:'');if(a.value!==v)a.value=v}
  }else if(t==='TEXTAREA'){
   if(a!==act()&&a.value!==b.textContent)a.value=b.textContent;
  }
 }
 function kids(a,b){
  const ac=Array.from(a.childNodes),bc=Array.from(b.childNodes),n=Math.max(ac.length,bc.length);
  for(let i=0;i<n;i++){
   const x=ac[i],y=bc[i];
   if(!y){a.removeChild(x);continue}
   if(!x){a.appendChild(y);continue}
   if(x.nodeType!==y.nodeType||(x.nodeType===1&&(x.nodeName!==y.nodeName||(x.id&&y.id&&x.id!==y.id)))){a.replaceChild(y,x);continue}
   if(x.nodeType!==1){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;continue}
   attrs(x,y);
   if(x.tagName!=='TEXTAREA')kids(x,y);
   form(x,y);
  }
 }
 window.morphHTML=function(el,html){
  if(!el)return;
  try{const t=document.createElement('template');t.innerHTML=html;kids(el,t.content)}
  catch(e){el.innerHTML=html}
 };
 Object.defineProperty(Element.prototype,'mhtml',{set(v){morphHTML(this,String(v))},get(){return this.innerHTML},configurable:true});
})();
