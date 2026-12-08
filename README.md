# RajaLuck — HTML/CSS/JS + Supabase + Vercel

## 1. Supabase Setup (5 Minutes)
1. [Supabase.com](https://supabase.com) par free account banayein aur **New Project** create karein.
2. **SQL Editor** mein jaakar `supabase-schema.sql` file ka poora code paste karke **Run** dabayein.
3. **Project Settings → API** se apna **Project URL** aur **anon public key** copy karein.
4. `supabase-config.js` file khol kar `YOUR_SUPABASE_URL` aur `YOUR_SUPABASE_ANON_KEY` ki jagah paste karein.

*(Note: Agar aap abhi keys nahi daalte hain, tab bhi website **Demo Mode** mein 100% kaam karegi!)*

## 2. Vercel par Live Kaise Karein (2 Minutes)
1. Is folder (`/Users/anilkumar/Desktop/Shivam`) ko GitHub par push karein **ya** Vercel CLI use karein:
   ```bash
   npx vercel --prod
   ```
2. Ya [vercel.com/new](https://vercel.com/new) par jaakar apna GitHub repo import karein aur **Deploy** dabayein (`vercel.json` pehle se ready hai).

## 3. Admin Panel (`/adminpannel`) Setup
- **URL**: `/adminpannel` (Local: `http://localhost:8080/adminpannel/` | Vercel: `https://your-domain.vercel.app/adminpannel`)
- **Admin Email**: Sirf `shivam@gmail.com` se hi Admin Panel login allowed hai.
- **Live Supabase Mode**:
  1. `supabase-schema.sql` ko Supabase **SQL Editor** mein run karein (is mein `shivam@gmail.com` ke liye Admin RLS policies shaamil hain).
  2. Supabase Dashboard → **Authentication → Users → Add user** mein jaakar `shivam@gmail.com` aur apna password create karein (`Auto Confirm User` ON rakhein).
- **Demo Mode (Bina Supabase Keys ke)**:
  - Login: `shivam@gmail.com` / `shivam123`
  - Yahan se aap saare users dekh sakte hain aur kisi bhi user ka wallet balance manually **Set**, **+Add**, ya **-Deduct** kar sakte hain (main website ke wallet se live sync hota hai).
