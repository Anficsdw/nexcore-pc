import {lineDetails, offers} from './catalog.js';

const storage = 'nexcore-demo-cart-v1';
const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
export const escapeHtml = value => String(value).replace(/[&<>"']/g, char => entities[char]);

function readCart() {
  try {
    const items = JSON.parse(localStorage.getItem(storage) || '[]');
    if (!Array.isArray(items)) return [];
    return items.filter(item => lineDetails(item) && Number.isInteger(item.quantity)
      && item.quantity > 0 && item.quantity <= 20).slice(0, 50);
  } catch {
    return [];
  }
}

export function initShop({panel, panelBody, showPanel, icon, money, notify, getCurrent}) {
  let items = readCart();
  const count = document.querySelector('#cart-count');
  const format = value => money.format(value);
  const amount = () => items.reduce((sum, item) => sum + lineDetails(item).unit * item.quantity, 0);

  function updateCount() {
    const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
    count.textContent = quantity;
    count.closest('button').setAttribute('aria-label', 'Открыть корзину, товаров: ' + quantity);
  }

  function renderLine(item, index) {
    const details = lineDetails(item);
    const name = escapeHtml(details.name);
    const quantity = item.quantity;
    return `<article class="basket-line">
      <img src="${details.image}" alt="">
      <div class="basket-info">
        <h3>${name}</h3>
        <p>${escapeHtml(details.spec)}</p>
        <small>${format(details.unit)} за шт.</small>
      </div>
      <div class="quantity">
        <button data-qty="-1" data-line="${index}" aria-label="Уменьшить количество ${name}" ${quantity === 1 ? 'disabled' : ''}>−</button>
        <span>${quantity}</span>
        <button data-qty="1" data-line="${index}" aria-label="Увеличить количество ${name}" ${quantity === 20 ? 'disabled' : ''}>+</button>
      </div>
      <strong>${format(details.unit * quantity)}</strong>
      <button class="icon-btn" data-cart-remove="${index}" aria-label="Удалить ${name} из корзины">${icon('trash')}</button>
    </article>`;
  }

  function showCart() {
    showPanel('Корзина');
    if (items.length === 0) {
      panelBody.innerHTML = `<p class="empty">Корзина пуста. Добавьте товар из каталога или свою сборку.</p>
        <button class="btn primary" data-shop-catalog>Перейти в каталог</button>`;
      return;
    }
    panelBody.innerHTML = `<div class="basket-list">${items.map(renderLine).join('')}</div>
      <div class="config-bottom">
        <div class="config-total"><small>Ориентировочная стоимость</small><strong>${format(amount())}</strong></div>
        <div class="config-actions">
          <button class="btn ghost" data-shop-catalog>Продолжить выбор</button>
          <button class="btn primary" data-save-list>${icon('download')}Скачать список</button>
        </div>
      </div>
      <p class="dialog-message">Демоверсия. Список сохраняется на вашем устройстве.</p>`;
  }

  function saveCart() {
    try {
      localStorage.setItem(storage, JSON.stringify(items));
    } catch {
      notify('Корзина доступна до закрытия страницы.');
    }
    updateCount();
    showCart();
  }

  function add(line) {
    const details = lineDetails(line);
    if (!details) return;
    const existing = items.find(item => lineDetails(item).key === details.key);
    if (existing) existing.quantity = Math.min(20, existing.quantity + 1);
    else if (items.length < 50) items.push({...line, quantity: 1});
    saveCart();
  }

  function downloadList() {
    const rows = ['NEXCORE — список товаров', ''];
    for (const item of items) {
      const {name, spec, platform, unit} = lineDetails(item);
      rows.push(name, spec);
      if (platform) rows.push(platform);
      rows.push(`${format(unit)} × ${item.quantity} = ${format(unit * item.quantity)}`, '');
    }
    rows.push('Итого: ' + format(amount()), 'Демонстрационные цены.');
    const file = new Blob(['\uFEFF', rows.join('\r\n')], {type:'text/plain;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'NEXCORE — список товаров.txt';
    panelBody.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if ('cart' in data) showCart();
    else if ('buy' in data) add({build: offers.find(offer => offer.id === data.buy)?.build});
    else if ('buyCurrent' in data) add({build: getCurrent()});
    else if ('buySku' in data) add({sku: data.buySku});
    else if ('qty' in data) {
      const line = items[Number(data.line)];
      if (!line) return;
      line.quantity = Math.min(20, Math.max(1, line.quantity + Number(data.qty)));
      saveCart();
    } else if ('cartRemove' in data) {
      items.splice(Number(data.cartRemove), 1);
      saveCart();
    } else if ('shopCatalog' in data) {
      panel.close();
      document.querySelector('#catalog').scrollIntoView();
    } else if ('saveList' in data) downloadList();
  });

  window.addEventListener('storage', event => {
    if (event.key !== storage && event.key !== null) return;
    items = readCart();
    updateCount();
    if (panel.open && panelBody.querySelector('[data-shop-catalog]')) showCart();
  });
  updateCount();
}
