# Sources Studios - Complete Setup Guide

This guide will help you set up the entire system including the backend for emails and payments.

## Project Structure

```
sources studios/
├── index.html              # Main website
├── script.js               # Frontend JavaScript
├── style.css               # Styling
├── api-client.js           # Backend API communication
├── backend/                # Node.js Backend Server
│   ├── server.js           # Express server
│   ├── package.json        # Dependencies
│   ├── .env                # Environment variables (local)
│   ├── .env.example        # Environment template
│   └── README.md           # Backend documentation
```

## Setup Steps

### Step 1: Install Node.js

If you don't have Node.js installed, download it from: https://nodejs.org (LTS version recommended)

Verify installation:
```bash
node --version
npm --version
```

### Step 2: Install Backend Dependencies

```bash
cd "sources studios\backend"
npm install
```

This installs:
- Express (web framework)
- Nodemailer (email service)
- Stripe (payment processing)
- CORS (cross-origin support)
- And more...

### Step 3: Configure Environment Variables

#### For Local Testing (Mailtrap Email)

The `.env` file is already configured for local testing with Mailtrap. To use your own email:

1. Go to https://mailtrap.io and create a free account
2. Copy your SMTP credentials
3. Update `.env`:
   ```
   EMAIL_USER=your-mailtrap-inbox@mailtrap.io
   EMAIL_PASSWORD=your-mailtrap-password
   ```

#### For Production (Gmail)

1. Enable 2-Factor Authentication in your Google Account settings
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Update `.env`:
   ```
   EMAIL_SERVICE=gmail
   GMAIL_USER=your-email@gmail.com
   GMAIL_PASSWORD=your-app-password
   ```

### Step 4: Set Up Stripe (For Payments)

1. Create a Stripe account: https://stripe.com/en-il
2. Go to Dashboard → API Keys
3. Copy your TEST keys (for development)
4. Update `.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_YOUR_KEY_HERE
   STRIPE_PUBLIC_KEY=pk_test_YOUR_KEY_HERE
   ```

For webhooks (advanced):
1. Go to Developers → Webhooks
2. Add endpoint: `http://localhost:5000/api/webhook`
3. Copy the signing secret to:
   ```
   STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET
   ```

### Step 5: Start the Backend Server

```bash
cd "sources studios\backend"
npm run dev
```

You should see:
```
╔════════════════════════════════════════════╗
║   Sources Studios Backend Server Running   ║
║   Port: 5000                               ║
║   Environment: development                 ║
╚════════════════════════════════════════════╝
```

**Keep this terminal open!**

### Step 6: Test the Backend

Open another terminal and test the health check:

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Sources Studios Backend is running"
}
```

### Step 7: Open Your Website

The website is already configured to use the backend. When you submit the booking form:

1. It will try to send to the backend at `http://localhost:5000`
2. The backend will send a confirmation email
3. You'll see a success message

**Note:** Make sure the backend server is running (Step 5) when testing!

## Testing the System

### Test Booking Form

1. Open your website in a browser
2. Scroll to "Book Online" section
3. Fill out the form:
   - Name: Test User
   - Email: your-email@example.com
   - Event Type: Wedding
   - Other fields: Fill as desired
4. Click "Request booking"
5. You should receive an email confirmation

### Test Email Receiving

- Check your email (Mailtrap inbox or Gmail)
- Look for the booking confirmation
- Verify you can reply to the email

### Test Payments

1. Scroll to service cards and imagine clicking "Book Now" (you'll need to add payment buttons)
2. Use Stripe test cards:
   - Success: `4242 4242 4242 4242`
   - Decline: `4000 0000 0000 0002`
   - Expiry: Any future date (e.g., 12/25)
   - CVV: Any 3 digits (e.g., 123)

## Adding Payment Integration to Website

To add payment buttons to your services:

1. Add a button or link on each service card
2. When clicked, call the backend to create a payment intent
3. Use Stripe Elements or Stripe Hosted Checkout to collect payment
4. Confirm payment after successful charge

Example in frontend:

```javascript
async function handlePaymentClick(amount, eventType) {
  const response = await fetch('http://localhost:5000/api/create-payment-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: amount,
      eventType: eventType,
      description: `${eventType} Package - Sources Studios`
    })
  });

  const data = await response.json();
  if (data.success) {
    // Redirect to Stripe payment page or use Stripe Elements
    console.log('Payment intent created:', data.clientSecret);
  }
}
```

## Troubleshooting

### "Cannot find module 'express'"
- Run `npm install` in the backend folder
- Make sure you're in the correct directory

### Port 5000 already in use
```bash
# Windows - Find what's using port 5000
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <PID> /F

# Or use a different port in .env:
PORT=5001
```

### Emails not sending
1. Check `.env` credentials are correct
2. Verify Mailtrap/Gmail settings
3. Look for error messages in terminal
4. Mailtrap: Check spam folder in inbox

### CORS errors
- Make sure backend is running
- Check that frontend URL is added to cors options in `server.js`
- For file:// URLs, they should work (CORS disabled)

### Payment not working
1. Verify Stripe keys in `.env`
2. Use test cards (see Testing section)
3. Check Stripe Dashboard for error details

## Running in Production

When you're ready to go live:

1. **Upgrade Email**: Use proper email service (SendGrid, AWS SES)
2. **Use Stripe Live Keys**: Get from Stripe Dashboard
3. **Deploy Backend**: Use Heroku, Vercel, AWS Lambda, etc.
4. **Update API URL**: Change `http://localhost:5000` to your deployed server URL
5. **Enable HTTPS**: Stripe requires HTTPS for live payments
6. **Set Environment Variables**: Use platform-specific methods

### Deploy to Heroku (Free Option)

```bash
# Install Heroku CLI
# Then:
heroku login
cd "sources studios\backend"
heroku create your-app-name
heroku config:set STRIPE_SECRET_KEY=sk_live_...
heroku config:set EMAIL_SERVICE=gmail
heroku config:set GMAIL_USER=your-email@gmail.com
heroku config:set GMAIL_PASSWORD=your-app-password

git init
git add .
git commit -m "Initial commit"
git push heroku main
```

## Next Steps

1. ✅ Backend running locally
2. ✅ Email system working
3. ✅ Basic booking form sending emails
4. Next: Add payment integration to service cards
5. Next: Build admin dashboard to manage bookings
6. Next: Deploy to production

## Support

- Backend Docs: See `backend/README.md`
- Stripe Docs: https://stripe.com/docs
- Nodemailer Docs: https://nodemailer.com/
- Express Docs: https://expressjs.com/

## Important Security Notes

⚠️ **NEVER:**
- Commit `.env` files to Git
- Share your API keys publicly
- Use production keys for testing
- Leave default test configuration in production

✅ **ALWAYS:**
- Use `.env` files for secrets
- Rotate keys regularly
- Validate input on both frontend and backend
- Use HTTPS in production

---

Congratulations! You now have a fully functional booking and payment system for Sources Studios! 🎉
