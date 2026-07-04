/**
 * Payment Module for Stripe Integration
 * Handles payment processing for service bookings
 */

// Script to load Stripe - add this to your HTML:
// <script src="https://js.stripe.com/v3/"></script>

let stripePublicKey = 'pk_test_YOUR_PUBLIC_KEY_HERE';
let stripe, elements, cardElement;

/**
 * Initialize Stripe (call once on page load)
 * @param {string} publicKey - Your Stripe public key
 */
function initializeStripe(publicKey) {
  stripePublicKey = publicKey;
  
  if (!window.Stripe) {
    console.error('Stripe.js not loaded. Add <script src="https://js.stripe.com/v3/"></script> to your HTML');
    return false;
  }

  stripe = Stripe(stripePublicKey);
  elements = stripe.elements();
  cardElement = elements.create('card');
  
  console.log('✓ Stripe initialized');
  return true;
}

/**
 * Mount card element to a container
 * @param {string} containerId - HTML element ID where card form will be displayed
 */
function mountCardElement(containerId) {
  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`Element with ID "${containerId}" not found`);
    return false;
  }

  cardElement.mount(`#${containerId}`);

  // Handle card errors
  cardElement.addEventListener('change', (e) => {
    const displayError = document.getElementById('card-errors');
    if (displayError) {
      if (e.error) {
        displayError.textContent = e.error.message;
        displayError.style.display = 'block';
      } else {
        displayError.textContent = '';
        displayError.style.display = 'none';
      }
    }
  });

  return true;
}

/**
 * Process payment
 * @param {number} amount - Amount in ILS
 * @param {string} eventType - Type of event (Wedding, Birthday, etc.)
 * @param {string} customerEmail - Customer email
 * @param {string} customerName - Customer name
 * @returns {Promise<Object>} Payment result
 */
async function processPayment(amount, eventType, customerEmail, customerName) {
  try {
    // Validate inputs
    if (!amount || amount <= 0) {
      throw new Error('Invalid amount');
    }

    if (!eventType) {
      throw new Error('Please select an event type');
    }

    // Create payment intent on backend
    const intentResponse = await fetch('http://localhost:5000/api/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: amount,
        eventType: eventType,
        description: `${eventType} Package - ${customerName}`
      })
    });

    if (!intentResponse.ok) {
      throw new Error('Failed to create payment intent');
    }

    const intentData = await intentResponse.json();
    if (!intentData.success) {
      throw new Error(intentData.message || 'Failed to create payment');
    }

    const clientSecret = intentData.clientSecret;

    // Confirm card payment with Stripe
    const paymentResult = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
        billing_details: {
          name: customerName,
          email: customerEmail
        }
      }
    });

    if (paymentResult.error) {
      throw new Error(paymentResult.error.message);
    }

    if (paymentResult.paymentIntent.status === 'succeeded') {
      return {
        success: true,
        message: 'Payment successful!',
        paymentIntentId: paymentResult.paymentIntent.id,
        amount: paymentResult.paymentIntent.amount / 100
      };
    } else {
      throw new Error('Payment was not completed');
    }

  } catch (error) {
    console.error('Payment error:', error);
    return {
      success: false,
      message: error.message || 'Payment failed. Please try again.',
      error: error.message
    };
  }
}

/**
 * Show payment modal for booking
 * @param {Object} eventDetails - Event details
 * @param {Function} onSuccess - Callback when payment succeeds
 * @param {Function} onError - Callback when payment fails
 */
function showPaymentModal(eventDetails, onSuccess, onError) {
  const { eventType, amount, customerName, customerEmail } = eventDetails;

  // Create modal HTML
  const modal = document.createElement('div');
  modal.className = 'payment-modal';
  modal.innerHTML = `
    <div class="payment-modal-content">
      <div class="payment-modal-header">
        <h3>Complete Your Booking</h3>
        <button class="modal-close" type="button">&times;</button>
      </div>
      
      <div class="payment-modal-body">
        <div class="payment-summary">
          <p><strong>Event:</strong> ${eventType}</p>
          <p><strong>Amount:</strong> ₪${amount.toLocaleString('he-IL')}</p>
          <p><strong>Name:</strong> ${customerName}</p>
        </div>

        <form id="payment-form" class="payment-form">
          <div id="card-element" class="card-element"></div>
          <div id="card-errors" class="card-errors"></div>

          <button type="submit" class="btn btn-primary payment-btn">
            Pay ₪${amount.toLocaleString('he-IL')}
          </button>
        </form>
      </div>
    </div>
  `;

  // Add modal styles
  const styles = document.createElement('style');
  styles.innerHTML = `
    .payment-modal {
      display: flex;
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(13, 59, 102, 0.7);
      z-index: 1000;
      align-items: center;
      justify-content: center;
    }

    .payment-modal-content {
      background: white;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      width: 90%;
      max-width: 500px;
      overflow: hidden;
    }

    .payment-modal-header {
      padding: 24px;
      border-bottom: 1px solid #e8dfd4;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .payment-modal-header h3 {
      margin: 0;
      color: #0d3b66;
    }

    .modal-close {
      background: none;
      border: none;
      font-size: 28px;
      cursor: pointer;
      color: #4a7ba7;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-close:hover {
      color: #0d3b66;
    }

    .payment-modal-body {
      padding: 24px;
    }

    .payment-summary {
      background: #f0f7ff;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 24px;
    }

    .payment-summary p {
      margin: 8px 0;
      color: #0d3b66;
    }

    .payment-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .card-element {
      border: 1px solid #e8dfd4;
      border-radius: 8px;
      padding: 12px;
      background: white;
    }

    .card-errors {
      color: #a74a2d;
      display: none;
      padding: 10px;
      background: #fee;
      border-radius: 4px;
      font-size: 14px;
    }

    .payment-btn {
      width: 100%;
      padding: 12px;
      margin-top: 8px;
    }

    .payment-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `;
  document.head.appendChild(styles);

  // Append modal to body
  document.body.appendChild(modal);

  // Mount card element
  mountCardElement('card-element');

  // Handle form submission
  document.getElementById('payment-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';

    const result = await processPayment(
      amount,
      eventType,
      customerEmail,
      customerName
    );

    if (result.success) {
      submitBtn.textContent = '✓ Payment Successful';
      if (typeof onSuccess === 'function') {
        onSuccess(result);
      }
      // Close modal after 2 seconds
      setTimeout(() => {
        modal.remove();
      }, 2000);
    } else {
      const errorDiv = document.getElementById('card-errors');
      if (errorDiv) {
        errorDiv.textContent = result.message;
        errorDiv.style.display = 'block';
      }
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
      if (typeof onError === 'function') {
        onError(result);
      }
    }
  });

  // Handle modal close
  modal.querySelector('.modal-close').addEventListener('click', () => {
    modal.remove();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });
}

/**
 * Create a book now button handler
 * Call this for each service card
 * @param {string} eventType - Wedding, Birthday, etc.
 * @param {number} amount - Price in ILS
 */
function setupBookButton(eventType, amount) {
  const bookBtn = document.querySelector(`[data-book-event="${eventType}"]`);
  
  if (!bookBtn) return;

  bookBtn.addEventListener('click', () => {
    // Collect customer info (you can modify this)
    const name = prompt('Enter your name:');
    if (!name) return;

    const email = prompt('Enter your email:');
    if (!email) return;

    showPaymentModal(
      {
        eventType,
        amount,
        customerName: name,
        customerEmail: email
      },
      (result) => {
        console.log('Payment successful:', result);
        // Send confirmation email here if needed
      },
      (error) => {
        console.error('Payment failed:', error);
      }
    );
  });
}

// Export functions for use
window.PaymentModule = {
  initializeStripe,
  mountCardElement,
  processPayment,
  showPaymentModal,
  setupBookButton
};
