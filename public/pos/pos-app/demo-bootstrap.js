/**
 * Purelk POS — Online Demo Bootstrap & Desktop Bridge Shim
 * 1. Emulates window.purelkDesktop (with a live thermal receipt preview modal).
 * 2. Pre-seeds IndexedDB (RetailPOS_DB_v4) with realistic LKR demo data if empty
 *    or when ?reset=1 is passed.
 * 3. Dynamically imports the unmodified Purelk POS 0.1.0 production bundle.
 */

const DB_NAME = 'RetailPOS_DB_v4';
const DB_VERSION = 6;
const STORES = [
  'categories',
  'products',
  'transactions',
  'settings',
  'staff',
  'shifts',
  'shopProfile',
  'shopProfileVersions',
  'discountPolicy',
  'auditLog',
  'refunds',
  'refundPolicy',
  'stockMovements',
  'terminalSettings',
];

const DEMO_PRINTER_NAME = 'Thermal 80mm (Online Preview)';

/* ------------------------------------------------------------------ */
/* 1. Thermal Receipt Preview Modal (replaces silent Windows printing) */
/* ------------------------------------------------------------------ */
function ensureModalStyles() {
  if (document.getElementById('purelk-demo-print-styles')) return;
  const style = document.createElement('style');
  style.id = 'purelk-demo-print-styles';
  style.textContent = `
    .plk-print-backdrop {
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(15, 23, 42, 0.68);
      backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center;
      padding: 20px; font-family: system-ui, -apple-system, sans-serif;
    }
    .plk-print-dialog {
      background: #ffffff; border-radius: 16px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
      width: 100%; max-width: 440px; max-height: 90vh;
      display: flex; flex-direction: column; overflow: hidden;
      border: 1px solid #e2e8f0;
    }
    .plk-print-header {
      padding: 14px 18px; border-bottom: 1px solid #e2e8f0;
      display: flex; align-items: center; justify-content: space-between;
      background: #f8fafc;
    }
    .plk-print-title {
      font-size: 14px; font-weight: 700; color: #0f172a; margin: 0;
      display: flex; align-items: center; gap: 8px;
    }
    .plk-print-dot {
      width: 8px; height: 8px; border-radius: 999px; background: #16a34a;
      display: inline-block;
    }
    .plk-print-sub {
      font-size: 11px; color: #64748b; margin: 2px 0 0;
    }
    .plk-print-body {
      background: #e2e8f0; padding: 18px; overflow: auto;
      display: flex; justify-content: center; flex: 1;
    }
    .plk-print-paper {
      background: #ffffff; width: 320px; min-height: 220px;
      border-radius: 4px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);
      border: none;
    }
    .plk-print-footer {
      padding: 12px 18px; border-top: 1px solid #e2e8f0;
      display: flex; justify-content: flex-end; gap: 8px; background: #ffffff;
    }
    .plk-print-btn {
      padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600;
      cursor: pointer; border: 1px solid #cbd5e1; background: #ffffff; color: #334155;
      transition: background 0.15s ease;
    }
    .plk-print-btn:hover { background: #f1f5f9; }
    .plk-print-btn-primary {
      background: #16a34a; border-color: #16a34a; color: #ffffff;
    }
    .plk-print-btn-primary:hover { background: #15803d; }
  `;
  document.head.appendChild(style);
}

function showReceiptPreview(html) {
  ensureModalStyles();
  const existing = document.getElementById('purelk-demo-print-modal');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.id = 'purelk-demo-print-modal';
  backdrop.className = 'plk-print-backdrop';

  const dialog = document.createElement('div');
  dialog.className = 'plk-print-dialog';

  const header = document.createElement('div');
  header.className = 'plk-print-header';
  header.innerHTML = `
    <div>
      <p class="plk-print-title"><span class="plk-print-dot"></span> Thermal Receipt Preview</p>
      <p class="plk-print-sub">On Windows desktop, this prints silently to your 58mm/80mm printer.</p>
    </div>
  `;

  const body = document.createElement('div');
  body.className = 'plk-print-body';

  const frame = document.createElement('iframe');
  frame.className = 'plk-print-paper';
  frame.title = 'Thermal Receipt Preview';
  frame.setAttribute('sandbox', 'allow-same-origin allow-modals');
  frame.srcdoc = html;
  frame.addEventListener('load', () => {
    try {
      const h = frame.contentDocument?.documentElement?.scrollHeight || 360;
      frame.style.height = Math.min(Math.max(h + 24, 240), 560) + 'px';
    } catch (_) {
      frame.style.height = '420px';
    }
  });
  body.appendChild(frame);

  const footer = document.createElement('div');
  footer.className = 'plk-print-footer';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'plk-print-btn';
  closeBtn.textContent = 'Close';
  closeBtn.addEventListener('click', () => backdrop.remove());

  const printBtn = document.createElement('button');
  printBtn.type = 'button';
  printBtn.className = 'plk-print-btn plk-print-btn-primary';
  printBtn.textContent = 'Print via Browser';
  printBtn.addEventListener('click', () => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } catch (_) {
      window.print();
    }
  });

  footer.append(closeBtn, printBtn);
  dialog.append(header, body, footer);
  backdrop.appendChild(dialog);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.remove();
  });
  document.body.appendChild(backdrop);
}

window.purelkDesktop = {
  isDesktop: true,
  platform: 'web-demo',
  getInfo: async () => ({ version: '0.1.0 (Demo)', platform: 'web-demo' }),
  getPrinters: async () => [
    {
      name: DEMO_PRINTER_NAME,
      displayName: DEMO_PRINTER_NAME,
      description: 'Simulated thermal printer for online preview',
      status: 0,
      isDefault: true,
    },
  ],
  printHtml: async (options) => {
    if (!options || typeof options.html !== 'string') {
      return { ok: false, error: 'Invalid receipt HTML' };
    }
    showReceiptPreview(options.html);
    return { ok: true, error: null };
  },
};

/* ------------------------------------------------------------------ */
/* 2. IndexedDB Helpers & PBKDF2-SHA256 PIN Hashing (matches POS app) */
/* ------------------------------------------------------------------ */
function generateSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPin(pin, saltHex) {
  const enc = new TextEncoder().encode(pin);
  const salt = new Uint8Array(saltHex.match(/.{1,2}/g).map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey('raw', enc, { name: 'PBKDF2' }, false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 10000, hash: 'SHA-256' },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
}

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: 'id' });
        }
      }
    };
    req.onblocked = () => {
      reject(new Error('Database upgrade blocked by another open tab.'));
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    req.onerror = () => reject(req.error);
  });
}

function clearAllStores(db) {
  const names = Array.from(db.objectStoreNames);
  if (names.length === 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, 'readwrite');
    for (const name of names) tx.objectStore(name).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Clear transaction aborted'));
  });
}

function countStore(db, storeName) {
  return new Promise((resolve, reject) => {
    const req = db.transaction(storeName, 'readonly').objectStore(storeName).count();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function putAll(db, storeName, items) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    for (const item of items) store.put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function seedDemoDataIfNeeded() {
  const params = new URLSearchParams(window.location.search);
  const shouldReset = params.get('reset') === '1';

  if (shouldReset || params.has('t')) {
    params.delete('reset');
    params.delete('t');
    const cleanUrl =
      window.location.pathname + (params.toString() ? '?' + params.toString() : '') + window.location.hash;
    window.history.replaceState({}, '', cleanUrl);
  }

  const db = await Promise.race([
    openDb(),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('IndexedDB open timed out. Please refresh the page.')), 5000)
    ),
  ]);

  try {
    if (shouldReset) {
      await clearAllStores(db);
      try {
        localStorage.removeItem('lastProfileSyncAt');
      } catch (_) {}
    } else {
      const staffCount = await countStore(db, 'staff');
      if (staffCount > 0) {
        return; // Already initialized — preserve visitor's demo progress
      }
    }

    const now = Date.now();
    const versionId = crypto.randomUUID();

    // Staff (Manager PIN: 123456, Cashier PIN: 1234)
    const mgrSalt = generateSalt();
    const mgrHash = await hashPin('123456', mgrSalt);
    const cashSalt = generateSalt();
    const cashHash = await hashPin('1234', cashSalt);

    const staff = [
      {
        id: 'demo-manager-1',
        name: 'Kasun Perera',
        role: 'manager',
        pinHash: mgrHash,
        pinSalt: mgrSalt,
        active: true,
        canGiveDiscounts: true,
        canApplyDiscount: true,
        maxDiscountPercent: 30,
        canApplyBillDiscount: true,
        maxBillDiscountPercent: 20,
        canRefund: true,
        updated_at: now,
        deleted_at: null,
      },
      {
        id: 'demo-cashier-1',
        name: 'Nimali Silva',
        role: 'cashier',
        pinHash: cashHash,
        pinSalt: cashSalt,
        active: true,
        canGiveDiscounts: true,
        canApplyDiscount: true,
        maxDiscountPercent: 10,
        canApplyBillDiscount: true,
        maxBillDiscountPercent: 5,
        canRefund: true,
        updated_at: now,
        deleted_at: null,
      },
    ];

    const settings = {
      id: 'global',
      shopName: 'Purelk Demo Mart',
      currency: 'LKR',
      taxRate: 0,
      receiptFooter: 'Thank you for shopping at Purelk Demo Mart!',
      nextReceiptSeq: 1042,
      failedAttempts: 0,
      lockoutUntil: 0,
      updated_at: now,
    };

    const shopProfile = {
      id: 'shop-profile',
      currentVersionId: versionId,
      shopName: 'Purelk Demo Mart',
      tagline: 'Fresh Daily Essentials',
      addressLines: ['No. 42, Galle Road', 'Colombo 03, Sri Lanka'],
      phones: ['011 234 5678'],
      email: 'hello@purelk.lk',
      website: 'www.purelk.lk',
      taxRegistrationNo: '',
      logoDataUrl: '',
      logoPrintDataUrl: '',
      receiptHeaderNote: 'Sample Demo Receipt',
      receiptFooter: 'Thank you for shopping at Purelk Demo Mart!',
      showPoweredByPurelk: true,
      paperWidthMm: 80,
      profileVersion: '1.0',
      source: 'local',
    };

    const shopProfileVersion = {
      ...shopProfile,
      id: versionId,
      effectiveFrom: now,
    };

    const terminalSettings = {
      id: 'this-terminal',
      printerName: DEMO_PRINTER_NAME,
      silentPrint: true,
      updated_at: now,
    };

    const discountPolicy = {
      id: 'global',
      enabled: true,
      presets: [5, 10, 15, 20],
      allowCustomPercent: true,
      hardCapPercent: 30,
      billHardCapPercent: 20,
      requireReason: false,
      reasons: [
        { id: '1', label: 'Damaged item', active: true, requiresNote: false },
        { id: '2', label: 'Near expiry', active: true, requiresNote: false },
        { id: '3', label: 'Staff discount', active: true, requiresNote: false },
        { id: '4', label: 'Loyal customer', active: true, requiresNote: false },
      ],
      version: '1.0',
      source: 'local',
      updated_at: now,
    };

    const refundPolicy = {
      id: 'global',
      refundsEnabled: true,
      windowDays: 30,
      cashierLimit: 500000, // Rs. 5,000.00
      reasons: [
        { label: 'Damaged item', active: true, requiresNote: false },
        { label: 'Wrong item', active: true, requiresNote: false },
        { label: 'Customer changed mind', active: true, requiresNote: false },
        { label: 'Price error', active: true, requiresNote: false },
        { label: 'Other with a note', active: true, requiresNote: true },
      ],
      source: 'local',
      version: '1.0.0',
      updated_at: now,
    };

    const categories = [
      { id: 'bakery', name: 'Bakery', iconName: 'Croissant', updated_at: now, deleted_at: null },
      { id: 'beverages', name: 'Beverages', iconName: 'Coffee', updated_at: now, deleted_at: null },
      { id: 'snacks', name: 'Snacks', iconName: 'Cookie', updated_at: now, deleted_at: null },
      { id: 'produce', name: 'Produce', iconName: 'Apple', updated_at: now, deleted_at: null },
      { id: 'dairy', name: 'Dairy', iconName: 'Milk', updated_at: now, deleted_at: null },
      { id: 'pantry', name: 'Pantry', iconName: 'Package', updated_at: now, deleted_at: null },
    ];

    const colors = {
      bakery: 'bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-300',
      beverages: 'bg-blue-100 hover:bg-blue-200 text-blue-800 border-blue-300',
      snacks: 'bg-orange-100 hover:bg-orange-200 text-orange-800 border-orange-300',
      produce: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-300',
      dairy: 'bg-purple-100 hover:bg-purple-200 text-purple-800 border-purple-300',
      pantry: 'bg-rose-100 hover:bg-rose-200 text-rose-800 border-rose-300',
    };

    const catalog = [
      ['Butter Croissant', 'bakery', 28000, 32, 'PLK-BAK-001'],
      ['Sourdough Loaf', 'bakery', 68000, 14, 'PLK-BAK-002'],
      ['Chocolate Muffin', 'bakery', 36000, 24, 'PLK-BAK-003'],
      ['Ceylon Milk Tea', 'beverages', 18000, 60, 'PLK-BEV-001'],
      ['Iced Coffee Bottle', 'beverages', 45000, 28, 'PLK-BEV-002'],
      ['Ginger Beer 500ml', 'beverages', 20000, 45, 'PLK-BEV-003'],
      ['Drinking Water 1L', 'beverages', 13000, 80, 'PLK-BEV-004'],
      ['Butter Cookies 200g', 'snacks', 49000, 22, 'PLK-SNK-001'],
      ['Roasted Cashew 100g', 'snacks', 75000, 18, 'PLK-SNK-002'],
      ['Cassava Chips', 'snacks', 16000, 36, 'PLK-SNK-003'],
      ['Green Apples (Pack)', 'produce', 64000, 16, 'PLK-PRO-001'],
      ['Red Onions 500g', 'produce', 32000, 25, 'PLK-PRO-002'],
      ['Fresh Milk 1L', 'dairy', 52000, 30, 'PLK-DAI-001'],
      ['Curd Clay Pot', 'dairy', 42000, 15, 'PLK-DAI-002'],
      ['Cheddar Cheese 200g', 'dairy', 98000, 12, 'PLK-DAI-003'],
      ['Samba Rice 1kg', 'pantry', 26000, 50, 'PLK-PAN-001'],
      ['Ceylon Black Tea 200g', 'pantry', 56000, 34, 'PLK-PAN-002'],
      ['Coconut Oil 500ml', 'pantry', 89000, 19, 'PLK-PAN-003'],
      ['Artisan Bee Honey 250ml', 'pantry', 145000, 3, 'PLK-PAN-004'],
      ['Milk Bread', 'bakery', 24000, 20, 'PLK-BAK-004'],
    ];

    const products = catalog.map(([name, category, price, stock, sku], idx) => ({
      id: `demo-prod-${idx + 1}`,
      name,
      category,
      price,
      stock,
      sku,
      color: colors[category],
      updated_at: now,
      deleted_at: null,
    }));

    const auditLog = [
      {
        id: 'demo-audit-1',
        action: 'INITIAL_SETUP',
        staffId: 'demo-manager-1',
        staffName: 'Kasun Perera',
        detail: { note: 'Online demo store pre-loaded with sample LKR catalog' },
        terminalId: 'demo-terminal',
        shiftId: 'no-shift',
        createdAt: now - 3600000,
        synced: false,
      },
    ];

    await Promise.all([
      putAll(db, 'staff', staff),
      putAll(db, 'settings', [settings]),
      putAll(db, 'shopProfile', [shopProfile]),
      putAll(db, 'shopProfileVersions', [shopProfileVersion]),
      putAll(db, 'terminalSettings', [terminalSettings]),
      putAll(db, 'discountPolicy', [discountPolicy]),
      putAll(db, 'refundPolicy', [refundPolicy]),
      putAll(db, 'categories', categories),
      putAll(db, 'products', products),
      putAll(db, 'auditLog', auditLog),
    ]);
  } finally {
    db.close();
  }
}

/* Listen for reset message from parent demo wrapper */
window.addEventListener('message', (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.data && event.data.type === 'PURELK_DEMO_RESET') {
    const url = new URL(window.location.href);
    url.searchParams.set('reset', '1');
    window.location.replace(url.toString());
  }
});

/* Boot: wait for seed before mounting the React POS bundle */
(async () => {
  try {
    await seedDemoDataIfNeeded();
  } catch (err) {
    console.warn('Demo pre-seed warning (falling back to app boot):', err);
  }
  try {
    await import('./assets/index-3tqWFOsl.js');
  } catch (err) {
    console.error('Failed to load Purelk POS bundle:', err);
    const root = document.getElementById('root');
    if (root) {
      root.innerHTML =
        '<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-family:system-ui,sans-serif;color:#111;background:#f3f0e9;padding:24px;text-align:center;">' +
        '<strong>Could not start the demo right now.</strong>' +
        '<span style="font-size:13px;color:#555;">Please refresh this page to reload Purelk POS.</span>' +
        '<button id="plk-reload-btn" type="button" style="padding:8px 16px;border-radius:999px;border:none;background:#111;color:#fff;font-weight:600;cursor:pointer;">Reload Demo</button>' +
        '</div>';
      document.getElementById('plk-reload-btn')?.addEventListener('click', () => window.location.reload());
    }
  }
})();
