# Upload to GitHub - Step by Step Guide

Follow these steps to upload your Sources Studios project to GitHub.

## Prerequisites

1. **GitHub Account** - Create one at https://github.com (free)
2. **Git Installed** - Download from https://git-scm.com
3. **GitHub Desktop** (Optional) - Makes it easier at https://desktop.github.com

---

## Method 1: Command Line (Recommended)

### Step 1: Verify Git is Installed

Open PowerShell and run:
```bash
git --version
```

You should see a version number. If not, install Git from https://git-scm.com

### Step 2: Configure Git (First Time Only)

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@gmail.com"
```

### Step 3: Create GitHub Repository

1. Go to https://github.com/new
2. Fill in:
   - **Repository name:** `sources-studios`
   - **Description:** Professional photography website
   - **Privacy:** Private (as you requested)
   - Leave other options default
3. Click "Create repository"

### Step 4: Upload Your Project

Navigate to your project folder in PowerShell:

```bash
cd "C:\Users\Gilbert\Documents\VS Code\sources studios"
```

Then run these commands (copy & paste one at a time):

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Sources Studios website"

# Add remote repository (REPLACE with your GitHub URL)
git remote add origin https://github.com/YOUR-USERNAME/sources-studios.git

# Change branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

**Important:** Replace `YOUR-USERNAME` with your actual GitHub username!

### Step 5: Verify Upload

1. Go to https://github.com/YOUR-USERNAME/sources-studios
2. You should see all your files
3. Done! ✅

---

## Method 2: GitHub Desktop (Easier)

### Step 1: Install GitHub Desktop

Download from https://desktop.github.com

### Step 2: Sign In

1. Open GitHub Desktop
2. Sign in with your GitHub account
3. Click "Continue"

### Step 3: Create Repository

1. Click "Create a New Repository"
2. Fill in:
   - **Name:** sources-studios
   - **Local Path:** `C:\Users\Gilbert\Documents\VS Code\sources studios`
   - **Initialize with README:** Leave unchecked
   - **Git ignore:** Windows (Node)
   - **License:** None
3. Click "Create Repository"

### Step 4: Commit Files

1. In GitHub Desktop, all files appear under "Changes"
2. Type commit message: "Initial commit: Sources Studios website"
3. Click "Commit to main"

### Step 5: Publish Repository

1. Click "Publish repository" (top right)
2. Choose "Private" (as you requested)
3. Click "Publish Repository"
4. Done! ✅

### Step 6: Verify

1. Go to https://github.com/YOUR-USERNAME/sources-studios
2. You should see all your files

---

## Method 3: Web Upload (Simplest)

### Alternative: Drag & Drop to GitHub

1. Go to https://github.com/new
2. Create repository (same as Step 3 above)
3. After creation, you'll see upload option
4. Drag your files into the upload area
5. Done! ✅

---

## After Upload - What's on GitHub

Your repository will contain:
- ✅ Website files (HTML, CSS, JS)
- ✅ Backend folder
- ✅ Documentation
- ✅ README (shown on main page)
- ✅ .gitignore (hides sensitive files)

**NOT uploaded:**
- ❌ .env files (API keys, passwords - protected by .gitignore)
- ❌ node_modules (too large, ignored)
- ❌ .DS_Store / OS files

---

## Share Your Repository

After upload, share the link with anyone:

**Public link format:**
```
https://github.com/YOUR-USERNAME/sources-studios
```

**Example:**
```
https://github.com/john-doe/sources-studios
```

They can:
- View your code
- See your project structure
- Read your README
- Clone to their computer

---

## Common Issues & Solutions

### Git command not found
- **Solution:** Install Git from https://git-scm.com
- Restart PowerShell after installing

### "fatal: not a git repository"
- **Solution:** Make sure you're in the correct folder
- Run: `cd "C:\Users\Gilbert\Documents\VS Code\sources studios"`

### Authentication failed
- **Solution:** 
  1. Create a Personal Access Token: https://github.com/settings/tokens
  2. Use token as password instead of GitHub password
  3. Or use GitHub Desktop (handles this automatically)

### Remote already exists
- **Solution:** Remove old remote first
- Run: `git remote remove origin`
- Then add new one

### Files not uploading
- **Solution:** Check what's staged
- Run: `git status`
- Make sure no errors in console

---

## Next Steps

### Once on GitHub:

1. **Share the URL:**
   - Send repository link to friends
   - They can view your code

2. **Deploy from GitHub:**
   - Connect Vercel to your GitHub repo
   - Auto-deploy whenever you push updates
   - Get live URL for your website

3. **Keep Updating:**
   - Make changes locally
   - Run: `git add .`
   - Run: `git commit -m "description of changes"`
   - Run: `git push`

---

## Helpful Git Commands

### Check status
```bash
git status
```

### See changes
```bash
git diff
```

### View history
```bash
git log
```

### Create new branch
```bash
git checkout -b feature-name
```

### Switch branches
```bash
git checkout main
```

---

## Protecting Your Repository

Since it's private:
- ✅ Only you can see code
- ✅ Only you can make changes
- ✅ API keys are safe (in .env)
- ✅ No one can fork without permission

---

## GitHub Desktop Tips

- **Easier than command line**
- **Visual interface**
- **Syncs automatically**
- **Good for beginners**

Recommended if you're not comfortable with terminal!

---

## Need Help?

1. **GitHub Guide:** https://docs.github.com/en/get-started
2. **Git Basics:** https://git-scm.com/book
3. **GitHub Support:** https://support.github.com

---

## Success Checklist

- [ ] GitHub account created
- [ ] Git installed and configured
- [ ] Repository created on GitHub
- [ ] All files uploaded
- [ ] .env files NOT uploaded (security!)
- [ ] README visible on GitHub
- [ ] Private repository (as requested)
- [ ] Can view files on https://github.com/YOUR-USERNAME/sources-studios

**Once all checked, you're done!** 🎉

Your project is now backed up on GitHub and ready for future deployment and collaboration.

---

**Questions?** Check the GitHub Help: https://docs.github.com/en
