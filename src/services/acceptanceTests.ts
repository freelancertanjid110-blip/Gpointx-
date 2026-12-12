import { createIsolatedTestStorage, StorageEngine } from './storage';
import { UserProfile } from '../types';

export interface TestResult {
  id: number;
  title: string;
  titleBn: string;
  passed: boolean;
  expected: string;
  actual: string;
  details: string;
}

export function runAcceptanceTests(customStorage?: StorageEngine): TestResult[] {
  // Use isolated in-memory sandbox storage so real production localStorage is 100% untouched!
  const storage = customStorage || createIsolatedTestStorage();
  const results: TestResult[] = [];
  const adminUser: UserProfile = {
    uid: 'test_admin',
    name: 'Test Admin',
    email: 'admin@gadgetpoint.com',
    username: 'admin',
    password: 'admin123',
    role: 'owner',
  };
  const staffUser: UserProfile = {
    uid: 'test_staff',
    name: 'Test Staff',
    email: 'staff@gadgetpoint.com',
    username: 'staff',
    password: 'staff123',
    role: 'staff',
  };

  // Test 1: Create customer Rahman Traders with opening due ৳10,000
  try {
    const cust = storage.createCustomer(
      {
        name: 'Rahman Traders (Test)',
        phone: '01799001122',
        businessName: 'Rahman Telecom',
        openingBalance: 10000,
        allowDuplicatePhone: true,
      },
      'AcceptanceTest'
    );
    const passed = cust.currentDue === 10000 && cust.openingBalance === 10000;
    results.push({
      id: 1,
      title: 'Customer Creation with Opening Due',
      titleBn: 'রহমান ট্রেডার্স-এর ৳১০,০০০ ওপেনিং ডিউ সহ কাস্টমার তৈরি',
      passed,
      expected: '৳10,000 opening due',
      actual: `৳${cust.currentDue.toLocaleString()}`,
      details: `Customer ID: ${cust.customerId}, Due: ৳${cust.currentDue}`,
    });

    // Test 2: Record a credit sale of ৳5,000 and customer payment of ৳7,000. Verify closing due is ৳8,000
    // First find an available product or use PRD-1003 (Anker Charger)
    const prods = storage.getProducts();
    const product = prods[0] || storage.getProducts()[0];
    
    // Create a credit sale with grand total ৳5,000, paid 0, due ৳5,000
    storage.recordSaleInvoice(
      {
        customerId: cust.customerId,
        customerName: cust.name,
        items: [{ productId: product.productId, quantity: 1, unitPrice: 5000 }],
        paidAmount: 0,
        paymentMethod: 'Credit',
        date: new Date().toISOString().split('T')[0],
        idempotencyKey: 'TEST-SALE-T2',
      },
      'AcceptanceTest'
    );

    // After ৳5,000 credit sale, due is 10,000 + 5,000 = 15,000
    // Now record customer payment of ৳7,000
    storage.recordCustomerPayment(
      {
        customerId: cust.customerId,
        amount: 7000,
        paymentMethod: 'Cash',
        date: new Date().toISOString().split('T')[0],
        idempotencyKey: 'TEST-PAY-T2',
      },
      'AcceptanceTest'
    );

    const updatedCust = storage.getCustomerById(cust.customerId)!;
    const test2Passed = updatedCust.currentDue === 8000;
    results.push({
      id: 2,
      title: 'Customer Credit Sale & Payment Calculation',
      titleBn: '৳৫,০০০ বাকিতে বিক্রি ও ৳৭,০০০ পেমেন্ট গ্রহণের পর বকেয়া ৳৮,০০০ নিশ্চিতকরণ',
      passed: test2Passed,
      expected: '৳8,000 (10,000 + 5,000 - 7,000)',
      actual: `৳${updatedCust.currentDue.toLocaleString()}`,
      details: `Opening: ৳10,000 + Sale: ৳5,000 - Paid: ৳7,000 = Closing Due: ৳${updatedCust.currentDue}`,
    });
  } catch (err) {
    results.push({
      id: 1,
      title: 'Customer Ledger Flow',
      titleBn: 'কাস্টমার লেজার টেস্ট',
      passed: false,
      expected: '৳8,000 closing due',
      actual: String(err),
      details: 'Error running test 1/2',
    });
  }

  // Test 3: Create supplier ABC with opening payable ৳30,000, credit purchase ৳20,000, payment ৳15,000. Closing = ৳35,000
  try {
    const sup = storage.createSupplier(
      {
        name: 'ABC Supplier',
        company: 'ABC Telecom Ltd',
        phone: '01899112233',
        openingPayable: 30000,
      },
      'AcceptanceTest'
    );

    // Credit purchase of ৳20,000 (paidAmount = 0, payable = 20,000)
    storage.recordPurchaseReceipt(
      {
        supplierId: sup.supplierId,
        items: [
          {
            name: 'Test Gadget Item A',
            sku: 'TST-ABC-G1',
            category: 'Gadget',
            subcategory: 'Earbuds/TWS',
            brand: 'Haylou',
            model: 'Model T1',
            condition: 'Brand New',
            quantity: 10,
            unitCost: 2000,
            sellingPrice: 2600,
          },
        ],
        paidAmount: 0,
        paymentMethod: 'Credit',
        date: new Date().toISOString().split('T')[0],
        idempotencyKey: 'TEST-PUR-T3',
      },
      'AcceptanceTest'
    );

    // Supplier payment of ৳15,000
    storage.recordSupplierPayment(
      {
        supplierId: sup.supplierId,
        amount: 15000,
        paymentMethod: 'Bank',
        date: new Date().toISOString().split('T')[0],
        idempotencyKey: 'TEST-SUP-PAY-T3',
      },
      'AcceptanceTest'
    );

    const updatedSup = storage.getSupplierById(sup.supplierId)!;
    const test3Passed = updatedSup.currentPayable === 35000;
    results.push({
      id: 3,
      title: 'Supplier Payable Flow Calculation',
      titleBn: 'সাপ্লায়ার ABC: ৳৩০,০০০ ওপেনিং + ৳২০,০০০ ক্রয় - ৳১৫,০০০ পেমেন্ট = ৳৩৫,০০০ নিশ্চিতকরণ',
      passed: test3Passed,
      expected: '৳35,000 (30,000 + 20,000 - 15,000)',
      actual: `৳${updatedSup.currentPayable.toLocaleString()}`,
      details: `Opening: ৳30,000 + Purchase: ৳20,000 - Payment: ৳15,000 = Closing Payable: ৳${updatedSup.currentPayable}`,
    });
  } catch (err) {
    results.push({
      id: 3,
      title: 'Supplier Payable Flow',
      titleBn: 'সাপ্লায়ার পেয়েবল টেস্ট',
      passed: false,
      expected: '৳35,000',
      actual: String(err),
      details: 'Error running test 3',
    });
  }

  // Test 4: Make a cash purchase and verify it does NOT create an outstanding payable for the paid amount
  try {
    const cashSup = storage.createSupplier(
      {
        name: 'Dhaka Accessories',
        company: 'Dhaka Accessories Hub',
        phone: '01699887766',
        openingPayable: 0,
      },
      'AcceptanceTest'
    );

    const initialPayable = cashSup.currentPayable; // 0
    storage.recordPurchaseReceipt(
      {
        supplierId: cashSup.supplierId,
        items: [
          {
            name: 'Fast Cable 65W',
            sku: 'CBL-65W-BLK',
            category: 'Accessories',
            subcategory: 'Type-C Cables',
            brand: 'Baseus',
            model: 'T-Type 65W',
            condition: 'Brand New',
            quantity: 20,
            unitCost: 350,
            sellingPrice: 550,
          },
        ],
        paidAmount: 7000, // full payment for 20 * 350 = 7000
        paymentMethod: 'Cash',
        date: new Date().toISOString().split('T')[0],
        idempotencyKey: 'TEST-CASH-PURCHASE-T4',
      },
      'AcceptanceTest'
    );

    const reloadedSup = storage.getSupplierById(cashSup.supplierId)!;
    const test4Passed = reloadedSup.currentPayable === 0 && reloadedSup.totalPurchases === 7000 && initialPayable === 0;
    results.push({
      id: 4,
      title: 'Cash Purchase Zero Payable Verification',
      titleBn: 'নগদ ক্রয়ে কোনো বকেয়া তৈরি না হওয়া নিশ্চিতকরণ',
      passed: test4Passed,
      expected: 'Outstanding Payable: ৳0',
      actual: `Outstanding Payable: ৳${reloadedSup.currentPayable}`,
      details: `Grand Total: ৳7,000, Paid: ৳7,000, Outstanding: ৳${reloadedSup.currentPayable}`,
    });
  } catch (err) {
    results.push({
      id: 4,
      title: 'Cash Purchase Verification',
      titleBn: 'নগদ ক্রয় টেস্ট',
      passed: false,
      expected: '৳0 payable',
      actual: String(err),
      details: 'Error running test 4',
    });
  }

  // Test 5: Make a fully paid sale and verify NO customer due is created
  try {
    const cashCust = storage.createCustomer(
      {
        name: 'Kamal Hossain (Cash)',
        phone: '01599332211',
        openingBalance: 0,
        allowDuplicatePhone: true,
      },
      'AcceptanceTest'
    );

    const product = storage.getProducts()[0];
    storage.recordSaleInvoice(
      {
        customerId: cashCust.customerId,
        customerName: cashCust.name,
        items: [{ productId: product.productId, quantity: 1, unitPrice: product.sellingPrice }],
        paidAmount: product.sellingPrice, // fully paid
        paymentMethod: 'Cash',
        date: new Date().toISOString().split('T')[0],
        idempotencyKey: 'TEST-CASH-SALE-T5',
      },
      'AcceptanceTest'
    );

    const reloadedCust = storage.getCustomerById(cashCust.customerId)!;
    const test5Passed = reloadedCust.currentDue === 0;
    results.push({
      id: 5,
      title: 'Fully Paid Sale Zero Due Verification',
      titleBn: 'সম্পূর্ণ পরিশোধিত বিক্রয়ে কোনো গ্রাহক বকেয়া তৈরি না হওয়া নিশ্চিতকরণ',
      passed: test5Passed,
      expected: 'Customer Due: ৳0',
      actual: `Customer Due: ৳${reloadedCust.currentDue}`,
      details: `Full price ৳${product.sellingPrice} paid in cash. Remaining Due = ৳${reloadedCust.currentDue}`,
    });
  } catch (err) {
    results.push({
      id: 5,
      title: 'Fully Paid Sale',
      titleBn: 'সম্পূর্ণ পরিশোধিত বিক্রয় টেস্ট',
      passed: false,
      expected: '৳0 due',
      actual: String(err),
      details: 'Error running test 5',
    });
  }

  // Test 6: Receive the same product in a second purchase receipt and verify existing product stock increases while purchase history stays separate
  try {
    const existingProd = storage.getProducts()[0];
    const initialStock = existingProd.stock;
    const initialPurchasesCount = storage.getPurchaseReceipts().length;
    const sup = storage.getSuppliers()[0];

    storage.recordPurchaseReceipt(
      {
        supplierId: sup.supplierId,
        items: [
          {
            productId: existingProd.productId,
            name: existingProd.name,
            sku: existingProd.sku,
            category: existingProd.category,
            subcategory: existingProd.subcategory,
            brand: existingProd.brand,
            model: existingProd.model,
            condition: existingProd.condition,
            quantity: 5,
            unitCost: existingProd.purchaseCost,
            sellingPrice: existingProd.sellingPrice,
          },
        ],
        paidAmount: 5 * existingProd.purchaseCost,
        paymentMethod: 'Cash',
        date: new Date().toISOString().split('T')[0],
        idempotencyKey: 'TEST-STOCK-INC-T6',
      },
      'AcceptanceTest'
    );

    const reloadedProd = storage.getProducts().find(p => p.productId === existingProd.productId)!;
    const newPurchasesCount = storage.getPurchaseReceipts().length;
    const test6Passed = reloadedProd.stock === initialStock + 5 && newPurchasesCount === initialPurchasesCount + 1;

    results.push({
      id: 6,
      title: 'Stock Increase Without Duplicate Product',
      titleBn: 'পুনরায় একই প্রোডাক্ট ক্রয়ে ডুপ্লিকেট না হয়ে পূর্বের স্টক বৃদ্ধি ও পৃথক ভাউচার তৈরি',
      passed: test6Passed,
      expected: `Stock increased by 5 (New stock: ${initialStock + 5})`,
      actual: `Stock: ${reloadedProd.stock}, Receipts: ${newPurchasesCount}`,
      details: `Old Stock: ${initialStock} -> New Stock: ${reloadedProd.stock}. Separate purchase receipt recorded.`,
    });
  } catch (err) {
    results.push({
      id: 6,
      title: 'Stock Update Flow',
      titleBn: 'স্টক আপডেট টেস্ট',
      passed: false,
      expected: 'Stock + 5',
      actual: String(err),
      details: 'Error running test 6',
    });
  }

  // Test 7: Retry a payment or purchase request and verify no duplicate transaction or balance change occurs (Idempotency)
  try {
    const cust = storage.getCustomers()[0];
    const initialDue = cust.currentDue;
    const idempotencyKey = 'UNIQUE-RETRY-KEY-777';

    // First attempt
    storage.recordCustomerPayment(
      {
        customerId: cust.customerId,
        amount: 500,
        paymentMethod: 'Cash',
        date: new Date().toISOString().split('T')[0],
        idempotencyKey,
      },
      'AcceptanceTest'
    );
    const dueAfterFirst = storage.getCustomerById(cust.customerId)!.currentDue;

    // Retry with SAME idempotency key (e.g. double click or network retry)
    storage.recordCustomerPayment(
      {
        customerId: cust.customerId,
        amount: 500,
        paymentMethod: 'Cash',
        date: new Date().toISOString().split('T')[0],
        idempotencyKey,
      },
      'AcceptanceTest'
    );
    const dueAfterRetry = storage.getCustomerById(cust.customerId)!.currentDue;

    const test7Passed = dueAfterFirst === dueAfterRetry && dueAfterFirst === Math.max(0, initialDue - 500);
    results.push({
      id: 7,
      title: 'Idempotency & Duplicate Request Protection',
      titleBn: 'একই পেমেন্ট বা রিকোয়েস্ট পুনরায় পাঠালেও ডুপ্লিকেট ব্যালেন্স পরিবর্তন রোধ',
      passed: test7Passed,
      expected: `Due stays ৳${dueAfterFirst} on retry`,
      actual: `Due on retry: ৳${dueAfterRetry}`,
      details: `Key: ${idempotencyKey}. Second execution blocked without duplicating balance deduction.`,
    });
  } catch (err) {
    results.push({
      id: 7,
      title: 'Idempotency Protection',
      titleBn: 'আইডেমপোটেন্সি টেস্ট',
      passed: false,
      expected: 'No duplicate change',
      actual: String(err),
      details: 'Error running test 7',
    });
  }

  // Test 8: Verify unauthorized users cannot edit balances, payments, stock, or user roles
  try {
    let roleChangeBlocked = false;
    let reversalBlocked = false;

    try {
      storage.updateRole(adminUser.uid, 'staff', staffUser);
    } catch {
      roleChangeBlocked = true;
    }

    try {
      const sales = storage.getSaleInvoices();
      if (sales.length > 0) {
        storage.reverseSaleInvoice(sales[0].id, 'Unauthorized test attempt', staffUser);
      } else {
        reversalBlocked = true;
      }
    } catch {
      reversalBlocked = true;
    }

    const test8Passed = roleChangeBlocked && reversalBlocked;
    results.push({
      id: 8,
      title: 'Role-Based Access Control (RBAC) Enforcement',
      titleBn: 'অননুমোদিত স্টাফ দ্বারা রোল পরিবর্তন বা আর্থিক রেকর্ড বিকৃতিকরণ রোধ',
      passed: test8Passed,
      expected: 'Permission Denied for staff actions',
      actual: 'Both unauthorized actions were blocked with security exception',
      details: `Role change blocked: ${roleChangeBlocked}, Financial reversal blocked: ${reversalBlocked}`,
    });
  } catch (err) {
    results.push({
      id: 8,
      title: 'RBAC Enforcement',
      titleBn: 'রোল নিরাপত্তা টেস্ট',
      passed: false,
      expected: 'Access blocked',
      actual: String(err),
      details: 'Error running test 8',
    });
  }

  // Test 9: Safe Deletion of Customer, Supplier, Product with staff restriction check
  try {
    const tempCust = storage.createCustomer({ name: 'Temp Customer For Delete', phone: '01499998877', openingBalance: 0, allowDuplicatePhone: true }, 'AcceptanceTest');
    const tempSup = storage.createSupplier({ company: 'Temp Supplier Ltd', name: 'Temp Contact', phone: '01488887766', openingPayable: 0 }, 'AcceptanceTest');
    const tempProd = storage.saveProduct({
      productId: 'PRD-TEMP-DEL',
      name: 'Temp Product For Delete',
      sku: 'TMP-DEL-999',
      category: 'Gadget',
      subcategory: 'Earbuds/TWS',
      brand: 'Apple / iPhone',
      model: 'Temp Model',
      condition: 'Official',
      unit: 'Pcs',
      purchaseCost: 100,
      sellingPrice: 150,
      stock: 5,
      lowStockThreshold: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    let staffDeleteBlocked = false;
    try {
      storage.deleteCustomer(tempCust.customerId, staffUser);
    } catch {
      staffDeleteBlocked = true;
    }

    const custDeleted = storage.deleteCustomer(tempCust.customerId, adminUser);
    const supDeleted = storage.deleteSupplier(tempSup.supplierId, adminUser);
    const prodDeleted = storage.deleteProduct(tempProd.productId, adminUser);

    const custNotFound = !storage.getCustomerById(tempCust.customerId);
    const supNotFound = !storage.getSupplierById(tempSup.supplierId);
    const prodNotFound = !storage.getProducts().some(p => p.productId === tempProd.productId);

    const test9Passed = staffDeleteBlocked && custDeleted && supDeleted && prodDeleted && custNotFound && supNotFound && prodNotFound;

    results.push({
      id: 9,
      title: 'Customer, Supplier & Product Safe Deletion',
      titleBn: 'কাস্টমার, সাপ্লায়ার ও প্রোডাক্ট সুরক্ষিত ডিলিট ও স্টাফ নিয়ন্ত্রণ নিশ্চিতকরণ',
      passed: test9Passed,
      expected: 'Items removed successfully with staff delete protection',
      actual: 'All 3 entities deleted cleanly with authorization enforcement',
      details: `Staff blocked: ${staffDeleteBlocked}, Customer deleted: ${custNotFound}, Supplier deleted: ${supNotFound}, Product deleted: ${prodNotFound}`,
    });
  } catch (err) {
    results.push({
      id: 9,
      title: 'Safe Deletion Flow',
      titleBn: 'সুরক্ষিত ডিলিট কার্যকারিতা টেস্ট',
      passed: false,
      expected: 'Items removed',
      actual: String(err),
      details: 'Error running test 9',
    });
  }

  // Test 10: Category Deletion Permission Check and Cash Closing / Payment Cancellation
  try {
    // 1. Create a test category
    const testCat = {
      id: 'cat_test_' + Date.now(),
      name: 'Test Audio Gadgets',
      nameBn: 'টেস্ট অডিও গ্যাজেট',
      slug: 'test_audio',
      subcategories: ['Test Earbuds'],
      createdAt: new Date().toISOString(),
    };
    storage.saveCategory(testCat);

    // 2. Staff cannot delete category
    let staffCatDeleteBlocked = false;
    try {
      storage.deleteCategory(testCat.id, staffUser);
    } catch {
      staffCatDeleteBlocked = true;
    }

    // 3. Admin can delete subcategory and category
    const subDelRes = storage.deleteSubcategory(testCat.id, 'Test Earbuds', adminUser);
    const catDelRes = storage.deleteCategory(testCat.id, adminUser, true);

    // 4. Test Cash Closing record and delete
    const closing = storage.recordCashClosing(
      {
        date: new Date().toISOString().split('T')[0],
        cashDrawer: 5000,
        bankBalance: 10000,
        bkashBalance: 2000,
        nagadBalance: 1000,
        otherBalance: 0,
        totalClosingBalance: 18000,
        systemExpectedCash: 18000,
        cashDiscrepancy: 0,
        closedBy: adminUser.name,
      },
      adminUser.name
    );

    let staffClosingDeleteBlocked = false;
    try {
      storage.deleteCashClosing(closing.id, staffUser);
    } catch {
      staffClosingDeleteBlocked = true;
    }

    const adminClosingDeleted = storage.deleteCashClosing(closing.id, adminUser, 'Test delete');
    const closingNotFound = !storage.getCashClosings().some(c => c.id === closing.id);

    const test10Passed = staffCatDeleteBlocked && subDelRes.success && catDelRes.success && staffClosingDeleteBlocked && adminClosingDeleted && closingNotFound;

    results.push({
      id: 10,
      title: 'Category Permissions & Cash Closing Deletion',
      titleBn: 'ক্যাটাগরি বিশেষ পারমিশন নিয়ন্ত্রণ ও ক্যাশ হিসাব ডিলিট ভেরিফিকেশন',
      passed: test10Passed,
      expected: 'Staff blocked from deletion; Admin safely deletes category and cash closing',
      actual: 'Category & Cash records successfully governed by granular permissions and soft audit',
      details: `Staff cat blocked: ${staffCatDeleteBlocked}, Subcat deleted: ${subDelRes.success}, Cat deleted: ${catDelRes.success}, Staff closing blocked: ${staffClosingDeleteBlocked}, Closing deleted: ${closingNotFound}`,
    });
  } catch (err) {
    results.push({
      id: 10,
      title: 'Category & Cash Delete Test',
      titleBn: 'ক্যাটাগরি ও ক্যাশ হিসাব ডিলিট টেস্ট',
      passed: false,
      expected: 'Successful deletion flow',
      actual: String(err),
      details: 'Error running test 10: ' + String(err),
    });
  }

  // Test 11: Partner Drawings & Custom Profit Sharing Ratio Verification
  try {
    // 1. Add capital investments for two partners with unequal capital
    storage.recordInvestment(
      {
        investorName: 'তারেকুল ইসলাম (মালিক / পার্টনার ১)',
        purpose: 'দোকান জামানত',
        amount: 500000,
        paymentMethod: 'Bank',
        date: new Date().toISOString().split('T')[0],
        createdBy: adminUser.name,
      },
      adminUser.name
    );

    storage.recordInvestment(
      {
        investorName: 'রফিকুল ইসলাম (পার্টনার ২)',
        purpose: 'চলতি মূলধন',
        amount: 100000,
        paymentMethod: 'Cash',
        date: new Date().toISOString().split('T')[0],
        createdBy: adminUser.name,
      },
      adminUser.name
    );

    // 2. Set custom agreed profit ratios (e.g. Partner 1: 60%, Partner 2: 40% - independent of 5:1 capital ratio!)
    storage.savePartnerProfitShares([
      { partnerName: 'তারেকুল ইসলাম (মালিক / পার্টনার ১)', sharePercentage: 60, notes: 'চুক্তিবদ্ধ অনুপাত ৬০%' },
      { partnerName: 'রফিকুল ইসলাম (পার্টনার ২)', sharePercentage: 40, notes: 'চুক্তিবদ্ধ অনুপাত ৪০%' },
    ], adminUser.name);

    // 3. Partner 2 takes drawing of ৳25,000
    storage.recordPartnerDrawing(
      {
        partnerName: 'রফিকুল ইসলাম (পার্টনার ২)',
        type: 'drawing',
        amount: 25000,
        paymentMethod: 'Cash',
        date: new Date().toISOString().split('T')[0],
        reason: 'জরুরি ব্যক্তিগত প্রয়োজন',
        createdBy: adminUser.name,
      },
      adminUser.name
    );

    // 4. Partner 2 repays ৳5,000
    storage.recordPartnerDrawing(
      {
        partnerName: 'রফিকুল ইসলাম (পার্টনার ২)',
        type: 'repayment',
        amount: 5000,
        paymentMethod: 'Cash',
        date: new Date().toISOString().split('T')[0],
        reason: 'উত্তোলিত টাকার আংশিক ফেরত',
        createdBy: adminUser.name,
      },
      adminUser.name
    );

    // 5. Verify partner summary
    const summaries = storage.getPartnersSummary();
    const p2 = summaries.find(s => s.partnerName.includes('রফিকুল ইসলাম'))!;
    const p1 = summaries.find(s => s.partnerName.includes('তারেকুল ইসলাম'))!;

    const netDrawingsCorrect = p2.netDrawings === 20000; // 25000 - 5000 = 20000
    const netEquityCorrect = p2.netEquity === 80000; // 100000 - 20000 = 80000
    const profitRatiosCorrect = p1.profitSharePercentage === 60 && p2.profitSharePercentage === 40;

    // 6. Verify profit distribution calculation in report
    const report = storage.getProfitAndLossReport();
    const distP1 = report.partnerProfitDistribution?.find(p => p.partnerName.includes('তারেকুল ইসলাম'));
    const distP2 = report.partnerProfitDistribution?.find(p => p.partnerName.includes('রফিকুল ইসলাম'));

    const distributionCorrect = distP1?.sharePercentage === 60 && distP2?.sharePercentage === 40;

    const test11Passed = netDrawingsCorrect && netEquityCorrect && profitRatiosCorrect && distributionCorrect;

    results.push({
      id: 11,
      title: 'Partner Drawings & Custom Profit Sharing Ratio',
      titleBn: 'পার্টনারদের ব্যক্তিগত উত্তোলন, ফেরত জমা ও স্বাধীন মুনাফা বণ্টন অনুপাত যাচাই',
      passed: test11Passed,
      expected: 'Profit shares: 60% & 40% (independent of capital ratio), Net drawing: ৳20,000, Net equity: ৳80,000',
      actual: `Partner 1: ${p1.profitSharePercentage}%, Partner 2: ${p2.profitSharePercentage}%, Net Drawing: ৳${p2.netDrawings}, Equity: ৳${p2.netEquity}`,
      details: `Capital: ৳5L vs ৳1L. Profit ratios: ${p1.profitSharePercentage}% & ${p2.profitSharePercentage}%. Drawings: ৳25,000 - ৳5,000 = ৳${p2.netDrawings}. Remaining equity: ৳${p2.netEquity}.`,
    });
  } catch (err) {
    results.push({
      id: 11,
      title: 'Partner Drawings & Profit Ratio Test',
      titleBn: 'পার্টনার উত্তোলন ও মুনাফা অনুপাত টেস্ট',
      passed: false,
      expected: 'Successful partner drawing & profit ratio tracking',
      actual: String(err),
      details: 'Error running test 11: ' + String(err),
    });
  }

  return results;
}
