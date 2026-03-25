/**
 * BudgetEase UG — Flutterwave Banking Integration
 * This file handles bank linking and payment processing using Flutterwave
 */

// Flutterwave Configuration
const FLUTTERWAVE_CONFIG = {
  publicKey: 'FLWPUBK_TEST-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX-X', // Replace with your test key
  productionKey: 'FLWPUBK-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX-X', // Replace with your live key
  isProduction: false
};

// Initialize Flutterwave
function initFlutterwave() {
  if (typeof Flutterwave === 'undefined') {
    // Load Flutterwave script if not already loaded
    const script = document.createElement('script');
    script.src = 'https://checkout.flutterwave.com/v3.js';
    script.onload = () => console.log('Flutterwave loaded');
    document.head.appendChild(script);
  }
}

// Bank Linking Functions
function linkBankAccount(bankId) {
  const bank = UGANDAN_BANKS.find(b => b.id === bankId);
  if (!bank) return;

  // For demo purposes, simulate successful linking
  // In production, this would initiate OAuth flow with Flutterwave
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        accountId: bankId,
        accountNumber: generateAccountNumber(bank.type),
        bankName: bank.name
      });
    }, 2000);
  });
}

// Transaction Syncing (would connect to Flutterwave API)
function syncTransactions(accountId) {
  // In production, this would fetch transactions from Flutterwave
  console.log(`Syncing transactions for account: ${accountId}`);
  return [];
}

// Payment Processing
function initiatePayment(amount, description, accountId) {
  const config = {
    public_key: FLUTTERWAVE_CONFIG.isProduction ? FLUTTERWAVE_CONFIG.productionKey : FLUTTERWAVE_CONFIG.publicKey,
    tx_ref: 'budgetease_' + Date.now(),
    amount: amount,
    currency: 'UGX',
    payment_options: 'card,mobilemoneyuganda,account',
    customer: {
      email: API.currentUser()?.email || 'user@example.com',
      phone_number: API.currentUser()?.phone || '+256700000000',
      name: `${API.currentUser()?.firstName} ${API.currentUser()?.lastName}`
    },
    customizations: {
      title: 'BudgetEase UG',
      description: description,
      logo: 'https://yourdomain.com/logo.png'
    },
    callback: function(data) {
      console.log('Payment successful:', data);
      showToast('💰 Payment successful!', 'ok');
      // Process the payment in your backend
    },
    onclose: function() {
      console.log('Payment modal closed');
    }
  };

  if (typeof FlutterwaveCheckout !== 'undefined') {
    FlutterwaveCheckout(config);
  } else {
    showToast('Payment system loading...', 'info');
    setTimeout(() => FlutterwaveCheckout(config), 1000);
  }
}

// Auto-Savings Transfer
function setupAutoSavings(amount, destinationAccount, frequency) {
  // In production, this would set up recurring transfers via Flutterwave
  console.log(`Setting up auto-savings: ${amount} UGX to ${destinationAccount} (${frequency})`);
  return true;
}

// Bank Balance Check (simulated)
function getAccountBalance(accountId) {
  // In production, this would fetch real balance from Flutterwave
  return Math.floor(Math.random() * 5000000) + 500000; // Random balance for demo
}

// Export functions for use in other files
window.FlutterwaveIntegration = {
  init: initFlutterwave,
  linkAccount: linkBankAccount,
  syncTransactions: syncTransactions,
  makePayment: initiatePayment,
  setupAutoSavings: setupAutoSavings,
  getBalance: getAccountBalance
};