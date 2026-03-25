/**
 * BudgetEase UG — Banking Integration Test
 * Run this in browser console to test banking functionality
 */

console.log('🧪 Testing BudgetEase UG Banking Integration...');

// Test 1: Check if Flutterwave is loaded
function testFlutterwaveLoading() {
  console.log('✅ Test 1: Flutterwave loading check');
  if (typeof FlutterwaveIntegration !== 'undefined') {
    console.log('✅ Flutterwave integration loaded');
    return true;
  } else {
    console.error('❌ Flutterwave integration not loaded');
    return false;
  }
}

// Test 2: Check bank data structure
function testBankData() {
  console.log('✅ Test 2: Bank data structure check');
  if (typeof UGANDAN_BANKS !== 'undefined' && UGANDAN_BANKS.length > 0) {
    console.log(`✅ Found ${UGANDAN_BANKS.length} banks in database`);
    console.log('Banks include:', UGANDAN_BANKS.map(b => b.name).slice(0, 5).join(', ') + '...');
    return true;
  } else {
    console.error('❌ Bank data not found');
    return false;
  }
}

// Test 3: Test account linking simulation
function testAccountLinking() {
  console.log('✅ Test 3: Account linking simulation');
  if (typeof addLinkedAccount !== 'undefined') {
    // Simulate linking Stanbic Bank
    const testBank = UGANDAN_BANKS.find(b => b.id === 'stanbic');
    if (testBank) {
      console.log(`✅ Simulating link to ${testBank.name}`);
      // Note: This would normally require user interaction
      console.log('✅ Account linking function available');
      return true;
    }
  }
  console.error('❌ Account linking function not available');
  return false;
}

// Test 4: Check local storage functions
function testLocalStorage() {
  console.log('✅ Test 4: Local storage check');
  try {
    const testKey = 'be_test_banking';
    DB.set(testKey, { test: 'data' });
    const retrieved = DB.get(testKey);
    if (retrieved && retrieved.test === 'data') {
      console.log('✅ Local storage working');
      DB.del(testKey); // Clean up
      return true;
    }
  } catch (e) {
    console.error('❌ Local storage error:', e);
  }
  return false;
}

// Test 5: Check UI elements
function testUIElements() {
  console.log('✅ Test 5: UI elements check');
  const bankModal = document.getElementById('bank-modal');
  const bankGrid = document.getElementById('bank-grid');
  const linkedAccounts = document.getElementById('linked-accounts');

  if (bankModal && bankGrid && linkedAccounts) {
    console.log('✅ Banking UI elements found');
    return true;
  } else {
    console.error('❌ Some banking UI elements missing');
    return false;
  }
}

// Run all tests
function runBankingTests() {
  console.log('🚀 Starting BudgetEase UG Banking Tests...\n');

  const results = [
    testFlutterwaveLoading(),
    testBankData(),
    testAccountLinking(),
    testLocalStorage(),
    testUIElements()
  ];

  const passed = results.filter(r => r).length;
  const total = results.length;

  console.log(`\n📊 Test Results: ${passed}/${total} tests passed`);

  if (passed === total) {
    console.log('🎉 All banking integration tests passed!');
  } else {
    console.log('⚠️ Some tests failed. Check the implementation.');
  }

  return { passed, total, results };
}

// Auto-run tests when script loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runBankingTests);
} else {
  runBankingTests();
}

// Export for manual testing
window.runBankingTests = runBankingTests;