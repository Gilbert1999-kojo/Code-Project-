/**
 * API Client for Sources Studios Backend
 * Handles communication with Node.js backend server
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Send booking request email via backend
 * @param {Object} bookingData - Booking form data
 * @returns {Promise<Object>} Response from server
 */
export async function sendBookingRequest(bookingData) {
  try {
    const response = await fetch(`${API_BASE_URL}/send-booking-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(bookingData)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Booking request error:', error);
    return {
      success: false,
      message: 'Failed to send booking request. Please try again.',
      error: error.message
    };
  }
}

/**
 * Send contact email via backend
 * @param {Object} contactData - Contact form data
 * @returns {Promise<Object>} Response from server
 */
export async function sendContactEmail(contactData) {
  try {
    const response = await fetch(`${API_BASE_URL}/send-contact-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(contactData)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Contact email error:', error);
    return {
      success: false,
      message: 'Failed to send message. Please try again.',
      error: error.message
    };
  }
}

/**
 * Create Stripe payment intent
 * @param {number} amount - Amount in ILS
 * @param {string} eventType - Type of event
 * @param {string} description - Payment description
 * @returns {Promise<Object>} Payment intent details
 */
export async function createPaymentIntent(amount, eventType, description) {
  try {
    const response = await fetch(`${API_BASE_URL}/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount,
        eventType,
        description
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Payment intent error:', error);
    return {
      success: false,
      message: 'Failed to create payment. Please try again.',
      error: error.message
    };
  }
}

/**
 * Confirm payment with Stripe
 * @param {string} paymentIntentId - Stripe payment intent ID
 * @returns {Promise<Object>} Payment confirmation
 */
export async function confirmPayment(paymentIntentId) {
  try {
    const response = await fetch(`${API_BASE_URL}/confirm-payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ paymentIntentId })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Payment confirmation error:', error);
    return {
      success: false,
      message: 'Failed to confirm payment.',
      error: error.message
    };
  }
}

/**
 * Health check - verify backend is running
 * @returns {Promise<Object>} Server health status
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return await response.json();
  } catch (error) {
    console.error('Backend health check failed:', error);
    return {
      status: 'offline',
      message: 'Backend server is not available'
    };
  }
}
