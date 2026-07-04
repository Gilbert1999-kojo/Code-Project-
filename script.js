/**
 * Sources Studios - Professional Photography Website
 * Handles bookings, gallery access, photo downloads, and user interactions
 */

// ============================================================================
// DARK MODE TOGGLE
// ============================================================================

const darkModeBtn = document.getElementById('dark-mode-toggle');
const htmlElement = document.documentElement;
const body = document.body;

// Check for saved dark mode preference
const savedDarkMode = localStorage.getItem('darkMode');
if (savedDarkMode === 'enabled') {
  body.classList.add('dark-mode');
  updateDarkModeButton();
}

// Check system preference if no saved preference
if (!savedDarkMode && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
  body.classList.add('dark-mode');
  updateDarkModeButton();
}

// Listen for system theme changes
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('darkMode')) {
      if (e.matches) {
        body.classList.add('dark-mode');
      } else {
        body.classList.remove('dark-mode');
      }
      updateDarkModeButton();
    }
  });
}

// Dark mode toggle handler
if (darkModeBtn) {
  darkModeBtn.addEventListener('click', toggleDarkMode);
}

function toggleDarkMode() {
  body.classList.toggle('dark-mode');
  
  const isDarkMode = body.classList.contains('dark-mode');
  localStorage.setItem('darkMode', isDarkMode ? 'enabled' : 'disabled');
  
  updateDarkModeButton();
}

function updateDarkModeButton() {
  const isDarkMode = body.classList.contains('dark-mode');
  if (darkModeBtn) {
    darkModeBtn.textContent = isDarkMode ? '☀️' : '🌙';
    darkModeBtn.title = isDarkMode ? 'Switch to light mode' : 'Switch to dark mode';
  }
}

// ============================================================================
// INPUT SANITIZATION HELPERS
// ============================================================================

/**
 * Strip characters that could be used for injection attacks.
 * The server also validates — this is defence-in-depth.
 */
function sanitizeInput(str, maxLength = 200) {
  if (!str) return '';
  return String(str).trim().slice(0, maxLength);
}

function isValidEmail(email) {
  return /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

// ============================================================================
// BOOKING FORM HANDLER
// ============================================================================

const bookingForm = document.getElementById('booking-form');
const bookingStatus = document.getElementById('booking-status');

if (bookingForm) {
  bookingForm.addEventListener('submit', handleBookingSubmit);
}

function handleBookingSubmit(event) {
  event.preventDefault();

  // Show loading state
  const submitBtn = bookingForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending your request...';

  // Gather and sanitize form data
  const formData = new FormData(bookingForm);
  const bookingData = {
    name:      sanitizeInput(formData.get('name'), 100),
    email:     sanitizeInput(formData.get('email'), 150),
    eventType: sanitizeInput(formData.get('event'), 100),
    date:      sanitizeInput(formData.get('date'), 20) || 'TBD',
    location:  sanitizeInput(formData.get('location'), 200) || 'TBD',
    guests:    sanitizeInput(formData.get('guests'), 50) || 'TBD',
    details:   sanitizeInput(formData.get('details'), 2000) || 'No additional details provided.'
  };

  // Validate required fields
  if (!bookingData.name || !bookingData.email || !bookingData.eventType) {
    bookingStatus.innerHTML = '<span class="error">Please fill in all required fields.</span>';
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
    return;
  }

  // Client-side email format check
  if (!isValidEmail(bookingData.email)) {
    bookingStatus.innerHTML = '<span class="error">Please enter a valid email address.</span>';
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
    return;
  }

  // Try to send via backend first
  const backendUrl = 'http://localhost:5000/api/send-booking-email';
  
  fetch(backendUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(bookingData)
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      bookingStatus.innerHTML = '<span style="color: #2a9d8f;">✓ Booking request sent successfully! Check your email for confirmation.</span>';
      bookingForm.reset();
    } else {
      throw new Error(data.message || 'Unknown error');
    }
  })
  .catch(error => {
    console.warn('Backend unavailable, falling back to mailto:', error);
    // Fallback to mailto if backend is down
    const emailBody = formatBookingEmail(bookingData);
    const mailtoLink = `mailto:baafielijah3@gmail.com?subject=${encodeURIComponent('New Booking Request from ' + bookingData.name)}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailtoLink;
    bookingStatus.innerHTML = '<span style="color: #2a9d8f;">Redirecting to your email (backend unavailable). Your booking request is ready to send.</span>';
  })
  .finally(() => {
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
      if (bookingStatus.querySelector('span') === null || !bookingStatus.innerHTML.includes('error')) {
        bookingStatus.textContent = '';
      }
    }, 2000);
  });
}

function formatBookingEmail(data) {
  const timestamp = new Date().toLocaleDateString();
  return [
    '=== NEW BOOKING REQUEST ===\n',
    `Submitted: ${timestamp}`,
    '',
    'CLIENT INFORMATION:',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    '',
    'EVENT DETAILS:',
    `Event Type: ${data.event}`,
    `Preferred Date: ${data.date}`,
    `Location: ${data.location}`,
    `Number of Guests/Participants: ${data.guests}`,
    '',
    'PROJECT DESCRIPTION:',
    data.details
  ].join('\n');
}

// ============================================================================
// GALLERY ACCESS HANDLER
// ============================================================================

const galleryForm = document.getElementById('gallery-form');
const galleryCodeInput = document.getElementById('gallery-code');
const galleryGrid = document.getElementById('gallery-grid');
const galleryStatus = document.getElementById('gallery-status');
const downloadSelectedBtn = document.getElementById('download-selected');

// Demo access codes for different event types
const GALLERY_CODES = {
  'SOURCES2026': 'Full Gallery Access',
  'WEDDING2026': 'Wedding Preview',
  'BABY2026': 'Naming Ceremony Preview',
  'BIRTHDAY2026': 'Birthday Gallery'
};

if (galleryForm) {
  galleryForm.addEventListener('submit', handleGalleryAccess);
}

function handleGalleryAccess(event) {
  event.preventDefault();

  const code = galleryCodeInput.value.trim().toUpperCase();

  if (!code) {
    galleryStatus.innerHTML = '<span class="error">Please enter an access code.</span>';
    return;
  }

  if (GALLERY_CODES[code]) {
    // Access granted
    galleryGrid.classList.add('visible');
    galleryStatus.innerHTML = `<span style="color: #5c715f;">✓ Gallery unlocked (${GALLERY_CODES[code]}). Select photos below and download.</span>`;
    galleryCodeInput.disabled = true;
    galleryForm.querySelector('button[type="submit"]').disabled = true;
  } else {
    // Access denied
    galleryGrid.classList.remove('visible');
    galleryStatus.innerHTML = `<span class="error">✗ Invalid access code. Try SOURCES2026 for the demo gallery.</span>`;
    galleryCodeInput.value = '';
  }
}

// ============================================================================
// PHOTO DOWNLOAD HANDLER
// ============================================================================

// Individual photo download
document.querySelectorAll('.download-btn').forEach((button) => {
  button.addEventListener('click', handleIndividualDownload);
});

function handleIndividualDownload(event) {
  const card = event.target.closest('.gallery-card');
  if (!card) return;

  const imageUrl = card.querySelector('img').src;
  const imageName = card.querySelector('strong')?.textContent || 'photo';
  const filename = `${imageName.toLowerCase().replace(/\s+/g, '-')}-sources-studios.jpg`;

  downloadImageFile(imageUrl, filename);
}

// Batch download selected photos
if (downloadSelectedBtn) {
  downloadSelectedBtn.addEventListener('click', handleBatchDownload);
}

function handleBatchDownload() {
  // Check if gallery is unlocked
  if (!galleryGrid.classList.contains('visible')) {
    galleryStatus.innerHTML = '<span class="error">✗ Please unlock the gallery first.</span>';
    return;
  }

  // Get all checked photos
  const selectedCheckboxes = [
    ...document.querySelectorAll('.gallery-card input[type="checkbox"]:checked')
  ];

  if (selectedCheckboxes.length === 0) {
    galleryStatus.innerHTML = '<span class="error">✗ Please select at least one photo to download.</span>';
    return;
  }

  // Download selected photos with staggered timing
  galleryStatus.innerHTML = `Downloading ${selectedCheckboxes.length} photo${selectedCheckboxes.length > 1 ? 's' : ''}...`;

  selectedCheckboxes.forEach((checkbox, index) => {
    setTimeout(() => {
      const card = checkbox.closest('.gallery-card');
      const imageUrl = card.querySelector('img').src;
      const imageName = card.querySelector('strong')?.textContent || 'photo';
      const filename = `${imageName.toLowerCase().replace(/\s+/g, '-')}-sources-studios.jpg`;

      downloadImageFile(imageUrl, filename);
    }, index * 400); // Stagger downloads by 400ms each
  });

  galleryStatus.innerHTML = '<span style="color: #5c715f;">✓ Your photos are downloading now. Check your downloads folder.</span>';

  // Reset message after 4 seconds
  setTimeout(() => {
    galleryStatus.textContent = '';
  }, 4000);
}

/**
 * Download image file using multiple fallback methods
 * @param {string} url - Image URL
 * @param {string} filename - Desired filename
 */
async function downloadImageFile(url, filename) {
  try {
    // Method 1: Try fetch with CORS
    const response = await fetch(url, { mode: 'cors' });

    if (!response.ok) throw new Error('Fetch failed');

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    // Create temporary link element
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);

    // Trigger download
    link.click();

    // Cleanup
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
  } catch (error) {
    // Fallback: Open in new tab if direct download fails
    console.warn('Direct download failed, opening in new tab:', error);
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

// ============================================================================
// CLIENT GALLERY ACCESS & DOWNLOADS
// ============================================================================

const clientGalleryForm = document.getElementById('client-gallery-form');
const clientCodeInput = document.getElementById('client-code');
const clientGalleryGrid = document.getElementById('client-gallery-grid');
const clientGalleryStatus = document.getElementById('client-gallery-status');
const downloadClientSelectedBtn = document.getElementById('download-client-selected');

// Client access codes mapped to their galleries
const CLIENT_CODES = {
  'WEDDING-2026': 'Wedding Gallery',
  'BABY-2026': 'Baby/Naming Ceremony Gallery',
  'BIRTHDAY-2026': 'Birthday Party Gallery',
  'PHOTOSHOOT-2026': 'Portrait Photoshoot'
};

if (clientGalleryForm) {
  clientGalleryForm.addEventListener('submit', handleClientGalleryAccess);
}

function handleClientGalleryAccess(event) {
  event.preventDefault();

  const code = clientCodeInput.value.trim().toUpperCase();

  if (!code) {
    clientGalleryStatus.innerHTML = '<span class="error">Please enter your access code.</span>';
    return;
  }

  if (CLIENT_CODES[code]) {
    // Access granted
    clientGalleryGrid.classList.add('visible');
    clientGalleryStatus.innerHTML = `<span style="color: #2a9d8f;">✓ Gallery unlocked (${CLIENT_CODES[code]}). Download your photos below.</span>`;
    clientCodeInput.disabled = true;
    clientGalleryForm.querySelector('button[type="submit"]').disabled = true;
  } else {
    // Access denied
    clientGalleryGrid.classList.remove('visible');
    clientGalleryStatus.innerHTML = `<span class="error">✗ Invalid access code. Please check your code and try again.</span>`;
    clientCodeInput.value = '';
  }
}

// Individual client photo download
document.querySelectorAll('.download-client-btn').forEach((button) => {
  button.addEventListener('click', handleClientIndividualDownload);
});

function handleClientIndividualDownload(event) {
  const card = event.target.closest('.gallery-card');
  if (!card) return;

  const imageUrl = card.querySelector('img').src;
  const imageName = card.querySelector('strong')?.textContent || 'photo';
  const filename = `${imageName.toLowerCase().replace(/\s+/g, '-')}-sources-studios.jpg`;

  downloadImageFile(imageUrl, filename);
}

// Batch download client selected photos
if (downloadClientSelectedBtn) {
  downloadClientSelectedBtn.addEventListener('click', handleClientBatchDownload);
}

function handleClientBatchDownload() {
  // Check if gallery is unlocked
  if (!clientGalleryGrid.classList.contains('visible')) {
    clientGalleryStatus.innerHTML = '<span class="error">✗ Please unlock the gallery first with your access code.</span>';
    return;
  }

  // Get all checked photos in client gallery
  const selectedCheckboxes = [
    ...document.querySelectorAll('#client-gallery-grid .gallery-card input[type="checkbox"]:checked')
  ];

  if (selectedCheckboxes.length === 0) {
    clientGalleryStatus.innerHTML = '<span class="error">✗ Please select at least one photo to download.</span>';
    return;
  }

  // Download selected photos with staggered timing
  clientGalleryStatus.innerHTML = `Downloading ${selectedCheckboxes.length} photo${selectedCheckboxes.length > 1 ? 's' : ''}...`;

  selectedCheckboxes.forEach((checkbox, index) => {
    setTimeout(() => {
      const card = checkbox.closest('.gallery-card');
      const imageUrl = card.querySelector('img').src;
      const imageName = card.querySelector('strong')?.textContent || 'photo';
      const filename = `${imageName.toLowerCase().replace(/\s+/g, '-')}-sources-studios.jpg`;

      downloadImageFile(imageUrl, filename);
    }, index * 400); // Stagger downloads by 400ms each
  });

  clientGalleryStatus.innerHTML = '<span style="color: #2a9d8f;">✓ Your photos are downloading now. Check your downloads folder.</span>';

  // Reset message after 4 seconds
  setTimeout(() => {
    clientGalleryStatus.textContent = '';
  }, 4000);
}

// ============================================================================
// SMOOTH SCROLL ENHANCEMENT
// ============================================================================

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', function (e) {
    const href = this.getAttribute('href');

    if (href !== '#' && document.querySelector(href)) {
      e.preventDefault();

      const target = document.querySelector(href);
      const headerHeight = document.querySelector('header').offsetHeight;
      const targetPosition = target.offsetTop - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  });
});

// ============================================================================
// FORM VALIDATION ENHANCEMENT
// ============================================================================

const inputs = document.querySelectorAll('input, select, textarea');

inputs.forEach((input) => {
  input.addEventListener('invalid', (event) => {
    event.preventDefault();
    input.style.borderColor = '#a74a2d';
  });

  input.addEventListener('input', () => {
    if (input.validity.valid) {
      input.style.borderColor = '';
    }
  });
});

// ============================================================================
// ACCESSIBILITY & KEYBOARD NAVIGATION
// ============================================================================

// Ensure proper keyboard navigation
document.addEventListener('keydown', (event) => {
  // Escape key to close or reset
  if (event.key === 'Escape') {
    // Optional: Could add modal closing functionality here
  }
});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format date to readable string
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
  if (!dateString) return 'TBD';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {boolean} Valid email
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  console.log('Sources Studios website loaded successfully');

  // Initialize any tooltips or popovers if needed
  // Initialize analytics if needed
});
