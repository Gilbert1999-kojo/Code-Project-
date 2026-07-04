# Sources Studios 📸

Professional photography website for weddings, naming ceremonies, birthdays, and photoshoots.

## Features

✨ **Modern, Responsive Design**
- Ocean blue & seafoam color theme
- Mobile-friendly interface
- Dark mode support

📧 **Email System**
- Automated booking confirmations
- Client notifications
- Direct email communication

💳 **Payment Processing**
- Stripe integration
- Support for Google Pay, Apple Pay, Credit Cards
- Secure transactions in Israeli Shekels (₪)

📸 **Client Gallery**
- Private, password-protected galleries
- High-resolution photo downloads
- Batch download capabilities

🎯 **Booking Management**
- Online booking requests
- Service packages (Wedding, Naming Ceremony, Birthday, Photoshoot)
- Client-specific access codes

🌙 **Dark Mode**
- Toggle switch in navigation
- Automatic system preference detection
- Persistent user preference

## Project Structure

```
sources studios/
├── index.html              # Main website
├── script.js               # Frontend functionality
├── style.css               # Styling & responsive design
├── api-client.js           # Backend API calls
├── payment-module.js       # Stripe payment integration
├── backend/                # Node.js Express backend
│   ├── server.js           # Express server
│   ├── package.json        # Dependencies
│   ├── .env                # Environment variables
│   └── README.md           # Backend documentation
└── images/                 # Photo assets
```

## Getting Started

### Quick Start (Frontend Only)

1. Clone the repository
```bash
git clone https://github.com/YOUR-USERNAME/sources-studios.git
cd sources-studios
```

2. Open in browser
```bash
# Simply open index.html in your browser
# Or use Live Server in VS Code (F5)
```

3. View website at `http://localhost:5500` (or your local server)

### Full Setup (With Backend)

1. Install Node.js from https://nodejs.org

2. Set up backend
```bash
cd backend
npm install
npm run dev
```

3. Open website in browser
   - Booking form will send real emails
   - Payment processing will work
   - Client galleries functional

## Configuration

### Email Setup

Edit `backend/.env`:

**Gmail:**
```
EMAIL_SERVICE=gmail
GMAIL_USER=your-email@gmail.com
GMAIL_PASSWORD=your-app-password
```

**Mailtrap (Testing):**
```
EMAIL_SERVICE=mailtrap
EMAIL_USER=your-mailtrap-email
EMAIL_PASSWORD=your-mailtrap-password
```

### Stripe Payment Keys

Add your Stripe test keys to `backend/.env`:
```
STRIPE_SECRET_KEY=sk_test_YOUR_KEY
STRIPE_PUBLIC_KEY=pk_test_YOUR_KEY
```

## Features in Detail

### 🎨 Services
- Wedding photography packages
- Naming ceremony coverage
- Birthday party photography
- Portrait photoshoots
- Flexible pricing in ILS

### 📱 Responsive Design
- Desktop
- Tablet
- Mobile-optimized
- Touch-friendly buttons

### 🔐 Client Gallery Access
- Unique access codes per client
- Demo codes for testing: WEDDING-2026, BABY-2026, BIRTHDAY-2026
- Individual & batch downloads
- High-resolution downloads

### 🎭 Dark Mode
- Toggle in navigation header
- Automatic system preference detection
- Smooth transitions
- Persistent storage

## Tech Stack

**Frontend:**
- HTML5
- CSS3 (with CSS variables)
- Vanilla JavaScript
- Dark mode support

**Backend:**
- Node.js
- Express.js
- Nodemailer (email)
- Stripe (payments)
- CORS enabled

**Styling:**
- Ocean Blue theme (#0d3b66)
- Seafoam accents (#2a9d8f)
- Responsive grid system
- CSS animations

## Deployment

### Deploy Frontend (Vercel)
1. Push to GitHub
2. Go to https://vercel.com
3. Connect your repository
4. Deploy automatically

### Deploy Backend (Heroku)
1. Create Heroku account
2. Deploy backend folder
3. Set environment variables
4. Get backend URL
5. Update frontend API URL

See `BACKEND_SETUP.md` for detailed deployment instructions.

## Browser Support

- Chrome/Edge (Latest)
- Firefox (Latest)
- Safari (Latest)
- Mobile browsers

## Testing

### Test Booking Form
1. Scroll to "Book Online"
2. Fill form and submit
3. Check email for confirmation

### Test Gallery Access
Demo code: `SOURCES2026`

### Test Payments
Use Stripe test card:
- Card: `4242 4242 4242 4242`
- Expiry: Any future date
- CVV: Any 3 digits

## Important Files

| File | Purpose |
|------|---------|
| `index.html` | Main website structure |
| `script.js` | Frontend interactivity |
| `style.css` | All styling & theming |
| `api-client.js` | Backend communication |
| `payment-module.js` | Stripe integration |
| `BACKEND_QUICK_START.md` | Backend setup guide |
| `BACKEND_SETUP.md` | Detailed backend config |

## Performance

- ⚡ Fast load times
- 📉 Optimized images
- 🔒 Secure payment processing
- 📧 Reliable email delivery

## Security Notes

⚠️ **Important:**
- Never commit `.env` files
- Keep API keys private
- Use HTTPS in production
- Validate all inputs server-side

## Contributing

For updates and improvements:
1. Create a new branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## Support

For issues or questions:
- Check README files
- Review backend/README.md
- See BACKEND_SETUP.md troubleshooting
- Check browser console for errors

## Future Enhancements

- [ ] Admin dashboard
- [ ] Client login portal
- [ ] Photo editing tools
- [ ] Advanced analytics
- [ ] Testimonials section
- [ ] Blog/portfolio updates
- [ ] SMS notifications
- [ ] Package customization

## License

MIT License - Feel free to use this as a template

## Contact

📧 Email: baafielijah3@gmail.com
📱 Phone: 050-296-2165

---

**Built with ❤️ for Sources Studios**

Live website: (Add your deployed URL here)
