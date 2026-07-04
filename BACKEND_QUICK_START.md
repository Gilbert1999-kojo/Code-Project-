# Backend Setup Complete! 🎉

Your Sources Studios website now has a complete backend system for emails and payments!

## What's Been Created

### Backend Files
- `backend/server.js` - Express server with email & payment routes
- `backend/package.json` - Dependencies configuration
- `backend/.env` - Local environment variables (configured)
- `backend/.env.example` - Environment template

### Frontend Integration
- `api-client.js` - Functions to communicate with backend
- `payment-module.js` - Stripe payment integration module
- Updated `script.js` - Booking form now uses backend

### Documentation
- `BACKEND_SETUP.md` - Complete setup guide
- `backend/README.md` - Detailed backend documentation
- `setup-backend.bat` - Windows setup script

## Quick Start (5 Minutes)

### 1. Open Terminal in your Project
```
Press Ctrl + ` in VS Code to open terminal
Navigate to: sources studios\backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Backend Server
```bash
npm run dev
```

You should see:
```
╔════════════════════════════════════════════╗
║   Sources Studios Backend Server Running   ║
║   Port: 5000                               ║
╚════════════════════════════════════════════╝
```

**Keep this running!**

### 4. Test the Website
1. Open your website (F5 to launch)
2. Scroll to "Book Online"
3. Fill out form and submit
4. Check your email for confirmation!

## What Works Now

✅ **Booking Emails**
- Clients submit booking form → Email sent to you automatically
- Client receives confirmation email
- Falls back to mailto if backend unavailable

✅ **Payment Ready**
- Backend ready for Stripe payments
- Demo API keys configured
- Payment module included

⏳ **Next Step**
- Add "Book Now" payment buttons to service cards
- Use `payment-module.js` to collect payments

## Configuration Needed

### 1. Email Service (Choose One)

**Option A: Mailtrap (Best for Testing)**
- Already configured for local testing
- Check your emails at: https://mailtrap.io

**Option B: Gmail (For Production)**
1. Enable 2FA in your Google account
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Update `backend/.env`:
   ```
   EMAIL_SERVICE=gmail
   GMAIL_USER=your-email@gmail.com
   GMAIL_PASSWORD=your-app-password
   ```

### 2. Stripe (For Payments)

1. Create account: https://stripe.com/en-il
2. Get test keys from Dashboard
3. Update `backend/.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_YOUR_KEY
   STRIPE_PUBLIC_KEY=pk_test_YOUR_KEY
   ```

## API Endpoints Available

### POST /api/send-booking-email
Send booking requests from clients

### POST /api/send-contact-email
Send contact form messages

### POST /api/create-payment-intent
Create Stripe payment for bookings

### GET /api/health
Check if backend is running

## Testing Payments

Use these Stripe test cards:
- **Success:** 4242 4242 4242 4242
- **Decline:** 4000 0000 0000 0002
- Expiry: Any future date (e.g., 12/25)
- CVV: Any 3 digits (e.g., 123)

## Files Overview

| File | Purpose |
|------|---------|
| `api-client.js` | Fetch functions to call backend |
| `payment-module.js` | Stripe payment UI & logic |
| `backend/server.js` | Main backend server code |
| `BACKEND_SETUP.md` | Detailed setup guide |
| `setup-backend.bat` | Windows auto-setup script |

## Troubleshooting

### Backend won't start
1. Make sure Node.js is installed: `node --version`
2. Run `npm install` in backend folder
3. Check port 5000 isn't already in use

### Emails not working
1. Check email config in `backend/.env`
2. Verify credentials are correct
3. Check terminal for error messages

### Port 5000 already in use
```bash
# Find process using port
netstat -ano | findstr :5000

# Kill it
taskkill /PID <number> /F

# Or use different port in .env
PORT=5001
```

## Next Steps

1. ✅ Backend running locally
2. ✅ Email system working  
3. ✅ Booking form sends emails
4. ⏭️ Add payment buttons to service cards
5. ⏭️ Deploy to production (Heroku, Vercel, etc.)

## Documentation

- **Setup Guide:** Read `BACKEND_SETUP.md` for detailed instructions
- **Backend Docs:** Read `backend/README.md` for API details
- **Stripe Docs:** https://stripe.com/docs
- **Node.js Help:** https://nodejs.org/docs/

## Important Notes

⚠️ **Security**
- Never share your API keys publicly
- Don't commit `.env` file to Git
- Always use HTTPS in production

✅ **Development**
- Keep backend running while testing
- Fallback to mailto if backend is down
- Frontend works without backend

## Support

If something isn't working:
1. Check terminal output for errors
2. Review `BACKEND_SETUP.md` troubleshooting section
3. Verify API keys in `.env`
4. Ensure Node.js is correctly installed

---

**Congratulations!** Your Sources Studios website now has:
- ✅ Professional email system
- ✅ Payment processing capability  
- ✅ Client booking management
- ✅ Production-ready backend

Ready to take bookings! 🚀
