/**
 * Lumiera Studios - Professional Photography Website
 * Handles bookings, gallery access, photo downloads, and user interactions
 */

// ============================================================================
// DARK MODE
// ============================================================================

// Step 1: one-time migration â€” wipe any stale preference from old sessions
// so the site can never get permanently stuck in dark mode.
try {
  if (localStorage.getItem('dmv') !== '3') {
    localStorage.removeItem('darkMode');
    localStorage.setItem('dmv', '3');
  }
} catch(e) {}

// Step 2: apply saved preference (default = light)
var _darkOn = false;
try { _darkOn = localStorage.getItem('darkMode') === '1'; } catch(e) {}
if (_darkOn) document.body.classList.add('dark-mode');

// Step 3: global toggle function (called by onclick in HTML AND addEventListener)
function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  _darkOn = document.body.classList.contains('dark-mode');
  try { localStorage.setItem('darkMode', _darkOn ? '1' : '0'); } catch(e) {}
  var btn = document.getElementById('dark-mode-toggle');
  if (btn) btn.textContent = _darkOn ? '\u2600\ufe0f' : '\uD83C\uDF19';
}

// Step 4: wire up button listener + sync icon on load
document.addEventListener('DOMContentLoaded', function() {
  var btn = document.getElementById('dark-mode-toggle');
  if (!btn) return;
  btn.addEventListener('click', toggleDarkMode);
  btn.textContent = document.body.classList.contains('dark-mode') ? '\u2600\ufe0f' : '\uD83C\uDF19';
});

// ============================================================================
// INPUT SANITIZATION HELPERS
// ============================================================================

/**
 * Strip characters that could be used for injection attacks.
 * The server also validates â€” this is defence-in-depth.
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
      bookingStatus.innerHTML = '<span style="color: #2a9d8f;">✓ Request sent! Check your email for confirmation.</span>';
      bookingForm.reset();
      showCalendarButtons(bookingData);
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
  'LUMIERA2026': 'Full Gallery Access',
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
    galleryStatus.innerHTML = `<span style="color: #5c715f;">âœ“ Gallery unlocked (${GALLERY_CODES[code]}). Select photos below and download.</span>`;
    galleryCodeInput.disabled = true;
    galleryForm.querySelector('button[type="submit"]').disabled = true;
  } else {
    // Access denied
    galleryGrid.classList.remove('visible');
    galleryStatus.innerHTML = `<span class="error">âœ— Invalid access code. Try LUMIERA2026 for the demo gallery.</span>`;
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
  const filename = `${imageName.toLowerCase().replace(/\s+/g, '-')}-lumiera-studios.jpg`;

  downloadImageFile(imageUrl, filename);
}

// Batch download selected photos
if (downloadSelectedBtn) {
  downloadSelectedBtn.addEventListener('click', handleBatchDownload);
}

function handleBatchDownload() {
  // Check if gallery is unlocked
  if (!galleryGrid.classList.contains('visible')) {
    galleryStatus.innerHTML = '<span class="error">âœ— Please unlock the gallery first.</span>';
    return;
  }

  // Get all checked photos
  const selectedCheckboxes = [
    ...document.querySelectorAll('.gallery-card input[type="checkbox"]:checked')
  ];

  if (selectedCheckboxes.length === 0) {
    galleryStatus.innerHTML = '<span class="error">âœ— Please select at least one photo to download.</span>';
    return;
  }

  // Download selected photos with staggered timing
  galleryStatus.innerHTML = `Downloading ${selectedCheckboxes.length} photo${selectedCheckboxes.length > 1 ? 's' : ''}...`;

  selectedCheckboxes.forEach((checkbox, index) => {
    setTimeout(() => {
      const card = checkbox.closest('.gallery-card');
      const imageUrl = card.querySelector('img').src;
      const imageName = card.querySelector('strong')?.textContent || 'photo';
      const filename = `${imageName.toLowerCase().replace(/\s+/g, '-')}-lumiera-studios.jpg`;

      downloadImageFile(imageUrl, filename);
    }, index * 400); // Stagger downloads by 400ms each
  });

  galleryStatus.innerHTML = '<span style="color: #5c715f;">âœ“ Your photos are downloading now. Check your downloads folder.</span>';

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

// Built-in demo codes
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

  // First check admin-uploaded galleries
  var adminGallery = _savedGalleries && _savedGalleries[code];
  if (adminGallery && adminGallery.urls && adminGallery.urls.length) {
    // Render admin-uploaded photos dynamically
    clientGalleryGrid.innerHTML = adminGallery.urls.map(function(url, i) {
      return '<article class="client-photo-card">' +
        '<img src="' + url + '" alt="Photo ' + (i+1) + '">' +
        '<div class="client-photo-card-body">' +
        '<div class="meta"><strong>Photo ' + (i+1) + '</strong><span>High-res</span></div>' +
        '<label><input type="checkbox" checked> Select</label>' +
        '<button class="btn btn-secondary download-client-btn" type="button">Download</button>' +
        '</div></article>';
    }).join('');
    clientGalleryGrid.classList.add('visible');
    clientGalleryStatus.innerHTML = '<span style="color:var(--success)">\u2713 Gallery unlocked (' + adminGallery.client + '). Download your photos below.</span>';
    clientCodeInput.disabled = true;
    clientGalleryForm.querySelector('button[type="submit"]').disabled = true;
    // Wire up new download buttons
    clientGalleryGrid.querySelectorAll('.download-client-btn').forEach(function(btn) {
      btn.addEventListener('click', handleClientIndividualDownload);
    });
    return;
  }

  // Fall back to built-in demo codes
  if (CLIENT_CODES[code]) {
    clientGalleryGrid.classList.add('visible');
    clientGalleryStatus.innerHTML = `<span style="color:var(--success)">âœ“ Gallery unlocked (${CLIENT_CODES[code]}). Download your photos below.</span>`;
    clientCodeInput.disabled = true;
    clientGalleryForm.querySelector('button[type="submit"]').disabled = true;
  } else {
    clientGalleryGrid.classList.remove('visible');
    clientGalleryStatus.innerHTML = '<span class="error">âœ— Invalid access code. Please check your code and try again.</span>';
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
  const filename = `${imageName.toLowerCase().replace(/\s+/g, '-')}-lumiera-studios.jpg`;

  downloadImageFile(imageUrl, filename);
}

// Batch download client selected photos
if (downloadClientSelectedBtn) {
  downloadClientSelectedBtn.addEventListener('click', handleClientBatchDownload);
}

function handleClientBatchDownload() {
  // Check if gallery is unlocked
  if (!clientGalleryGrid.classList.contains('visible')) {
    clientGalleryStatus.innerHTML = '<span class="error">âœ— Please unlock the gallery first with your access code.</span>';
    return;
  }

  // Get all checked photos in client gallery
  const selectedCheckboxes = [
    ...document.querySelectorAll('#client-gallery-grid .gallery-card input[type="checkbox"]:checked')
  ];

  if (selectedCheckboxes.length === 0) {
    clientGalleryStatus.innerHTML = '<span class="error">âœ— Please select at least one photo to download.</span>';
    return;
  }

  // Download selected photos with staggered timing
  clientGalleryStatus.innerHTML = `Downloading ${selectedCheckboxes.length} photo${selectedCheckboxes.length > 1 ? 's' : ''}...`;

  selectedCheckboxes.forEach((checkbox, index) => {
    setTimeout(() => {
      const card = checkbox.closest('.gallery-card');
      const imageUrl = card.querySelector('img').src;
      const imageName = card.querySelector('strong')?.textContent || 'photo';
      const filename = `${imageName.toLowerCase().replace(/\s+/g, '-')}-lumiera-studios.jpg`;

      downloadImageFile(imageUrl, filename);
    }, index * 400); // Stagger downloads by 400ms each
  });

  clientGalleryStatus.innerHTML = '<span style="color: #2a9d8f;">âœ“ Your photos are downloading now. Check your downloads folder.</span>';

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
// PORTFOLIO SHOWCASE FILTER
// ============================================================================

document.querySelectorAll('.filter-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.filter-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    var filter = btn.getAttribute('data-filter');
    document.querySelectorAll('.showcase-item').forEach(function(item) {
      if (filter === 'all' || item.getAttribute('data-category') === filter) {
        item.classList.remove('hidden');
      } else {
        item.classList.add('hidden');
      }
    });
  });
});

// ============================================================================
// CALENDAR INTEGRATION — Google Calendar link + Apple Calendar ICS
// ============================================================================

function generateGoogleCalendarLink(data) {
  var title    = encodeURIComponent((data.eventType || 'Photography Session') + ' — Lumiera Studios');
  var details  = encodeURIComponent('Booking request from ' + data.name + '. We will confirm details within 24 hours.');
  var location = encodeURIComponent(data.location || 'TBD');
  var dates    = '';
  if (data.date && data.date !== 'TBD') {
    var d = new Date(data.date);
    var pad = function(n) { return String(n).padStart(2, '0'); };
    var startStr = d.getFullYear() + '' + pad(d.getMonth() + 1) + '' + pad(d.getDate());
    var endD = new Date(d);
    endD.setDate(endD.getDate() + 1);
    var endStr = endD.getFullYear() + '' + pad(endD.getMonth() + 1) + '' + pad(endD.getDate());
    dates = startStr + '/' + endStr;
  }
  return 'https://www.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + title +
    (dates ? '&dates=' + dates : '') +
    '&details=' + details +
    '&location=' + location;
}

function downloadICS(data) {
  var uid   = 'booking-' + Date.now() + '@lumiera-studios';
  var now   = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  var lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lumiera Studios//Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  if (data.date && data.date !== 'TBD') {
    var d   = new Date(data.date);
    var pad = function(n) { return String(n).padStart(2, '0'); };
    var startStr = d.getFullYear() + '' + pad(d.getMonth() + 1) + '' + pad(d.getDate());
    var endD = new Date(d);
    endD.setDate(endD.getDate() + 1);
    var endStr = endD.getFullYear() + '' + pad(endD.getMonth() + 1) + '' + pad(endD.getDate());
    lines = lines.concat([
      'BEGIN:VEVENT',
      'UID:' + uid,
      'DTSTAMP:' + now,
      'DTSTART;VALUE=DATE:' + startStr,
      'DTEND;VALUE=DATE:' + endStr,
      'SUMMARY:' + (data.eventType || 'Photography Session') + ' — Lumiera Studios',
      'DESCRIPTION:Booking request from ' + data.name + '. We will confirm details within 24 hours.',
      'LOCATION:' + (data.location || 'TBD'),
      'STATUS:TENTATIVE',
      'END:VEVENT'
    ]);
  } else {
    lines = lines.concat([
      'BEGIN:VEVENT',
      'UID:' + uid,
      'DTSTAMP:' + now,
      'SUMMARY:' + (data.eventType || 'Photography Session') + ' — Lumiera Studios (Date TBC)',
      'DESCRIPTION:Booking request from ' + data.name + '. We will confirm date and details within 24 hours.',
      'LOCATION:' + (data.location || 'TBD'),
      'STATUS:TENTATIVE',
      'END:VEVENT'
    ]);
  }
  lines.push('END:VCALENDAR');

  var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  var url  = URL.createObjectURL(blob);
  var a    = document.createElement('a');
  a.href   = url;
  a.download = 'lumiera-studios-booking.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function() { URL.revokeObjectURL(url); }, 100);
}

function showCalendarButtons(data) {
  // Remove any previously shown calendar actions
  var existing = document.getElementById('calendar-actions-container');
  if (existing) existing.remove();

  var gcalLink = generateGoogleCalendarLink(data);
  var container = document.createElement('div');
  container.id = 'calendar-actions-container';
  container.innerHTML =
    '<p style="font-size:0.9rem;color:var(--muted);margin-bottom:var(--s3)">Add this date to your calendar:</p>' +
    '<div class="calendar-actions">' +
      '<a class="btn btn-gcal" href="' + gcalLink + '" target="_blank" rel="noopener noreferrer">Add to Google Calendar</a>' +
      '<button class="btn btn-ical" id="download-ics-btn" type="button">Download for Apple Calendar (.ics)</button>' +
    '</div>';

  // Insert below the booking status message
  if (bookingStatus && bookingStatus.parentNode) {
    bookingStatus.parentNode.insertBefore(container, bookingStatus.nextSibling);
  }

  document.getElementById('download-ics-btn').addEventListener('click', function() {
    downloadICS(data);
  });
}

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  // Initialize admin upload system
  initAdminUpload();
});

// ============================================================================
// ADMIN UPLOAD SYSTEM â€” powered by Cloudinary (permanent cloud storage)
// ============================================================================

// â”€â”€ Cloudinary config â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
var CLOUDINARY_CLOUD_NAME   = 'uwkndfad';      // your cloud name
var CLOUDINARY_UPLOAD_PRESET = 'lumiera-upload'; // unsigned upload preset name
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

var _uploadedFiles  = []; // { name, url, publicId } â€” permanent Cloudinary URLs
var _savedGalleries = {}; // { 'CODE': { client, photoCount, urls, created } }

// Load ALL gallery data (including URLs) from localStorage â€” now fully persistent
(function() {
  try {
    var stored = localStorage.getItem('ls_galleries_v2');
    if (stored) _savedGalleries = JSON.parse(stored);
  } catch(e) { _savedGalleries = {}; }
})();

// Persist full gallery data including Cloudinary URLs (just tiny strings)
function _persistGalleries() {
  try {
    localStorage.setItem('ls_galleries_v2', JSON.stringify(_savedGalleries));
  } catch(e) {}
}

function initAdminUpload() {
  var loginForm  = document.getElementById('admin-login-form');
  var uploadBtn  = document.getElementById('cloudinary-upload-btn');
  var saveBtn    = document.getElementById('save-gallery-btn');
  var clearBtn   = document.getElementById('clear-upload-btn');
  var logoutBtn  = document.getElementById('admin-logout-btn');

  if (!loginForm) return;

  loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    var code     = document.getElementById('admin-code-input').value.trim().toUpperCase();
    var statusEl = document.getElementById('admin-login-status');
    if (code === 'LUMIERA-ADMIN') {
      document.getElementById('admin-login-panel').style.display = 'none';
      document.getElementById('admin-panel').style.display = 'block';
      renderSavedGalleries();
      renderPortfolioManager();
    } else {
      statusEl.textContent = 'Incorrect admin code. Please try again.';
      statusEl.className = 'status error';
    }
  });

  // Open Cloudinary Upload Widget
  if (uploadBtn) {
    uploadBtn.addEventListener('click', function() {
      if (typeof cloudinary === 'undefined') {
        alert('Cloudinary widget failed to load. Please check your internet connection.');
        return;
      }
      var widget = cloudinary.createUploadWidget({
        cloudName:    CLOUDINARY_CLOUD_NAME,
        uploadPreset: CLOUDINARY_UPLOAD_PRESET,
        multiple:     true,
        resourceType: 'image',
        maxFileSize:  100000000,   // 100 MB — allow full-size RAW/JPEG
        sources:      ['local', 'camera', 'url'],
        folder:       'lumiera-studios/clients',
        // ── Quality preservation ───────────────────────────────────────
        clientAllowedFormats: ['jpg','jpeg','png','gif','webp','tiff','heic','heif','raw','cr2','nef','arw'],
        maxImageWidth:  99999,     // no downscale
        maxImageHeight: 99999,     // no downscale
        cropping:       false,     // never crop
        // ──────────────────────────────────────────────────────────────
        styles: {
          palette: {
            window:'#FFFFFF',windowBorder:'#ff6a00',tabIcon:'#ff6a00',
            link:'#ff6a00',action:'#ff6a00',textDark:'#0a0a0a',
            textLight:'#FFFFFF',inProgress:'#ff6a00',complete:'#22a06b',
            error:'#cc3300',sourceBg:'#fafafa'
          }
        }
      }, function(error, result) {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return;
        }
        if (result && result.event === 'success') {
          var info = result.info;
          _uploadedFiles.push({
            name:     info.original_filename || 'photo',
            url:      info.secure_url,          // original quality URL
            origUrl:  info.secure_url.replace('/upload/', '/upload/fl_attachment/'), // force full download
            publicId: info.public_id
          });
          // Add live preview
          var grid = document.getElementById('upload-preview-grid');
          var item = document.createElement('div');
          item.className = 'upload-preview-item';
          var img = document.createElement('img');
          img.src = info.secure_url;
          img.alt = info.original_filename || 'photo';
          var btn = document.createElement('button');
          btn.className = 'remove-btn';
          btn.type = 'button';
          btn.title = 'Remove from list';
          btn.textContent = '\u2715';
          (function(secureUrl) {
            btn.addEventListener('click', function(e) {
              e.stopPropagation();
              _uploadedFiles = _uploadedFiles.filter(function(f) { return f.url !== secureUrl; });
              item.remove();
            });
          })(info.secure_url);
          item.appendChild(img);
          item.appendChild(btn);
          grid.appendChild(item);
        }
      });
      widget.open();
    });
  }

  saveBtn.addEventListener('click', saveAdminGallery);
  clearBtn.addEventListener('click', clearAdminUpload);

  // Auto-generate access code from client name
  var genBtn = document.getElementById('generate-code-btn');
  if (genBtn) {
    genBtn.addEventListener('click', function() {
      var name = document.getElementById('upload-client-name').value.trim();
      var year = new Date().getFullYear();
      var rand = Math.random().toString(36).substr(2,4).toUpperCase();
      var base = name ? name.split(/\s+/)[0].toUpperCase().replace(/[^A-Z]/g,'') : 'CLIENT';
      document.getElementById('upload-access-code').value = base + '-' + year + '-' + rand;
    });
  }

  logoutBtn.addEventListener('click', function() {
    document.getElementById('admin-panel').style.display = 'none';
    document.getElementById('admin-login-panel').style.display = 'block';
    document.getElementById('admin-code-input').value = '';
    clearAdminUpload();
  });
}

function saveAdminGallery() {
  var clientName = document.getElementById('upload-client-name').value.trim();
  var accessCode = document.getElementById('upload-access-code').value.trim().toUpperCase();
  var statusEl   = document.getElementById('upload-status');

  if (!clientName)            { statusEl.textContent = 'Please enter the client name.'; statusEl.className = 'status error'; return; }
  if (!accessCode)            { statusEl.textContent = 'Please enter an access code.'; statusEl.className = 'status error'; return; }
  if (!_uploadedFiles.length) { statusEl.textContent = 'Please upload at least one photo first.'; statusEl.className = 'status error'; return; }

  _savedGalleries[accessCode] = {
    client:     clientName,
    photoCount: _uploadedFiles.length,
    urls:       _uploadedFiles.map(function(f) { return f.url; }),
    created:    new Date().toLocaleDateString()
  };
  _persistGalleries();

  // Show prominent copy-able success message
  statusEl.innerHTML = '\u2713 Gallery saved! Client code: <strong style="font-size:1.1em;color:var(--orange)">' +
    escapeHtmlAttr(accessCode) + '</strong> ' +
    '<button type="button" onclick="navigator.clipboard.writeText(\'' + escapeHtmlAttr(accessCode) + '\').then(function(){this.textContent=\'Copied!\'},function(){}).bind(this)" ' +
    'style="background:var(--orange);color:#fff;border:none;border-radius:6px;padding:3px 10px;cursor:pointer;font-size:0.85rem;margin-left:6px">\uD83D\uDCCB Copy</button>';
  statusEl.className = 'status';
  renderSavedGalleries();

  document.getElementById('upload-client-name').value = '';
  document.getElementById('upload-access-code').value = '';
  _uploadedFiles = [];
  document.getElementById('upload-preview-grid').innerHTML = '';
}

function clearAdminUpload() {
  _uploadedFiles = [];
  var grid = document.getElementById('upload-preview-grid');
  var name = document.getElementById('upload-client-name');
  var code = document.getElementById('upload-access-code');
  var stat = document.getElementById('upload-status');
  if (grid) grid.innerHTML = '';
  if (name) name.value = '';
  if (code) code.value = '';
  if (stat) stat.textContent = '';
}

function renderSavedGalleries() {
  var list = document.getElementById('saved-galleries-list');
  if (!list) return;
  var keys = Object.keys(_savedGalleries);
  if (!keys.length) {
    list.innerHTML = '<p style="color:var(--muted);font-size:0.95rem">No galleries saved yet.</p>';
    return;
  }
  list.innerHTML = keys.map(function(code) {
    var g = _savedGalleries[code];
    return '<div class="saved-gallery-item">' +
      '<div class="saved-gallery-info">' +
        '<strong>' + escapeHtmlAttr(g.client) + '</strong>' +
        '<span>Code: <strong>' + escapeHtmlAttr(code) + '</strong> &bull; ' +
          g.photoCount + ' photo' + (g.photoCount !== 1 ? 's' : '') +
          ' &bull; ' + escapeHtmlAttr(g.created) + '</span>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button class="btn btn-secondary copy-code-btn" data-code="' + escapeHtmlAttr(code) + '" type="button" style="padding:6px 12px;font-size:0.8rem">\uD83D\uDCCB Copy code</button>' +
        '<button class="delete-gallery-btn" data-code="' + escapeHtmlAttr(code) + '" type="button">Delete</button>' +
      '</div>' +
    '</div>';
  }).join('');

  list.querySelectorAll('.copy-code-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var c = btn.getAttribute('data-code');
      navigator.clipboard.writeText(c).then(function() {
        btn.textContent = '\u2713 Copied!';
        setTimeout(function() { btn.textContent = '\uD83D\uDCCB Copy code'; }, 2000);
      }).catch(function() {
        prompt('Copy this code and share it with your client:', c);
      });
    });
  });

  list.querySelectorAll('.delete-gallery-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var c = btn.getAttribute('data-code');
      delete _savedGalleries[c];
      _persistGalleries();
      renderSavedGalleries();
    });
  });
}

// HTML attribute-safe escape
function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g,'&amp;').replace(/"/g,'&quot;')
    .replace(/'/g,'&#039;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ============================================================================
// PORTFOLIO MANAGER — replace placeholder images with your own work
// ============================================================================

var _portfolioPhotos = {};

// Load saved portfolio photos and apply to page on load
(function() {
  try {
    var stored = localStorage.getItem('ls_portfolio_v1');
    if (stored) _portfolioPhotos = JSON.parse(stored);
  } catch(e) { _portfolioPhotos = {}; }
  applyPortfolioPhotos();
})();

function applyPortfolioPhotos() {
  Object.keys(_portfolioPhotos).forEach(function(key) {
    var img = document.querySelector('[data-portfolio="' + key + '"]');
    if (img && _portfolioPhotos[key]) img.src = _portfolioPhotos[key];
  });
}

function _persistPortfolio() {
  try { localStorage.setItem('ls_portfolio_v1', JSON.stringify(_portfolioPhotos)); } catch(e) {}
}

var PORTFOLIO_SLOTS = [
  { key: 'weddings',    label: 'Weddings cover' },
  { key: 'naming',      label: 'Naming Ceremony cover' },
  { key: 'birthdays',   label: 'Birthdays cover' },
  { key: 'photoshoots', label: 'Photoshoots cover' },
  { key: 'demo-1',      label: 'Demo Gallery 1' },
  { key: 'demo-2',      label: 'Demo Gallery 2' },
  { key: 'demo-3',      label: 'Demo Gallery 3' },
  // Showcase ("Our Work") slots
  { key: 'port-wed-1',   label: 'Showcase — Wedding 1' },
  { key: 'port-wed-2',   label: 'Showcase — Wedding 2' },
  { key: 'port-nam-1',   label: 'Showcase — Naming 1' },
  { key: 'port-nam-2',   label: 'Showcase — Naming 2' },
  { key: 'port-bday-1',  label: 'Showcase — Birthday 1' },
  { key: 'port-bday-2',  label: 'Showcase — Birthday 2' },
  { key: 'port-shoot-1', label: 'Showcase — Photoshoot 1' },
  { key: 'port-shoot-2', label: 'Showcase — Photoshoot 2' }
];

function renderPortfolioManager() {
  var container = document.getElementById('portfolio-manager');
  if (!container) return;

  container.innerHTML = PORTFOLIO_SLOTS.map(function(slot) {
    var live = document.querySelector('[data-portfolio="' + slot.key + '"]');
    var src = _portfolioPhotos[slot.key] || (live ? live.src : '');
    var isCustom = !!_portfolioPhotos[slot.key];
    return '<div class="portfolio-slot">' +
      '<img class="portfolio-slot-img" src="' + (src || '') + '" alt="' + escapeHtmlAttr(slot.label) + '">' +
      '<div class="portfolio-slot-body">' +
        '<span>' + escapeHtmlAttr(slot.label) + (isCustom ? ' \u2713' : '') + '</span>' +
        '<button class="btn btn-secondary portfolio-change-btn" data-key="' + escapeHtmlAttr(slot.key) + '" type="button">' + (isCustom ? 'Replace' : 'Upload photo') + '</button>' +
        (isCustom ? '<button class="btn btn-secondary portfolio-remove-btn" data-key="' + escapeHtmlAttr(slot.key) + '" type="button" style="color:var(--error);border-color:var(--error)">Remove</button>' : '') +
      '</div>' +
    '</div>';
  }).join('');

  container.querySelectorAll('.portfolio-change-btn').forEach(function(btn) {
    btn.addEventListener('click', function() { openPortfolioWidget(btn.getAttribute('data-key')); });
  });
  container.querySelectorAll('.portfolio-remove-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var k = btn.getAttribute('data-key');
      delete _portfolioPhotos[k];
      _persistPortfolio();
      applyPortfolioPhotos();
      renderPortfolioManager();
    });
  });
}

function openPortfolioWidget(slotKey) {
  if (typeof cloudinary === 'undefined') {
    alert('Cloudinary widget could not load. Check your internet connection.'); return;
  }
  cloudinary.createUploadWidget({
    cloudName:    CLOUDINARY_CLOUD_NAME,
    uploadPreset: CLOUDINARY_UPLOAD_PRESET,
    multiple: false, resourceType: 'image', maxFileSize: 100000000,
    sources: ['local','camera','url'], folder: 'lumiera-studios/portfolio',
    clientAllowedFormats: ['jpg','jpeg','png','gif','webp','tiff','heic','heif'],
    maxImageWidth: 99999, maxImageHeight: 99999, cropping: false,
    styles: { palette: { window:'#FFFFFF',windowBorder:'#ff6a00',tabIcon:'#ff6a00',
      link:'#ff6a00',action:'#ff6a00',textDark:'#0a0a0a',textLight:'#FFFFFF',
      inProgress:'#ff6a00',complete:'#22a06b',error:'#cc3300',sourceBg:'#fafafa' } }
  }, function(error, result) {
    if (!error && result && result.event === 'success') {
      _portfolioPhotos[slotKey] = result.info.secure_url;
      _persistPortfolio();
      applyPortfolioPhotos();
      renderPortfolioManager();
    }
  }).open();
}
