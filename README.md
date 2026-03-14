# RepDesk — Sales OS for Small Teams

A full-stack sales accountability app for small businesses.

## What's included

```
repdesk/
├── index.html              # App shell (React entry point)
├── vercel.json             # Routing config for Vercel
├── package.json
├── vite.config.js
├── .gitignore
├── public/
│   └── landing.html        # Marketing landing page → getrepdesk.com/landing
└── src/
    ├── main.jsx            # React root
    └── App.jsx             # Full RepDesk app
```

## URLs after deployment

| URL | What it shows |
|-----|---------------|
| `getrepdesk.com` | RepDesk app (login → dashboard) |
| `getrepdesk.com/landing` | Marketing landing page with waitlist |

## Deploy in 10 minutes

### Step 1 — Push to GitHub
1. Go to github.com → New repository → name it `repdesk` → Public
2. Click "uploading an existing file"
3. Drag in ALL files from this folder (including the `src/` and `public/` folders)
4. Commit to main

### Step 2 — Deploy on Vercel (free)
1. Go to vercel.com → Sign up with GitHub
2. Click "Add New Project" → Import your `repdesk` repo
3. Framework preset: **Vite** (auto-detected — don't change anything)
4. Click **Deploy**
5. Your app is live at `repdesk.vercel.app`

### Step 3 — Add a custom domain (optional, ~10 min)
1. Buy `getrepdesk.com` on Namecheap (~$10/yr)
2. In Vercel → your project → Settings → Domains
3. Add `getrepdesk.com` and `www.getrepdesk.com`
4. Copy the DNS records Vercel gives you into Namecheap
5. Wait 5–30 minutes for propagation

### Step 4 — Share your links
- Send customers to: `getrepdesk.com` (the app)
- Share on LinkedIn/Reddit: `getrepdesk.com/landing` (the marketing page)
- Founding member offer is at: `getrepdesk.com/landing#waitlist`

## Local development

```bash
npm install
npm run dev
# App runs at http://localhost:5173
# Landing page at http://localhost:5173/landing
```

## Demo accounts (for testing)
- `ted@example.com` — Manager view
- `sarah@example.com` — Sales rep view  
- `marcus@example.com` — Sales rep view

## Collecting waitlist leads

Waitlist form submissions save to `localStorage` right now.

To collect leads via email, replace the `submitWaitlist()` function in `public/landing.html` with a Formspree endpoint:

```javascript
async function submitWaitlist() {
  const name = document.getElementById('wf-name').value.trim();
  const email = document.getElementById('wf-email').value.trim();
  if (!name || !email) { alert('Please enter your name and email.'); return; }

  await fetch('https://formspree.io/f/YOUR_FORM_ID', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email,
      company: document.getElementById('wf-company').value,
      size: document.getElementById('wf-size').value,
      current: document.getElementById('wf-current').value
    })
  });

  document.getElementById('wf-wrap').style.display = 'none';
  document.getElementById('wf-success').style.display = 'block';
}
```

Sign up free at formspree.io → create a form → copy your form ID.

## Features
- Dashboard with live team snapshot + stale deal alerts
- Activity Log with daily goals + CSV export
- Pipeline board (5 stages, stale deal detection)
- Quota Tracker with per-rep progress
- Activity Goals per rep per activity type
- Weekly Digest (auto-generated, copy-paste ready)
- Deal Notes Feed + Win/Loss tracking
- Team management with email-based login
- CSV export on activity log and pipeline

## Next steps to monetize
1. Add Stripe for subscription billing (stripe.com)
2. Swap localStorage for Supabase (supabase.com — free tier)
3. Set up Formspree for waitlist email collection
4. Post your origin story on LinkedIn linking to `/landing`
