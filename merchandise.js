const categories = {
  "builds": "Готовые ПК",
  "laptops": "Ноутбуки",
  "monitors": "Мониторы",
  "components": "Комплектующие для ПК"
};
const subcategories = {
  "ssd": "SSD-накопители",
  "psu": "Блоки питания",
  "gpu": "Видеокарты",
  "hdd": "Жёсткие диски",
  "cables": "Кабели, разветвители и удлинители",
  "cases": "Корпуса",
  "fans": "Корпусные вентиляторы",
  "boards": "Материнские платы",
  "modding": "Моддинг",
  "ram": "Оперативная память",
  "cooling": "Охлаждение процессора",
  "cpu": "Процессоры",
  "expansion": "Устройства расширения"
};
const products = [
  {
    "id": "ksk-192541",
    "group": "laptops",
    "name": "Ноутбук 15.6″ Lenovo V15 G4 IRU (83A100BVRU)",
    "price": 87690,
    "brand": "Lenovo",
    "article": "83A100BVRU"
  },
  {
    "id": "ksk-182171",
    "group": "laptops",
    "name": "Ноутбук 16″ Huawei MateBook D 16 MCLG-X MitchellG-W5611D (53014MUA)",
    "price": 90090,
    "brand": "Huawei",
    "article": "53014MUA"
  },
  {
    "id": "ksk-274137",
    "group": "laptops",
    "name": "Ноутбук 15.6″ MSI Thin 15 B2RVE-3451XRU (9S7-16R831-3451)",
    "price": 115490,
    "brand": "MSI",
    "article": "9S7-16R831-3451"
  },
  {
    "id": "ksk-252443",
    "group": "monitors",
    "name": "Монитор 27″ LG UltraGear 27G411A-B, черный",
    "price": 10190,
    "brand": "LG",
    "article": "27G411A-B.ARUZ"
  },
  {
    "id": "ksk-209653",
    "group": "monitors",
    "name": "Монитор 23.8″ Digma Overdrive 24P410F, белый",
    "price": 11090,
    "brand": "Digma",
    "article": "DM24SG03 белый"
  },
  {
    "id": "ksk-267493",
    "group": "monitors",
    "name": "Монитор 24.5″ Gigabyte G25F2A EK, черный",
    "price": 12190,
    "brand": "Gigabyte",
    "article": "20VM0-G25F2ABM-1EKS"
  },
  {
    "id": "ksk-278900",
    "group": "ssd",
    "name": "Накопитель SSD A-DATA LEGEND 860 [SLEG-860-500GCS] 500GB",
    "price": 10699,
    "brand": "ADATA",
    "article": "SLEG-860-500GCS"
  },
  {
    "id": "ksk-225532",
    "group": "ssd",
    "name": "Накопитель SSD Netac SA500 [NT01SA500-128-S3X] 128GB",
    "price": 2599,
    "brand": "NETAC",
    "article": "NT01SA500-128-S3X"
  },
  {
    "id": "ksk-229497",
    "group": "psu",
    "name": "Блок питания Ocypus Beta P600 [Beta-P600-N1HDBK024X-EU] 600W",
    "price": 2999,
    "brand": "Ocypus",
    "article": "Beta-P600-N1HDBK024X-EU"
  },
  {
    "id": "ksk-253177",
    "group": "psu",
    "name": "Блок питания DeepCool [PF600X] 600W",
    "price": 4199,
    "brand": "DEEPCOOL",
    "article": "PF600X"
  },
  {
    "id": "ksk-289624",
    "group": "gpu",
    "name": "Видеокарта MSI GeForce RTX 5060 SHADOW 2X OC MAX [RTX 5060 8G SHADOW 2X OC MAX]",
    "price": 58599,
    "brand": "MSI",
    "article": "RTX 5060 8G SHADOW 2X OC MAX"
  },
  {
    "id": "ksk-242296",
    "group": "gpu",
    "name": "Видеокарта Palit GeForce RTX 5070 Infinity 3 OC [NE75070S19K9-GB2050S]",
    "price": 90590,
    "brand": "Palit",
    "article": "RTX 5070 INFINITY3 OC"
  },
  {
    "id": "ksk-217264",
    "group": "gpu",
    "name": "Видеокарта MSI GeForce RTX 5070 Ti SHADOW 3X OC [RTX 5070 Ti 16G SHADOW 3X OC]",
    "price": 188090,
    "brand": "MSI",
    "article": "RTX 5070 Ti 16G SHADOW 3X OC"
  },
  {
    "id": "ksk-261546",
    "group": "hdd",
    "name": "Жесткий диск Toshiba L200 Slim 1TB",
    "price": 14999,
    "brand": "Toshiba",
    "article": "HDWL110UZSVA"
  },
  {
    "id": "ksk-200059",
    "group": "hdd",
    "name": "Жесткий диск TOSHIBA S300 [HDWT720UZSVA/HDKPB04Z0A01] 2TB",
    "price": 14499,
    "brand": "Toshiba",
    "article": "HDWT720UZSVA"
  },
  {
    "id": "ksk-284577",
    "group": "cables",
    "name": "Удлинитель питания процессора CPU 4-pin",
    "price": 90,
    "brand": "KSKSHOP",
    "article": "to12"
  },
  {
    "id": "ksk-284090",
    "group": "cables",
    "name": "Переходник питания видеокарты PCI-E 6-pin на 2× PCI-E 6+2-pin",
    "price": 90,
    "brand": "KSKSHOP",
    "article": "6pin-2 x 6+2pin"
  },
  {
    "id": "ksk-199907",
    "group": "cases",
    "name": "Корпус ACD Citadel [AH-SI2G0W-00], белый",
    "price": 2290,
    "brand": "ACD",
    "article": "AH-SI2G0W-00"
  },
  {
    "id": "ksk-189893",
    "group": "cases",
    "name": "Корпус Ocypus Gamma C50 ARGB, белый",
    "price": 3190,
    "brand": "Ocypus",
    "article": "Gamma C50 WH ARGB"
  },
  {
    "id": "ksk-293004",
    "group": "fans",
    "name": "Вентилятор для корпуса ExeGate ExtraPower EP14025B2P [EX299895RUS]",
    "price": 299,
    "brand": "Exegate",
    "article": "EX299895RUS"
  },
  {
    "id": "ksk-266151",
    "group": "fans",
    "name": "Кулер с диодной лентой CoolMoon | RGB 120MM",
    "price": 299,
    "brand": "CoolMoon",
    "article": "DiodCoolMoonRGB"
  },
  {
    "id": "ksk-243006",
    "group": "boards",
    "name": "Материнская плата GIGABYTE B760M H DDR4",
    "price": 6999,
    "brand": "Gigabyte",
    "article": "B760M H DDR4"
  },
  {
    "id": "ksk-237071",
    "group": "boards",
    "name": "Материнская плата MSI PRO A620M-E",
    "price": 7199,
    "brand": "MSI",
    "article": "PRO A620M-E"
  },
  {
    "id": "ksk-258262",
    "group": "modding",
    "name": "Держатель видеокарты белый 81mm",
    "price": 390,
    "brand": "-",
    "article": "QLGP1W"
  },
  {
    "id": "ksk-238864",
    "group": "modding",
    "name": "Магнитная полоса ARGB Symphony Light Bar | Black 29см",
    "price": 499,
    "brand": "CoolMoon",
    "article": "ARGBSLBB"
  },
  {
    "id": "ksk-285925",
    "group": "ram",
    "name": "Оперативная память Patriot Viper Elite II [PVE2416G320C8K] 16GB DDR4",
    "price": 13699,
    "brand": "Patriot Memory",
    "article": "PVE2416G320C8"
  },
  {
    "id": "ksk-300513",
    "group": "ram",
    "name": "Оперативная память Corsair Vengeance [CMK5X16G3E60Z36A2-CN] 32GB DDR5",
    "price": 52799,
    "brand": "CORSAIR",
    "article": "CMK5X16G3E60Z36A2-CN"
  },
  {
    "id": "ksk-212287",
    "group": "cooling",
    "name": "Кулер для процессора ID-Cooling SE-903-XT",
    "price": 899,
    "brand": "ID-Cooling",
    "article": "SE-903-XT FRGB"
  },
  {
    "id": "ksk-299981",
    "group": "cooling",
    "name": "Охлаждение процессора Jonsbo CR-1400 BLACK ARGB 4 трубок 4pin + argb",
    "price": 999,
    "brand": "Jonsbo",
    "article": ""
  },
  {
    "id": "ksk-265607",
    "group": "cpu",
    "name": "Процессор Intel Core i5-12400F OEM",
    "price": 11699,
    "brand": "Intel",
    "article": "CM8071504650609SRL5Z \\ CM8071504555318S RL4W"
  },
  {
    "id": "ksk-282594",
    "group": "cpu",
    "name": "Процессор AMD Ryzen 5 7500F OEM",
    "price": 11999,
    "brand": "AMD",
    "article": "100-000000597"
  },
  {
    "id": "ksk-195582",
    "group": "cpu",
    "name": "Процессор AMD Ryzen 7 7800X3D OEM",
    "price": 31699,
    "brand": "AMD",
    "article": "100-000000910"
  },
  {
    "id": "ksk-286988",
    "group": "expansion",
    "name": "Сетевой адаптер WiFi TP-Link Archer T4E AC1200 PCI Ex 2ант.",
    "price": 4199,
    "brand": "TP-Link",
    "article": "ARCHER T4E"
  },
  {
    "id": "ksk-253619",
    "group": "expansion",
    "name": "Wi-Fi адаптер + Bluetooth TP-LINK Archer TX55E",
    "price": 4699,
    "brand": "TP-Link",
    "article": "TX55E"
  }
];
export {categories, subcategories, products};
