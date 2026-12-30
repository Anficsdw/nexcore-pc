import {categories,subcategories,products} from './merchandise.js';
const parts = {
  cpu: {label: 'Процессор', options: [
    ['AMD Ryzen 5 7500F', 14500], ['AMD Ryzen 7 9800X3D', 48900], ['AMD Ryzen 9 9900X', 42900], ['AMD Ryzen 7 7700', 24900], ['AMD Ryzen 9 9950X', 57900]
  ]},
  gpu: {label: 'Видеокарта', options: [
    ['GeForce RTX 5060', 36900], ['GeForce RTX 5070 Ti', 92900], ['GeForce RTX 5080', 149900], ['GeForce RTX 5070', 65900]
  ]},
  ram: {label: 'Оперативная память', options: [
    ['32 ГБ DDR5', 13900], ['64 ГБ DDR5', 26900], ['96 ГБ DDR5', 42900], ['16 ГБ DDR5', 7900]
  ]},
  ssd: {label: 'SSD-накопитель', options: [
    ['1 ТБ NVMe', 6900], ['2 ТБ NVMe', 12900], ['4 ТБ NVMe', 23900]
  ]}
};
const models = {
  pulse: {name:'PULSE', tag:'Full HD', accent:'#45cde2', uses:['game'], base:29700, defaults:{cpu:0,gpu:0,ram:0,ssd:0},
    platform:'Плата B850, блок питания 850 Вт, башенный кулер и чёрный корпус с фронтальным обдувом.',
    kicker:'Игровые компьютеры', intro:'Ryzen 5 7500F и GeForce RTX 5060 в компактном корпусе. Для соревновательных игр в Full HD.'},
  phantom: {name:'PHANTOM', tag:'Quad HD', accent:'#ff4247', uses:['game'], base:51100, defaults:{cpu:1,gpu:1,ram:0,ssd:1},
    platform:'Плата B850, блок питания 1000 Вт, жидкостное охлаждение 360 мм и корпус с панорамным стеклом.',
    kicker:'Игровые компьютеры', intro:'GeForce RTX 5070 Ti и Ryzen 7 9800X3D под панорамным стеклом. Сборка для игр в Quad HD.'},
  spectra: {name:'SPECTRA', tag:'Studio', accent:'#c1a3ff', uses:['work'], base:57200, defaults:{cpu:2,gpu:2,ram:1,ssd:1},
    platform:'Плата B850, блок питания 1000 Вт, жидкостное охлаждение 360 мм и белый панорамный корпус.',
    kicker:'Рабочие станции', intro:'Ryzen 9 9900X, графика GeForce RTX 5080 и 64 ГБ DDR5. Для монтажа, 3D-графики и работы со сценами.'}
};
const partKeys = Object.keys(parts);
function baseBuild(id) {
  return {model:id,...models[id].defaults};
}
function validBuild(build) {
  return build && Object.hasOwn(models,build.model) && partKeys.every(k => Number.isInteger(build[k]) && build[k]>=0 && build[k]<parts[k].options.length);
}
function buildKey(build) {
  return [build.model,...partKeys.map(k=>build[k])].join('-');
}
function total(build) {
  return models[build.model].base + partKeys.reduce((sum,k)=>sum+parts[k].options[build[k]][1],0);
}
function partName(build,key) {return parts[key].options[build[key]][0];}

const offers = [
  {id:'pulse', build:baseBuild('pulse'), name:'PULSE'},
  {id:'phantom', build:baseBuild('phantom'), name:'PHANTOM'},
  {id:'spectra', build:baseBuild('spectra'), name:'SPECTRA'},
  {id:'pulse-start', build:{...baseBuild('pulse'),ram:3}, name:'PULSE START'},
  {id:'pulse-plus', build:{...baseBuild('pulse'),cpu:3,gpu:3}, name:'PULSE PLUS'},
  {id:'phantom-ultra', build:{...baseBuild('phantom'),gpu:2,ram:1}, name:'PHANTOM ULTRA'},
  {id:'spectra-max', build:{...baseBuild('spectra'),cpu:4,ram:2,ssd:2}, name:'SPECTRA MAX'}
];
function offerName(build) {
  const offer=offers.find(item=>buildKey(item.build)===buildKey(build));
  return 'NEXCORE '+(offer ? offer.name : models[build.model].name+' CUSTOM');
}
function normalize(text) {
  return text.toLowerCase().replaceAll('ё','е').replace(/гигабайт[а-я]*|гб/g,'gb').replace(/терабайт[а-я]*|тб/g,'tb').replace(/райзен/g,'ryzen').replace(/джифорс/g,'geforce').replace(/[^a-zа-я0-9]+/g,' ');
}
function findOffers(query, use, sort) {
  const words=normalize(query).trim().split(/\s+/).filter(Boolean);
  const found=offers.filter(({name,build})=>{
    const model=models[build.model];
    const description=[name,'NEXCORE',model.kicker,model.tag,model.platform,...partKeys.map(k=>partName(build,k))].join(' ');
    const compact=normalize(description).replaceAll(' ','');
    return (use==='all'||model.uses.includes(use)) && words.every(word=>compact.includes(word));
  });
  if(sort==='low'||sort==='high') found.sort((a,b)=>(total(a.build)-total(b.build))*(sort==='low'?1:-1));
  return found;
}
const productById=new Map(products.map(product=>[product.id,product]));
function lineDetails(line) {
  if(!line || typeof line!=='object')return null;
  if('sku' in line){
    const p=productById.get(line.sku);
    if(!p || 'build' in line)return null;
    return {key:p.id,name:p.name,spec:[subcategories[p.group]||categories[p.group],p.article].filter(Boolean).join(' · '),
      platform:'',unit:p.price,image:'assets/catalog/'+p.id+'.jpg'};
  }
  if(!validBuild(line.build))return null;
  const b=line.build;
  return {key:buildKey(b),name:offerName(b),spec:partKeys.map(k=>partName(b,k)).join(' · '),
    platform:models[b.model].platform,unit:total(b),image:'assets/'+b.model+'.jpg'};
}
export {parts, models, partKeys, baseBuild, validBuild, buildKey, total, partName, offers, offerName, findOffers, normalize, lineDetails};
