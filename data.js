/**
 * Core ERP & Restaurant Data Store + Double-Entry Accounting Engine
 * Persists automatically to localStorage with one-click reset.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'kulmiye_rms_erp_v2';

  const ALL_ERP_MODULES = [
    { id: 'overview', labelSo: 'Dashboard Guud', labelEn: 'Dashboard' },
    { id: 'accounting', labelSo: 'Accounting & Balance Sheet', labelEn: 'Accounting & Balance Sheet' },
    { id: 'finance', labelSo: 'Finance', labelEn: 'Finance' },
    { id: 'cash', labelSo: 'Cash Management', labelEn: 'Cash Management' },
    { id: 'hrm', labelSo: 'HRM & Payroll', labelEn: 'HRM & Payroll' },
    { id: 'marketing', labelSo: 'Marketing & Promos', labelEn: 'Marketing & Promos' },
    { id: 'supply', labelSo: 'Supply Chain', labelEn: 'Supply Chain' },
    { id: 'delivery', labelSo: 'Delivery', labelEn: 'Delivery' },
    { id: 'qr', labelSo: 'QR Studio', labelEn: 'QR Studio' },
    { id: 'chatbot', labelSo: 'AI Chatbot', labelEn: 'AI Chatbot' },
    { id: 'permissions', labelSo: 'User Permissions (CEO)', labelEn: 'User Permissions (CEO)' }
  ];

  const DELIVERY_ZONES = [
    { id: 'hodan', nameSo: 'Hodan / KM4', nameEn: 'Hodan / KM4', fee: 2.5, eta: '20-25 min', x: 46, y: 52 },
    { id: 'waberi', nameSo: 'Waaberi / Garoonka', nameEn: 'Waberi / Airport Rd', fee: 3.0, eta: '25-30 min', x: 64, y: 68 },
    { id: 'hamar', nameSo: 'Xamar Weyne / Xeebta', nameEn: 'Hamar Weyne / Coast', fee: 3.5, eta: '30-35 min', x: 76, y: 42 },
    { id: 'howlwadaag', nameSo: 'Howlwadaag / Bakaaraha', nameEn: 'Howlwadaag / Bakara', fee: 2.5, eta: '20-30 min', x: 34, y: 34 },
    { id: 'yaqshid', nameSo: 'Yaqshid / Madina', nameEn: 'Yaqshid / Medina', fee: 4.0, eta: '35-45 min', x: 24, y: 66 }
  ];

  function createInitialState() {
    return {
      lang: 'so',
      activeView: 'website', // 'website' | 'dashboard'
      activeDashTab: 'overview',
      activeTableQr: null, // e.g., 4 when scanning Table 4 QR
      currentUser: null, // Logged-in ERP user id (null until login)
      appliedPromo: null,
      cart: [],

      // Role-Based Access Control (CEO at top; shared default password '123')
      users: [
        {
          id: 'ceo',
          username: 'ceo',
          fullName: 'Maxamed Xasan (CEO)',
          roleTitle: 'CEO / Chief Executive Officer',
          tier: 'Top Executive',
          password: '123',
          active: true,
          permissions: ['overview', 'accounting', 'finance', 'cash', 'hrm', 'marketing', 'supply', 'delivery', 'qr', 'chatbot', 'permissions']
        },
        {
          id: 'finance',
          username: 'finance',
          fullName: 'Hodan Cabdullaahi (Finance)',
          roleTitle: 'Finance Manager',
          tier: 'Department Head',
          password: '123',
          active: true,
          permissions: ['overview', 'finance', 'cash', 'accounting', 'chatbot']
        },
        {
          id: 'accounting',
          username: 'accounting',
          fullName: 'Cabdirashiid Warsame (Accounting)',
          roleTitle: 'Chief Accountant',
          tier: 'Department Head',
          password: '123',
          active: true,
          permissions: ['overview', 'accounting', 'cash', 'finance', 'chatbot']
        },
        {
          id: 'hrm',
          username: 'hrm',
          fullName: 'Fartuun Cali (HRM)',
          roleTitle: 'HRM & Payroll Manager',
          tier: 'Department Head',
          password: '123',
          active: true,
          permissions: ['overview', 'hrm', 'chatbot']
        },
        {
          id: 'marketing',
          username: 'marketing',
          fullName: 'Sahra Ibraahim (Marketing)',
          roleTitle: 'Marketing & Growth Lead',
          tier: 'Department Head',
          password: '123',
          active: true,
          permissions: ['overview', 'marketing', 'qr', 'delivery', 'chatbot']
        },
        {
          id: 'staff',
          username: 'staff',
          fullName: 'Yusuf & Floor Staff (Other Users)',
          roleTitle: 'Operations / Cashier / Kitchen Staff',
          tier: 'Standard User',
          password: '123',
          active: true,
          permissions: ['overview', 'supply', 'delivery', 'qr', 'chatbot']
        }
      ],

      campaigns: [
        { id: 'CMP-01', name: 'Mogadishu Weekend Feast', channel: 'Instagram & TikTok', code: 'KULMIYE10', discountPct: 10, budget: 600, spent: 340, conversions: 64, active: true },
        { id: 'CMP-02', name: 'Somali Heritage Dinner Promo', channel: 'WhatsApp Broadcast', code: 'SOOMAALI15', discountPct: 15, budget: 500, spent: 280, conversions: 41, active: true },
        { id: 'CMP-03', name: 'QR Table Scan Welcome', channel: 'In-Store QR Tents', code: 'WELCOME5', discountPct: 5, budget: 350, spent: 190, conversions: 89, active: true }
      ],

      menu: [
        {
          id: 'dish-1',
          category: 'somali',
          nameSo: 'Bariis Iskukaris & Hilib Ari',
          nameEn: 'Somali Spiced Rice & Roasted Lamb',
          descSo: 'Bariis basmati ah oo xawaash iyo yicib lagu kariyay, laguna daray hilib ari duban oo jilicsan iyo salad cusub.',
          descEn: 'Fragrant saffron-spiced basmati rice topped with toasted almonds, served alongside tender slow-roasted lamb and garden salad.',
          price: 16.50,
          prepMin: 18,
          calories: '780 kcal',
          rating: 4.9,
          badgeSo: 'Ugu Caansan',
          badgeEn: 'Bestseller',
          image: 'assets/images/bariis-iskukaris.jpg',
          recipe: [
            { invId: 'INV-01', qty: 0.02 },
            { invId: 'INV-02', qty: 0.35 },
            { invId: 'INV-08', qty: 0.05 }
          ]
        },
        {
          id: 'dish-2',
          category: 'somali',
          nameSo: 'Kalluun Duban & Salmon Platter',
          nameEn: 'Herb-Crusted Salmon & Spiced Fish',
          descSo: 'Kalluun cusub iyo salmon geedo udgoon lagu dubay, liin la dubay, yaanyo iyo bariis udgoon.',
          descEn: 'Charred herb-crusted Atlantic salmon and spiced white fish fillet with roasted cherry tomatoes, charred lemon, and herbed basmati.',
          price: 21.50,
          prepMin: 20,
          calories: '640 kcal',
          rating: 4.9,
          badgeSo: 'Badda Cusub',
          badgeEn: 'Chef Special',
          image: 'assets/images/grilled-fish.jpg',
          recipe: [
            { invId: 'INV-04', qty: 0.40 },
            { invId: 'INV-01', qty: 0.015 },
            { invId: 'INV-07', qty: 0.15 }
          ]
        },
        {
          id: 'dish-3',
          category: 'grill',
          nameSo: 'Chargrilled Ribeye Steak',
          nameEn: 'Chargrilled Ribeye Steak',
          descSo: 'Hilib lo’aad Ribeye ah oo dhuxul lagu dubay, subag toonta leh, baradho la dubay iyo asparagus.',
          descEn: 'Prime flame-grilled ribeye topped with melting herb garlic butter, served with rosemary baby potatoes and charred asparagus.',
          price: 24.00,
          prepMin: 22,
          calories: '860 kcal',
          rating: 4.8,
          badgeSo: 'Hilib Sare',
          badgeEn: 'Prime Cut',
          image: 'assets/images/grilled-steak.jpg',
          recipe: [
            { invId: 'INV-03', qty: 0.38 },
            { invId: 'INV-07', qty: 0.25 },
            { invId: 'INV-09', qty: 0.06 }
          ]
        },
        {
          id: 'dish-4',
          category: 'fast',
          nameSo: 'Chicken Shawarma & Garlic Toum',
          nameEn: 'Spiced Chicken Shawarma Platter',
          descSo: 'Digaag xawaash leh oo la duubay, suugo toon ah (Toum), khudaar qasac ah iyo baradho shiilan.',
          descEn: 'Diagonally sliced spiced chicken wrap served with whipped garlic toum, pickled turnips, fresh parsley, and crispy golden fries.',
          price: 12.00,
          prepMin: 12,
          calories: '690 kcal',
          rating: 4.8,
          badgeSo: 'Diyaar Degdeg',
          badgeEn: 'Quick Favorite',
          image: 'assets/images/chicken-shawarma.jpg',
          recipe: [
            { invId: 'INV-05', qty: 0.30 },
            { invId: 'INV-06', qty: 1 },
            { invId: 'INV-07', qty: 0.15 }
          ]
        },
        {
          id: 'dish-5',
          category: 'fast',
          nameSo: 'Double Smash Cheeseburger',
          nameEn: 'Double Smash Brioche Burger',
          descSo: 'Laba hilib lo’aad oo la shiilay, jiis cheddar ah oo dhalaalay, rooti brioche ah iyo baradho.',
          descEn: 'Double seared beef patties layered with aged melted cheddar, crisp lettuce, vine tomato, house sauce in toasted brioche with fries.',
          price: 13.50,
          prepMin: 14,
          calories: '910 kcal',
          rating: 4.7,
          badgeSo: 'Macmiilka Jecel',
          badgeEn: 'Popular',
          image: 'assets/images/gourmet-burger.jpg',
          recipe: [
            { invId: 'INV-03', qty: 0.22 },
            { invId: 'INV-06', qty: 1 },
            { invId: 'INV-09', qty: 0.08 }
          ]
        },
        {
          id: 'dish-6',
          category: 'drinks',
          nameSo: 'Fresh Golden Mango Smoothie',
          nameEn: 'Fresh Golden Mango Smoothie',
          descSo: 'Cambe cusub oo dabiici ah, baraf iyo caleen nacnaac ah oo qabow.',
          descEn: 'Velvety cold-blended ripe tropical mango smoothie finished with fresh garden mint leaves.',
          price: 5.50,
          prepMin: 5,
          calories: '210 kcal',
          rating: 4.9,
          badgeSo: 'Dabiici 100%',
          badgeEn: 'Fresh Pressed',
          image: 'assets/images/fresh-mango.jpg',
          recipe: [
            { invId: 'INV-07', qty: 0.35 }
          ]
        },
        {
          id: 'dish-7',
          category: 'drinks',
          nameSo: 'Shaah Xawaash Soomaali (Spiced Chai)',
          nameEn: 'Spiced Somali Milk Shaah',
          descSo: 'Shaah caano leh oo lagu kariyay hayl, qorfe, dhagayare iyo sanjabiil.',
          descEn: 'Steaming aromatic Somali milk tea brewed slowly with green cardamom pods, cloves, and whole Ceylon cinnamon.',
          price: 3.50,
          prepMin: 5,
          calories: '140 kcal',
          rating: 5.0,
          badgeSo: 'Hidde & Dhaqan',
          badgeEn: 'Authentic',
          image: 'assets/images/somali-shaah.jpg',
          recipe: [
            { invId: 'INV-08', qty: 0.05 },
            { invId: 'INV-09', qty: 0.08 }
          ]
        },
        {
          id: 'dish-8',
          category: 'dessert',
          nameSo: 'Pistachio Kunafa Royale',
          nameEn: 'Crispy Pistachio Kunafa',
          descSo: 'Kunaafa dahabi ah oo qolof leh, jiis macaan iyo pistachio shiidan oo malab lagu daadiyay.',
          descEn: 'Golden crisp kataifi pastry layered with warm melted cheese, crushed green pistachios, and fragrant blossom honey syrup.',
          price: 8.50,
          prepMin: 10,
          calories: '480 kcal',
          rating: 4.9,
          badgeSo: 'Macaanka Gaarka',
          badgeEn: 'House Dessert',
          image: 'assets/images/pistachio-kunafa.jpg',
          recipe: [
            { invId: 'INV-10', qty: 0.25 },
            { invId: 'INV-09', qty: 0.1 }
          ]
        },
        {
          id: 'dish-9',
          category: 'dessert',
          nameSo: 'Molten Chocolate Lava & Gelato',
          nameEn: 'Molten Chocolate Lava Cake',
          descSo: 'Keeg shukulaato ah oo gudaha ka dhalaalsan laguna dul saaray jalaato vanilla ah.',
          descEn: 'Warm dark cocoa cake with a flowing molten chocolate center crowned with Madagascar vanilla bean ice cream.',
          price: 9.00,
          prepMin: 12,
          calories: '540 kcal',
          rating: 4.8,
          badgeSo: 'Kulul & Qabow',
          badgeEn: 'Warm & Cold',
          image: 'assets/images/chocolate-lava.jpg',
          recipe: [
            { invId: 'INV-10', qty: 0.20 },
            { invId: 'INV-09', qty: 0.15 }
          ]
        }
      ],

      // Supply Chain Inventory (Exact total value = $14,200.00 matching GL 1200)
      inventory: [
        { id: 'INV-01', nameSo: 'Bariis Basmati Sella (25kg)', nameEn: 'Basmati Sella Rice (25kg Bag)', category: 'Grains & Staples', qty: 60, unit: 'bags', reorderLevel: 20, unitCost: 35.00, supplierId: 'SUP-1' },
        { id: 'INV-02', nameSo: 'Hilib Ari Cusub (kg)', nameEn: 'Fresh Lamb & Goat Cuts (kg)', category: 'Proteins', qty: 180, unit: 'kg', reorderLevel: 50, unitCost: 11.50, supplierId: 'SUP-2' },
        { id: 'INV-03', nameSo: 'Hilib Lo’aad Ribeye (kg)', nameEn: 'Prime Beef Ribeye (kg)', category: 'Proteins', qty: 110, unit: 'kg', reorderLevel: 30, unitCost: 18.00, supplierId: 'SUP-2' },
        { id: 'INV-04', nameSo: 'Kalluun Salmon & Snapper (kg)', nameEn: 'Fresh Salmon & Snapper (kg)', category: 'Seafood', qty: 95, unit: 'kg', reorderLevel: 30, unitCost: 16.00, supplierId: 'SUP-3' },
        { id: 'INV-05', nameSo: 'Digaag Shawarma Cuts (kg)', nameEn: 'Spiced Chicken Fillets (kg)', category: 'Proteins', qty: 220, unit: 'kg', reorderLevel: 60, unitCost: 6.50, supplierId: 'SUP-2' },
        { id: 'INV-06', nameSo: 'Rootiga Brioche & Flatbread', nameEn: 'Brioche Buns & Wraps (pack)', category: 'Bakery', qty: 24, unit: 'packs', reorderLevel: 40, unitCost: 12.50, supplierId: 'SUP-4' },
        { id: 'INV-07', nameSo: 'Cambe & Khudaar Cusub (kg)', nameEn: 'Fresh Mangoes & Produce (kg)', category: 'Produce', qty: 240, unit: 'kg', reorderLevel: 60, unitCost: 4.50, supplierId: 'SUP-1' },
        { id: 'INV-08', nameSo: 'Xawaash, Shaah & Subag', nameEn: 'Xawaash Spices, Tea & Ghee', category: 'Spices & Dry', qty: 140, unit: 'tins', reorderLevel: 30, unitCost: 10.00, supplierId: 'SUP-1' },
        { id: 'INV-09', nameSo: 'Jiis, Caano & Jalaato (tub)', nameEn: 'Artisan Cheese, Cream & Gelato', category: 'Dairy', qty: 18, unit: 'tubs', reorderLevel: 25, unitCost: 15.00, supplierId: 'SUP-4' },
        { id: 'INV-10', nameSo: 'Kunafa, Pistachio & Shukulaato', nameEn: 'Kunafa, Pistachio & Chocolate', category: 'Pastry & Nuts', qty: 82, unit: 'boxes', reorderLevel: 20, unitCost: 25.00, supplierId: 'SUP-4' }
      ],

      suppliers: [
        { id: 'SUP-1', name: 'Bakaaro Agro & Spice Traders', category: 'Grains, Produce & Spices', phone: '+252 61 554 2100', leadDays: 1, rating: 4.9, balanceOwed: 2400.00 },
        { id: 'SUP-2', name: 'Banadir Prime Meats Co.', category: 'Halal Lamb, Beef & Poultry', phone: '+252 61 778 9034', leadDays: 1, rating: 4.8, balanceOwed: 3500.00 },
        { id: 'SUP-3', name: 'Lido Ocean Catch Fisheries', category: 'Fresh Daily Seafood', phone: '+252 61 440 8821', leadDays: 1, rating: 4.9, balanceOwed: 1200.00 },
        { id: 'SUP-4', name: 'Al-Baraka Bakery & Dairy Hub', category: 'Bakery, Dairy & Pastry', phone: '+252 61 912 3305', leadDays: 2, rating: 4.7, balanceOwed: 1300.00 }
      ],

      purchaseOrders: [
        { id: 'PO-501', date: '2026-12-16', supplierId: 'SUP-4', invId: 'INV-06', qty: 50, unitCost: 12.50, total: 625.00, status: 'Pending' },
        { id: 'PO-502', date: '2026-12-17', supplierId: 'SUP-4', invId: 'INV-09', qty: 30, unitCost: 15.00, total: 450.00, status: 'Pending' },
        { id: 'PO-499', date: '2026-12-14', supplierId: 'SUP-2', invId: 'INV-02', qty: 100, unitCost: 11.50, total: 1150.00, status: 'Received' }
      ],

      // Chart of Accounts (Assets $132,000 = Liabilities $33,000 + Equity $99,000)
      accounts: [
        { code: '1010', nameSo: 'Sanduuqa Lacagta (Cash Till)', nameEn: 'Cash Register / Till', type: 'Asset', subtype: 'Current', balance: 4250.00 },
        { code: '1020', nameSo: 'Koontada Bangiga (Salaam/Premier)', nameEn: 'Business Bank Account', type: 'Asset', subtype: 'Current', balance: 38400.00 },
        { code: '1030', nameSo: 'EVC Plus / Mobile Money', nameEn: 'Mobile Money Wallet (EVC+)', type: 'Asset', subtype: 'Current', balance: 11850.00 },
        { code: '1100', nameSo: 'Lacagta Maqan (Accounts Receivable)', nameEn: 'Accounts Receivable', type: 'Asset', subtype: 'Current', balance: 2300.00 },
        { code: '1200', nameSo: 'Kaydka Cuntada (Inventory Asset)', nameEn: 'Food & Beverage Inventory', type: 'Asset', subtype: 'Current', balance: 14200.00 },
        { code: '1510', nameSo: 'Qalabka Jikada (Kitchen Equipment)', nameEn: 'Kitchen Equipment & Ovens', type: 'Asset', subtype: 'Fixed', balance: 46000.00 },
        { code: '1520', nameSo: 'Alaabta Miisaska & Gaadiidka', nameEn: 'Furniture, POS & Delivery Fleet', type: 'Asset', subtype: 'Fixed', balance: 22000.00 },
        { code: '1590', nameSo: 'Qiimo-dhaca Qalabka (Accum. Depr.)', nameEn: 'Accumulated Depreciation', type: 'Asset', subtype: 'Fixed', balance: -7000.00 },

        { code: '2010', nameSo: 'Deynta Alaab-qeybiyeyaasha (AP)', nameEn: 'Accounts Payable (Suppliers)', type: 'Liability', subtype: 'Current', balance: 8400.00 },
        { code: '2100', nameSo: 'Mushaharka La Sugayo (Accrued Wages)', nameEn: 'Accrued Payroll & Wages', type: 'Liability', subtype: 'Current', balance: 4600.00 },
        { code: '2200', nameSo: 'Canshuurta Iibka (Sales Tax 5%)', nameEn: 'Sales Tax Payable (5%)', type: 'Liability', subtype: 'Current', balance: 1500.00 },
        { code: '2500', nameSo: 'Daynta Qalabka (Long-Term Loan)', nameEn: 'Equipment Term Loan', type: 'Liability', subtype: 'LongTerm', balance: 18500.00 },

        { code: '3010', nameSo: 'Raasamaalka Mulkiilaha (Capital)', nameEn: 'Owner’s Paid-In Capital', type: 'Equity', subtype: 'Equity', balance: 75000.00 },
        { code: '3020', nameSo: 'Faa’iidada Kaydsan (Retained Earnings)', nameEn: 'Retained Earnings', type: 'Equity', subtype: 'Equity', balance: 16200.00 },

        { code: '4010', nameSo: 'Iibka Cuntada & Cabitaanka', nameEn: 'Food & Beverage Sales', type: 'Revenue', subtype: 'Operating', balance: 36200.00 },
        { code: '4020', nameSo: 'Dakhliga Gaarsiinta (Delivery Fees)', nameEn: 'Delivery Fee Revenue', type: 'Revenue', subtype: 'Operating', balance: 2600.00 },

        { code: '5010', nameSo: 'Qiimaha Alaabta (COGS)', nameEn: 'Cost of Goods Sold (COGS)', type: 'Expense', subtype: 'COGS', balance: 13900.00 },
        { code: '5100', nameSo: 'Mushaharka Shaqaalaha (Payroll)', nameEn: 'Salaries & Wages', type: 'Expense', subtype: 'Operating', balance: 9800.00 },
        { code: '5200', nameSo: 'Kirada & Korontada (Rent & Utilities)', nameEn: 'Rent & Utilities', type: 'Expense', subtype: 'Operating', balance: 4200.00 },
        { code: '5300', nameSo: 'Suuqgeynta & Baakadaha', nameEn: 'Marketing & Packaging', type: 'Expense', subtype: 'Operating', balance: 1450.00 },
        { code: '5400', nameSo: 'Shidaalka & Dayactirka Gaarsiinta', nameEn: 'Delivery Fleet & Fuel', type: 'Expense', subtype: 'Operating', balance: 1650.00 }
      ],

      journalEntries: [
        {
          id: 'JE-101',
          date: '2026-12-17',
          ref: 'ORD-1040',
          memo: 'Daily POS & EVC Plus Sales Settlement',
          lines: [
            { code: '1030', debit: 1480.00, credit: 0 },
            { code: '1010', debit: 620.00, credit: 0 },
            { code: '4010', debit: 0, credit: 2000.00 },
            { code: '2200', debit: 0, credit: 100.00 }
          ]
        },
        {
          id: 'JE-102',
          date: '2026-12-17',
          ref: 'COGS-17',
          memo: 'Kitchen Ingredient Usage COGS Recognition',
          lines: [
            { code: '5010', debit: 710.00, credit: 0 },
            { code: '1200', debit: 0, credit: 710.00 }
          ]
        },
        {
          id: 'JE-103',
          date: '2026-12-16',
          ref: 'UTIL-DEC',
          memo: 'Monthly Electricity & Water Payment via Bank',
          lines: [
            { code: '5200', debit: 850.00, credit: 0 },
            { code: '1020', debit: 0, credit: 850.00 }
          ]
        }
      ],

      budgets: [
        { id: 'B-1', accountCode: '5010', nameSo: 'Alaabta Jikada (COGS)', nameEn: 'Food Ingredients (COGS)', monthlyLimit: 16000 },
        { id: 'B-2', accountCode: '5100', nameSo: 'Mushaharka Shaqaalaha', nameEn: 'Staff Payroll', monthlyLimit: 11000 },
        { id: 'B-3', accountCode: '5200', nameSo: 'Kirada & Korontada', nameEn: 'Rent & Utilities', monthlyLimit: 4500 },
        { id: 'B-4', accountCode: '5300', nameSo: 'Suuqgeynta & Baakadaha', nameEn: 'Marketing & Packaging', monthlyLimit: 2000 },
        { id: 'B-5', accountCode: '5400', nameSo: 'Shidaalka Gaarsiinta', nameEn: 'Delivery Fleet Fuel', monthlyLimit: 2200 }
      ],

      cashShift: {
        shiftId: 'SHF-2026-1218',
        cashier: 'Hodan Cabdullaahi',
        openedAt: '08:00 AM',
        openingFloat: 500.00,
        cashSalesToday: 385.00,
        cashInManual: 100.00,
        cashOutManual: 65.00,
        status: 'Open'
      },

      cashTransactions: [
        { id: 'CSH-881', time: '08:00', account: '1010', type: 'Float', desc: 'Morning Shift Opening Float Verified', amount: 500.00, user: 'Hodan C.' },
        { id: 'CSH-882', time: '10:15', account: '1030', type: 'In', desc: 'EVC Plus Order #ORD-1041 Settlement', amount: 39.38, user: 'System POS' },
        { id: 'CSH-883', time: '11:05', account: '1010', type: 'Out', desc: 'Petty Cash - Fresh Mint & Charcoal', amount: -65.00, user: 'Chef Axmed' },
        { id: 'CSH-884', time: '12:20', account: '1020', type: 'Transfer', desc: 'Daily Cash Vault Deposit to Bank', amount: 1200.00, user: 'Manager Farah' }
      ],

      employees: [
        { id: 'EMP-01', name: 'Axmed Maxamed Nuur', role: 'Executive Head Chef', dept: 'Kitchen', salary: 1850, phone: '+252 61 501 1122', status: 'Clocked In', shift: 'Morning (07:00-16:00)', overtimeHrs: 6, deductions: 0 },
        { id: 'EMP-02', name: 'Fartuun Xasan Cali', role: 'Sous Chef & Grill Master', dept: 'Kitchen', salary: 1350, phone: '+252 61 502 2233', status: 'Clocked In', shift: 'Morning (08:00-17:00)', overtimeHrs: 4, deductions: 0 },
        { id: 'EMP-03', name: 'Hodan Cabdullaahi', role: 'Head Cashier & Finance', dept: 'Finance', salary: 1200, phone: '+252 61 503 3344', status: 'Clocked In', shift: 'Morning (08:00-17:00)', overtimeHrs: 2, deductions: 25 },
        { id: 'EMP-04', name: 'Cumar Cabdiraxmaan', role: 'Restaurant Manager', dept: 'Management', salary: 2100, phone: '+252 61 504 4455', status: 'Clocked In', shift: 'Full Day (09:00-18:00)', overtimeHrs: 0, deductions: 0 },
        { id: 'EMP-05', name: 'Sahra Ibraahim Warsame', role: 'Senior Waitress (QR Floor)', dept: 'Service', salary: 850, phone: '+252 61 505 5566', status: 'Clocked In', shift: 'Morning (09:00-18:00)', overtimeHrs: 5, deductions: 0 },
        { id: 'EMP-06', name: 'Yusuf Cabdiqaadir', role: 'Lead Delivery Rider', dept: 'Delivery', salary: 780, phone: '+252 61 506 6677', status: 'On Delivery', shift: 'Shift A (10:00-19:00)', overtimeHrs: 8, deductions: 0 },
        { id: 'EMP-07', name: 'Khadar Maxamuud', role: 'Delivery Rider #2', dept: 'Delivery', salary: 720, phone: '+252 61 507 7788', status: 'Clocked In', shift: 'Shift B (12:00-21:00)', overtimeHrs: 3, deductions: 0 },
        { id: 'EMP-08', name: 'Nasteexo Warsame', role: 'Inventory & SCM Officer', dept: 'Supply Chain', salary: 950, phone: '+252 61 508 8899', status: 'Off Duty', shift: 'Evening (14:00-22:00)', overtimeHrs: 0, deductions: 0 }
      ],

      payrollRuns: [
        { id: 'PAY-2026-11', period: 'November 2026', totalPaid: 9650.00, staffCount: 8, paidAt: '2026-11-30', account: '1020' }
      ],

      riders: [
        { id: 'RID-1', name: 'Yusuf Cabdiqaadir', vehicle: 'Moto Bajaj #MG-441', phone: '+252 61 506 6677', status: 'On Trip', zone: 'Hodan / KM4', completedToday: 9, rating: 4.9, x: 52, y: 49 },
        { id: 'RID-2', name: 'Khadar Maxamuud', vehicle: 'Moto Bajaj #MG-809', phone: '+252 61 507 7788', status: 'Available', zone: 'Waaberi / Garoonka', completedToday: 7, rating: 4.8, x: 48, y: 46 },
        { id: 'RID-3', name: 'Bile Maxamed', vehicle: 'Moto Express #MG-219', phone: '+252 61 509 9900', status: 'On Trip', zone: 'Hamar Weyne', completedToday: 11, rating: 5.0, x: 69, y: 44 }
      ],

      orders: [
        {
          id: 'ORD-1042',
          createdAt: '2026-12-18 10:32',
          customerName: 'Cabdiwali Xirsi',
          customerPhone: '+252 61 884 1209',
          type: 'delivery', // 'delivery' | 'dine-in' | 'pickup'
          tableNo: null,
          zoneId: 'hodan',
          address: 'KM4, Agagaarka Safaaradda Jabuuti, Guri #14',
          paymentMethod: 'EVC Plus',
          items: [
            { dishId: 'dish-1', name: 'Bariis Iskukaris & Hilib Ari', qty: 2, price: 16.50 },
            { dishId: 'dish-6', name: 'Fresh Golden Mango Smoothie', qty: 2, price: 5.50 }
          ],
          subtotal: 44.00,
          deliveryFee: 2.50,
          tax: 2.20,
          total: 48.70,
          status: 'Out for Delivery', // 'Confirmed' | 'Preparing' | 'Ready' | 'Out for Delivery' | 'Delivered'
          riderId: 'RID-1'
        },
        {
          id: 'ORD-1041',
          createdAt: '2026-12-18 10:15',
          customerName: 'Miiska #4 (QR Guest)',
          customerPhone: '+252 61 332 7700',
          type: 'dine-in',
          tableNo: 4,
          zoneId: null,
          address: 'Dine-In Table #4',
          paymentMethod: 'EVC Plus',
          items: [
            { dishId: 'dish-3', name: 'Chargrilled Ribeye Steak', qty: 1, price: 24.00 },
            { dishId: 'dish-4', name: 'Chicken Shawarma & Garlic Toum', qty: 1, price: 12.00 },
            { dishId: 'dish-7', name: 'Shaah Xawaash Soomaali', qty: 2, price: 3.50 }
          ],
          subtotal: 43.00,
          deliveryFee: 0,
          tax: 2.15,
          total: 45.15,
          status: 'Preparing',
          riderId: null
        },
        {
          id: 'ORD-1040',
          createdAt: '2026-12-18 09:48',
          customerName: 'Aamina Jaamac',
          customerPhone: '+252 61 991 4401',
          type: 'delivery',
          tableNo: null,
          zoneId: 'hamar',
          address: 'Degmada Xamar Weyne, Wadada Via Roma',
          paymentMethod: 'Cash on Delivery',
          items: [
            { dishId: 'dish-2', name: 'Kalluun Duban & Salmon Platter', qty: 1, price: 21.50 },
            { dishId: 'dish-8', name: 'Pistachio Kunafa Royale', qty: 1, price: 8.50 }
          ],
          subtotal: 30.00,
          deliveryFee: 3.50,
          tax: 1.50,
          total: 35.00,
          status: 'Ready',
          riderId: 'RID-3'
        }
      ],

      reservations: [
        { id: 'RES-21', name: 'Eng. Maxamed Cabdi', phone: '+252 61 552 0011', date: '2026-12-18', time: '19:30', guests: 6, tableNo: 8, notes: 'Family Dinner' },
        { id: 'RES-22', name: 'Nimco Shire', phone: '+252 61 445 9910', date: '2026-12-18', time: '20:00', guests: 4, tableNo: 3, notes: 'Window seat preferred' }
      ],

      weeklyChartData: [
        { day: 'Sat', revenue: 4920, expense: 3210 },
        { day: 'Sun', revenue: 5410, expense: 3480 },
        { day: 'Mon', revenue: 4380, expense: 2990 },
        { day: 'Tue', revenue: 4790, expense: 3150 },
        { day: 'Wed', revenue: 5620, expense: 3600 },
        { day: 'Thu', revenue: 6490, expense: 3980 },
        { day: 'Fri', revenue: 7190, expense: 4180 }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.menu && parsed.accounts) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not load saved state:', e);
    }
    return createInitialState();
  }

  const AppState = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(AppState));
    } catch (e) {
      console.warn('Save failed:', e);
    }
  }

  function resetDemoState() {
    const fresh = createInitialState();
    Object.keys(AppState).forEach((k) => delete AppState[k]);
    Object.assign(AppState, fresh);
    saveState();
  }

  // --- Financial & Accounting Calculations ---
  function getAccount(code) {
    return AppState.accounts.find((a) => a.code === code);
  }

  function computeAccountingSummary() {
    const assets = AppState.accounts.filter((a) => a.type === 'Asset');
    const liabilities = AppState.accounts.filter((a) => a.type === 'Liability');
    const equityAccounts = AppState.accounts.filter((a) => a.type === 'Equity');
    const revenues = AppState.accounts.filter((a) => a.type === 'Revenue');
    const expenses = AppState.accounts.filter((a) => a.type === 'Expense');

    const round2 = (n) => Math.round(n * 100) / 100;
    const totalAssets = round2(assets.reduce((s, a) => s + a.balance, 0));
    const totalLiabilities = round2(liabilities.reduce((s, a) => s + a.balance, 0));
    const totalRevenue = round2(revenues.reduce((s, a) => s + a.balance, 0));
    const totalExpenses = round2(expenses.reduce((s, a) => s + a.balance, 0));
    const netIncome = round2(totalRevenue - totalExpenses);
    const totalEquityBase = round2(equityAccounts.reduce((s, a) => s + a.balance, 0));
    const totalEquity = round2(totalEquityBase + netIncome);
    const diff = Math.abs(totalAssets - (totalLiabilities + totalEquity));

    return {
      assets,
      liabilities,
      equityAccounts,
      revenues,
      expenses,
      totalAssets,
      totalLiabilities,
      totalRevenue,
      totalExpenses,
      netIncome,
      totalEquityBase,
      totalEquity,
      isBalanced: diff < 0.05
    };
  }

  /**
   * Posts a verified double-entry Journal Entry.
   * Updates account balances immediately according to normal balance rules:
   * - Asset & Expense: +Debit -Credit
   * - Liability, Equity & Revenue: -Debit +Credit
   */
  function postJournalEntry(ref, memo, lines, dateStr) {
    let sumDebit = 0;
    let sumCredit = 0;
    for (const l of lines) {
      sumDebit += Number(l.debit || 0);
      sumCredit += Number(l.credit || 0);
    }
    if (Math.abs(sumDebit - sumCredit) > 0.02 || sumDebit <= 0) {
      throw new Error('Journal entry is not balanced (Debits must equal Credits).');
    }

    for (const l of lines) {
      const acc = getAccount(l.code);
      if (!acc) continue;
      const d = Number(l.debit || 0);
      const c = Number(l.credit || 0);
      if (acc.type === 'Asset' || acc.type === 'Expense') {
        acc.balance = Number((acc.balance + d - c).toFixed(2));
      } else {
        acc.balance = Number((acc.balance - d + c).toFixed(2));
      }
    }

    const nextNum = 101 + AppState.journalEntries.length;
    AppState.journalEntries.unshift({
      id: 'JE-' + nextNum,
      date: dateStr || new Date().toISOString().slice(0, 10),
      ref,
      memo,
      lines: lines.map((l) => ({
        code: l.code,
        debit: Number((l.debit || 0).toFixed(2)),
        credit: Number((l.credit || 0).toFixed(2))
      }))
    });
    saveState();
  }

  function getDishMaxAvailable(dish) {
    if (!dish.recipe || dish.recipe.length === 0) return 99;
    let minPortions = 999;
    for (const ing of dish.recipe) {
      const item = AppState.inventory.find((i) => i.id === ing.invId);
      if (!item) return 0;
      const portions = Math.floor(item.qty / ing.qty);
      if (portions < minPortions) minPortions = portions;
    }
    return minPortions;
  }

  function calculateDishCogs(dish) {
    if (!dish.recipe) return dish.price * 0.35;
    let cost = 0;
    for (const ing of dish.recipe) {
      const item = AppState.inventory.find((i) => i.id === ing.invId);
      if (item) cost += ing.qty * item.unitCost;
    }
    return Number(cost.toFixed(2));
  }

  function placeCustomerOrder(payload) {
    // payload: { customerName, customerPhone, type, tableNo, zoneId, address, paymentMethod, cartItems }
    if (!payload.cartItems || payload.cartItems.length === 0) {
      throw new Error('Cart is empty');
    }

    let subtotal = 0;
    let totalCogs = 0;
    const orderItems = [];

    for (const ci of payload.cartItems) {
      const dish = AppState.menu.find((m) => m.id === ci.dishId);
      if (!dish) continue;
      subtotal += dish.price * ci.qty;
      const dishCost = calculateDishCogs(dish) * ci.qty;
      totalCogs += dishCost;
      orderItems.push({
        dishId: dish.id,
        name: AppState.lang === 'so' ? dish.nameSo : dish.nameEn,
        qty: ci.qty,
        price: dish.price
      });

      // Deduct Supply Chain ingredients
      if (dish.recipe) {
        for (const ing of dish.recipe) {
          const inv = AppState.inventory.find((i) => i.id === ing.invId);
          if (inv) {
            inv.qty = Math.max(0, Number((inv.qty - ing.qty * ci.qty).toFixed(2)));
          }
        }
      }
    }

    let deliveryFee = 0;
    if (payload.type === 'delivery') {
      const z = DELIVERY_ZONES.find((dz) => dz.id === payload.zoneId);
      deliveryFee = z ? z.fee : 2.5;
    }

    let discountAmt = 0;
    let appliedCode = null;
    if (payload.promoCode) {
      const cmp = validatePromo(payload.promoCode);
      if (cmp) {
        discountAmt = Number(((subtotal * cmp.discountPct) / 100).toFixed(2));
        appliedCode = cmp.code;
        cmp.conversions = (cmp.conversions || 0) + 1;
      }
    }

    const netSubtotal = Number(Math.max(0, subtotal - discountAmt).toFixed(2));
    const tax = Number((netSubtotal * 0.05).toFixed(2));
    const total = Number((netSubtotal + deliveryFee + tax).toFixed(2));
    totalCogs = Number(totalCogs.toFixed(2));

    const orderNum = 1043 + AppState.orders.length;
    const orderId = 'ORD-' + orderNum;

    let assignedRider = null;
    if (payload.type === 'delivery') {
      const avail = AppState.riders.find((r) => r.status === 'Available') || AppState.riders[0];
      if (avail) {
        assignedRider = avail.id;
      }
    }

    const now = new Date();
    const timeStr = now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5);

    const order = {
      id: orderId,
      createdAt: timeStr,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      type: payload.type,
      tableNo: payload.type === 'dine-in' ? Number(payload.tableNo || 1) : null,
      zoneId: payload.type === 'delivery' ? payload.zoneId : null,
      address: payload.type === 'dine-in'
        ? `Dine-In Table #${payload.tableNo || 1}`
        : payload.type === 'pickup'
          ? 'Self Pickup at Counter'
          : payload.address,
      paymentMethod: payload.paymentMethod,
      items: orderItems,
      subtotal: Number(subtotal.toFixed(2)),
      discountAmt,
      promoCode: appliedCode,
      deliveryFee,
      tax,
      total,
      status: 'Confirmed',
      riderId: assignedRider
    };

    AppState.orders.unshift(order);

    // Determine settlement asset account
    let cashAccountCode = '1010'; // Cash Till
    if (payload.paymentMethod === 'EVC Plus') cashAccountCode = '1030';
    else if (payload.paymentMethod === 'Card / Bank') cashAccountCode = '1020';

    // Post revenue & tax journal entry
    const revLines = [
      { code: cashAccountCode, debit: total, credit: 0 },
      { code: '4010', debit: 0, credit: netSubtotal },
      { code: '2200', debit: 0, credit: tax }
    ];
    if (deliveryFee > 0) {
      revLines.push({ code: '4020', debit: 0, credit: deliveryFee });
    }
    postJournalEntry(orderId, `Order ${orderId} (${payload.paymentMethod})`, revLines);

    // Post COGS & Inventory asset deduction
    if (totalCogs > 0) {
      postJournalEntry(`${orderId}-COGS`, `Ingredient COGS for ${orderId}`, [
        { code: '5010', debit: totalCogs, credit: 0 },
        { code: '1200', debit: 0, credit: totalCogs }
      ]);
    }

    // Update Cash Shift & Transaction feed
    if (cashAccountCode === '1010') {
      AppState.cashShift.cashSalesToday = Number((AppState.cashShift.cashSalesToday + total).toFixed(2));
    }
    AppState.cashTransactions.unshift({
      id: 'CSH-' + (885 + AppState.cashTransactions.length),
      time: now.toTimeString().slice(0, 5),
      account: cashAccountCode,
      type: 'In',
      desc: `${orderId} (${payload.paymentMethod}) - ${payload.customerName}`,
      amount: total,
      user: 'Online / QR'
    });

    // Update Friday / latest day in weekly chart
    const latestDay = AppState.weeklyChartData[AppState.weeklyChartData.length - 1];
    if (latestDay) {
      latestDay.revenue = Number((latestDay.revenue + subtotal + deliveryFee).toFixed(2));
      latestDay.expense = Number((latestDay.expense + totalCogs).toFixed(2));
    }

    AppState.cart = [];
    AppState.appliedPromo = null;
    saveState();
    return order;
  }

  function getCurrentUser() {
    if (!AppState.currentUser || !AppState.users) return null;
    return AppState.users.find((u) => u.id === AppState.currentUser && u.active) || null;
  }

  function loginUser(usernameOrId, password) {
    const key = String(usernameOrId || '').trim().toLowerCase();
    const user = (AppState.users || []).find(
      (u) => u.active && (u.username.toLowerCase() === key || u.id.toLowerCase() === key)
    );
    if (!user) return { ok: false, error: 'User not found' };
    if (String(password || '') !== String(user.password)) {
      return { ok: false, error: 'Incorrect password' };
    }
    AppState.currentUser = user.id;
    const permitted = getPermittedTabs(user);
    if (!permitted.includes(AppState.activeDashTab)) {
      AppState.activeDashTab = permitted[0] || 'overview';
    }
    saveState();
    return { ok: true, user };
  }

  function logoutUser() {
    AppState.currentUser = null;
    saveState();
  }

  function getPermittedTabs(userObj) {
    const u = userObj || getCurrentUser();
    if (!u) return [];
    if (u.id === 'ceo') return ALL_ERP_MODULES.map((m) => m.id);
    return Array.isArray(u.permissions) ? u.permissions : [];
  }

  function hasPermission(moduleId) {
    const u = getCurrentUser();
    if (!u) return false;
    if (u.id === 'ceo') return true; // CEO at top always retains full access
    return (u.permissions || []).includes(moduleId);
  }

  function validatePromo(code) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean || !AppState.campaigns) return null;
    return AppState.campaigns.find((c) => c.active && c.code.toUpperCase() === clean) || null;
  }

  function formatMoney(n) {
    const val = Number(n || 0);
    const sign = val < 0 ? '-' : '';
    return sign + '$' + Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  global.AppState = AppState;
  global.ALL_ERP_MODULES = ALL_ERP_MODULES;
  global.DELIVERY_ZONES = DELIVERY_ZONES;
  global.KulmiyeStore = {
    saveState,
    resetDemoState,
    getAccount,
    computeAccountingSummary,
    postJournalEntry,
    getDishMaxAvailable,
    calculateDishCogs,
    placeCustomerOrder,
    getCurrentUser,
    loginUser,
    logoutUser,
    getPermittedTabs,
    hasPermission,
    validatePromo,
    formatMoney
  };
})(window);
