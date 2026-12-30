import {parts, models, partKeys, baseBuild, validBuild, buildKey, total, partName, offers, offerName, findOffers, normalize} from './catalog.js';
import {initShop,escapeHtml} from './shop.js';
import {categories,subcategories,products} from './merchandise.js';
const slideOrder = ['phantom','pulse','spectra'];

const storageKey = 'nexcore-pc-builds-v1';
const panel = document.querySelector('#panel');
const panelTitle = document.querySelector('#panel-title');
const panelBody = document.querySelector('#panel-body');
const money = new Intl.NumberFormat('ru-RU', {style:'currency',currency:'RUB',maximumFractionDigits:0});
let slide = 0;
let filter = 'all';
let current = null;
let saved = readSaved();
let toastTimer;
let department='',subgroup='',visibleCount=9;

function icon(name) {
  return '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
}
function readSaved() {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(items) ? items.filter(validBuild) : [];
  } catch {return [];}
}
function hasBuild(build) {return saved.some(item=>buildKey(item)===buildKey(build));}
function notify(message) {
  const node = document.querySelector('.toast');
  window.clearTimeout(toastTimer);
  node.textContent=message;
  node.classList.add('visible');
  toastTimer=window.setTimeout(()=>node.classList.remove('visible'),2500);
}
function persist() {
  let stored = true;
  try {localStorage.setItem(storageKey,JSON.stringify(saved));} catch {stored=false;}
  updateBookmarks();
  return stored;
}
function updateBookmarks() {
  const count = document.querySelector('.saved-count');
  count.hidden = saved.length===0;
  count.textContent = saved.length;
  document.querySelector('[data-library]').setAttribute('aria-label','Сохранённые сборки ('+saved.length+')');
  document.querySelectorAll('[data-save-model]').forEach(button=>{
    const id=button.dataset.saveModel;
    const offer=offers.find(o=>o.id===id);
    const active=hasBuild(offer.build);
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',(active?'Убрать из сохранённых ':'Сохранить ')+offer.name);
  });
}
function buildCard({id,build:b,name}) {
    const m=models[b.model];
    return '<article class="card" style="--accent:'+m.accent+';--photo:url(assets/'+b.model+'.jpg)">'+
      '<div class="card-image"><img src="assets/'+b.model+'.jpg" alt="Корпус NEXCORE '+m.name+'" width="724" height="724">'+
      '<div class="card-top"><span class="tag"><i></i>'+m.tag+'</span><button class="icon-btn card-save" data-save-model="'+id+'">'+icon('bookmark')+'</button></div></div>'+
      '<div class="card-content"><h3>NEXCORE '+name+'</h3><ul class="spec-list"><li>'+icon('gpu')+partName(b,'gpu')+'</li><li>'+icon('cpu')+partName(b,'cpu')+'</li><li>'+icon('memory')+partName(b,'ram')+' · '+partName(b,'ssd')+'</li></ul>'+
      '<div class="price-row"><strong>'+money.format(total(b))+'</strong><button class="spec-link" data-open-model="'+id+'" aria-label="Настроить NEXCORE '+name+'">Настроить</button></div>'+
      '<button class="btn primary buy-button" data-buy="'+id+'" aria-label="В корзину NEXCORE '+name+'">'+icon('cart')+'В корзину</button></div></article>';
}
function productCard(product){
  const name=escapeHtml(product.name),group=subcategories[product.group]||categories[product.group];
  return '<article class="card retail-card"><button class="retail-photo" data-product="'+product.id+'" aria-label="Подробнее о товаре '+name+'"><img loading="lazy" src="assets/catalog/'+product.id+'.jpg" alt="'+name+'"></button>'+
    '<div class="card-content"><p class="retail-group">'+group+'</p><h3><button data-product="'+product.id+'">'+name+'</button></h3>'+
    '<div class="price-row"><strong>'+money.format(product.price)+'</strong><button class="spec-link" data-product="'+product.id+'">Подробнее</button></div>'+
    '<button class="btn primary buy-button" data-buy-sku="'+product.id+'" aria-label="В корзину '+name+'">'+icon('cart')+'В корзину</button></div></article>';
}
function showProduct(id){
  const p=products.find(item=>item.id===id);
  if(!p)return;
  showPanel('Карточка товара');
  panelBody.innerHTML='<div class="retail-detail"><img src="assets/catalog/'+p.id+'.jpg" alt="'+escapeHtml(p.name)+'"><div>'+
    '<p class="retail-group">'+(subcategories[p.group]||categories[p.group])+'</p><h3>'+escapeHtml(p.name)+'</h3>'+
    (p.brand?'<p>Бренд — '+escapeHtml(p.brand)+'</p>':'')+(p.article?'<p>Артикул — '+escapeHtml(p.article)+'</p>':'')+
    '<p>Источник описания и фото — KSKSHOP</p></div></div>'+
    '<div class="config-bottom"><div class="config-total"><small>Ориентировочная цена</small><strong>'+money.format(p.price)+'</strong></div><button class="btn primary" data-buy-sku="'+p.id+'">'+icon('cart')+'В корзину</button></div>';
}
function renderCards() {
  const query=document.querySelector('#search-input').value, sort=document.querySelector('#catalog-sort').value;
  const words=normalize(query).trim().split(/\s+/).filter(Boolean);
  const builds=(!department||department==='builds')?findOffers(query,filter,'featured').map(o=>({offer:o,price:total(o.build)})):[];
  const retail=products.filter(p=>{
    if(department && (department==='components'? !Object.hasOwn(subcategories,p.group):department!==p.group)) return false;
    if(subgroup&&subgroup!==p.group)return false;
    const text=normalize([p.name,p.article,p.brand,subcategories[p.group]||categories[p.group],Object.hasOwn(subcategories,p.group)?categories.components:''].join(' ')).replaceAll(' ','');
    return words.every(word=>text.includes(word));
  }).map(p=>({product:p,price:p.price}));
  const items=[...builds,...retail];
  if(sort==='low'||sort==='high')items.sort((a,b)=>(a.price-b.price)*(sort==='low'?1:-1));
  else if(!department){
    const firstIds=[offers[0].id,...['laptops','monitors','gpu','ssd','cpu'].map(g=>products.find(p=>p.group===g)?.id)];
    const rank=item=>{const index=firstIds.indexOf((item.product||item.offer).id);return index<0?firstIds.length:index;};
    items.sort((a,b)=>rank(a)-rank(b));
  }
  document.querySelector('#catalog-count').textContent='Найдено товаров: '+items.length;
  document.querySelector('#cards').innerHTML=items.slice(0,visibleCount).map(item=>item.product?productCard(item.product):buildCard(item.offer)).join('')||
    '<div class="no-results"><h3>Товаров не найдено</h3><p>Попробуйте другое название или сбросьте поиск.</p><button class="btn ghost" data-reset-search>Сбросить поиск и фильтры</button></div>';
  document.querySelector('#more-products').hidden=items.length<=visibleCount;
  updateBookmarks();
}
function renderDepartment(scroll=false){
  const [anchor,category,sub]=location.hash.slice(1).split('/');
  department=anchor==='catalog'&&Object.hasOwn(categories,category)?category:'';
  subgroup=department==='components'&&Object.hasOwn(subcategories,sub)?sub:'';
  const title=document.querySelector('#catalog-title'),crumbs=document.querySelector('#catalog-crumbs');
  title.textContent=subcategories[subgroup]||categories[department]||'Каталог товаров';
  crumbs.hidden=!department;
  crumbs.innerHTML='<a href="#catalog">Каталог</a>'+(subgroup?'<span>/</span><a href="#catalog/components">Комплектующие для ПК</a>':'')+'<span>/</span><span aria-current="page">'+title.textContent+'</span>';
  const groups=!department?categories:department==='components'&&!subgroup?subcategories:{};
  const grid=document.querySelector('#category-tiles');
  grid.hidden=!Object.keys(groups).length;
  grid.classList.toggle('subgroups',department==='components');
  grid.innerHTML=Object.entries(groups).map(([key,label])=>{
    const src=key==='builds'?'assets/phantom.jpg':'assets/catalog/cat-'+key+'.png';
    return '<a class="category-tile" href="#catalog/'+(department?'components/':'')+key+'"><span class="cat-image"><img src="'+src+'" alt=""></span><strong>'+label+'</strong></a>';
  }).join('');
  document.querySelector('.catalog .filters').hidden=department!=='builds';
  document.querySelector('#search-input').placeholder=department?'Поиск в разделе':'Название, модель или артикул';
  filter='all';visibleCount=9;document.querySelector('#search-input').value='';
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all')));
  renderCards();
  if(scroll){document.querySelector('#catalog').scrollIntoView();title.focus({preventScroll:true});}
}
function showSlide(index) {
  slide=(index+slideOrder.length)%slideOrder.length;
  const id=slideOrder[slide], model=models[id];
  document.querySelector('.hero').dataset.model=id;
  document.querySelector('#hero-kicker').textContent=model.kicker;
  document.querySelector('#hero-name').textContent=model.name;
  document.querySelector('#hero-description').textContent=model.intro;
  document.querySelector('#current-slide').textContent=String(slide+1).padStart(2,'0');
  document.querySelectorAll('[data-slide]').forEach((b,i)=>{
    b.classList.toggle('active',i===slide);
    b.setAttribute('aria-pressed',String(i===slide));
  });
}
function showPanel(title) {
  if(title!=='Конфигуратор ПК')current=null;
  panelTitle.textContent=title;
  if (!panel.open) panel.showModal();
  panel.scrollTop=0;
}
function options(list,selected) {
  return list.map(([value,text])=>'<option value="'+value+'"'+(String(value)===String(selected)?' selected':'')+'>'+text+'</option>').join('');
}
function field(label,name,items,value) {
  return '<label>'+label+'<select name="'+name+'">'+options(items,value)+'</select></label>';
}
function openConfig(build) {
  current={...build};
  const m=models[current.model];
  const fields=partKeys.map(k=>field(parts[k].label,k,parts[k].options.map(([name,price],i)=>[i,name+' · '+money.format(price)]),current[k])).join('');
  panelBody.innerHTML='<div class="config-layout"><figure class="config-picture"><img src="assets/'+current.model+'.jpg" alt="Серия '+m.name+'"><figcaption>'+m.platform+'</figcaption></figure>'+
    '<div class="config-form"><label class="searchbox parts-search">'+icon('search')+'<input type="search" id="part-search" maxlength="100" aria-label="Найти комплектующее" placeholder="Найти комплектующее"></label><div id="part-results" hidden></div>'+field('Серия корпуса','model',Object.entries(models).map(([id,model])=>[id,'NEXCORE '+model.name]),current.model)+fields+'</div></div>'+
    '<div class="config-bottom"><div class="config-total"><small>Ориентировочная стоимость</small><strong id="config-price" aria-live="polite"></strong></div>'+
    '<div class="config-actions"><button class="btn ghost" data-download>'+icon('download')+'Скачать</button><button class="btn ghost" data-save-current></button><button class="btn primary" data-buy-current>'+icon('cart')+'В корзину</button></div></div>'+
    '<p class="dialog-message" role="status" hidden></p>';
  refreshConfig();
  showPanel('Конфигуратор ПК');
}
function refreshConfig() {
  panelBody.querySelector('#config-price').textContent=money.format(total(current));
  const button=panelBody.querySelector('[data-save-current]');
  const alreadySaved=hasBuild(current);
  button.innerHTML=icon(alreadySaved?'check':'bookmark')+(alreadySaved?'Сохранено':'Сохранить сборку');
  button.disabled=alreadySaved;
}
function openLibrary() {
  current=null;
  panelBody.innerHTML=saved.length?saved.map((b,i)=>{
    const m=models[b.model];
    return '<div class="saved-row"><img src="assets/'+b.model+'.jpg" alt=""><div class="saved-info"><b>'+offerName(b)+'</b><span>'+partKeys.map(k=>partName(b,k)).join(' · ')+'</span><strong>'+money.format(total(b))+'</strong></div>'+
      '<button class="btn ghost" data-edit="'+i+'">Открыть</button><button class="icon-btn" data-remove="'+i+'" aria-label="Удалить сохранённую сборку '+m.name+'">'+icon('trash')+'</button></div>';
  }).join(''):'<p class="empty">Сюда попадают сборки, которые вы отметили в каталоге или сохранили в конфигураторе.</p><button class="btn primary" data-config>Выбрать комплектующие</button>';
  showPanel('Сохранённые сборки');
}
function downloadBuild() {
  const m=models[current.model];
  const lines=['NEXCORE '+m.name,'',...partKeys.map(k=>parts[k].label+' — '+partName(current,k)),'',m.platform,'','Ориентировочная стоимость — '+money.format(total(current))];
  const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;a.download='NEXCORE-'+m.name+'.txt';
  panelBody.append(a);a.click();a.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function closeMenu() {
  const toggle=document.querySelector('.mobile-menu-btn');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Открыть меню');
  document.querySelector('#mobile-nav').hidden=true;
}
document.addEventListener('click',event=>{
  const el=event.target.closest('button,a');
  if (!el) return;
  if (el.closest('#mobile-nav')) closeMenu();
  if (el.matches('[data-config]')) openConfig(baseBuild('phantom'));
  else if (el.matches('[data-open-model]')) openConfig(offers.find(o=>o.id===el.dataset.openModel).build);
  else if (el.matches('[data-product]')) showProduct(el.dataset.product);
  else if (el.matches('#more-products')) {visibleCount+=9;renderCards();}
  else if (el.matches('#hero-config')) openConfig(baseBuild(slideOrder[slide]));
  else if (el.matches('[data-library]')) openLibrary();
  else if (el.matches('.close-btn')) panel.close();
  else if (el.matches('[data-slide]')) showSlide(Number(el.dataset.slide));
  else if (el.matches('#prev,#next')) showSlide(slide+(el.id==='next'?1:-1));
  else if (el.matches('[data-filter]')) {
    filter=el.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
    renderCards();
  } else if (el.matches('[data-save-model]')) {
    const b=offers.find(o=>o.id===el.dataset.saveModel).build,exists=hasBuild(b);
    saved=exists?saved.filter(item=>buildKey(item)!==buildKey(b)):[...saved,b];
    const stored=persist();
    notify(exists?'Сборка удалена из сохранённых':stored?'Сборка сохранена на этом устройстве':'Сборка сохранена до закрытия страницы');
  } else if (el.matches('[data-save-current]') && current && !hasBuild(current)) {
    saved.push({...current});
    const stored=persist();
    refreshConfig();
    const msg=panelBody.querySelector('.dialog-message');
    msg.hidden=false;
    msg.textContent=stored?'Сборка сохранена на этом устройстве.':'Сборка доступна до закрытия страницы. Скачайте спецификацию, чтобы оставить копию.';
  } else if (el.matches('[data-edit]')) openConfig(saved[Number(el.dataset.edit)]);
  else if (el.matches('[data-remove]')) {
    saved.splice(Number(el.dataset.remove),1);persist();openLibrary();
  } else if (el.matches('[data-download]')) downloadBuild();
  else if(el.matches('[data-search],[data-reset-search]')){
    closeMenu();
    const input=document.querySelector('#search-input');
    if(el.matches('[data-search]') && location.hash!=='#catalog'){
      history.pushState(null,'','#catalog');renderDepartment();
    }
    if(el.matches('[data-reset-search]')){
      input.value='';filter='all';
      document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all')));
      renderCards();
    }
    document.querySelector('#catalog').scrollIntoView();input.focus({preventScroll:true});
  }
  else if (el.matches('.mobile-menu-btn')) {
    const open=el.getAttribute('aria-expanded')!=='true';
    el.setAttribute('aria-expanded',String(open));el.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    document.querySelector('#mobile-nav').hidden=!open;
  }
});
panelBody.addEventListener('change',event=>{
  const select=event.target;
  if (!current||!select.matches('select')) return;
  if (select.name==='model') {
    openConfig({...current,model:select.value});
    panelBody.querySelector('select[name="model"]').focus();
  } else {
    current[select.name]=Number(select.value);
    panelBody.querySelector('.dialog-message').hidden=true;
    refreshConfig();
  }
});
panelBody.addEventListener('input',event=>{
  if(event.target.id!=='part-search'||!current)return;
  const needle=normalize(event.target.value).replaceAll(' ','');
  const results=panelBody.querySelector('#part-results');
  results.hidden=!needle;if(!needle)return;
  const matches=partKeys.flatMap(key=>parts[key].options.flatMap(([name,price],index)=>
    normalize(parts[key].label+' '+name).replaceAll(' ','').includes(needle)?
      ['<button data-part-key="'+key+'" data-part-option="'+index+'"><span>'+name+'</span><small>'+money.format(price)+'</small></button>']:[]));
  results.innerHTML=matches.join('')||'<p>Совпадений нет.</p>';
});
panelBody.addEventListener('click',event=>{
  const button=event.target.closest('[data-part-key]');if(!button||!current)return;
  const select=panelBody.querySelector('select[name="'+button.dataset.partKey+'"]');
  select.value=button.dataset.partOption;select.dispatchEvent(new Event('change',{bubbles:true}));
  panelBody.querySelector('#part-search').value='';panelBody.querySelector('#part-results').hidden=true;select.focus();
});
panel.addEventListener('click',event=>{if(event.target===panel) panel.close();});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
window.addEventListener('storage',event=>{
  if(event.key!==storageKey && event.key!==null) return;
  saved=readSaved();updateBookmarks();
  if(panel.open){if(current)refreshConfig();else if(panelTitle.textContent==='Сохранённые сборки')openLibrary();}
});
window.addEventListener('hashchange',()=>renderDepartment(location.hash.startsWith('#catalog')));
document.querySelector('#search-input').addEventListener('input',()=>{visibleCount=9;renderCards();});
document.querySelector('#catalog-sort').addEventListener('change',renderCards);
initShop({panel,panelBody,showPanel,icon,money,notify,getCurrent:()=>current});
document.querySelector('.slide-bars').innerHTML=slideOrder.map((id,i)=>'<button data-slide="'+i+'" aria-label="Показать '+models[id].name+'"></button>').join('');
showSlide(0);
renderDepartment(location.hash.startsWith('#catalog/'));
