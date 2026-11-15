# Personal Link Hub

Linktree / Bento.me uslubidagi shaxsiy havolalar sahifasi va ichki admin panel.
**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Lucide React · qrcode.react

## Ishga tushirish

1. `.env.local` faylida admin parolini belgilang (namuna `.env.example` da):
   ```env
   ADMIN_PASSWORD=sizning_maxfiy_parolingiz
   ```

2. Loyihani ishga tushiring:
   ```bash
   npm install
   npm run dev      # http://localhost:3000 (Admin: http://localhost:3000/admin)
   npm run build && npm start   # production
   ```

## Boshqaruv (Admin Panel)

`/admin` sahifasi orqali kod yozmasdan quyidagilarni boshqarishingiz mumkin:
- **Profil sozlamalari:** Ism, mutaxassislik, bio, joylashuv, avatar, status ("Buyurtmalar uchun ochiq") va asosiy kontakt tugma.
- **Xizmatlar va Loyihalar:** Rang mavzusi, texnologiya teglari va ixtiyoriy "Loyihani ko'rish" havolasi (bo'sh bo'lsa tugma chiqmaydi).
- **Frilans birjalari:** `src/data/catalog.ts` dagi tayyor katalogdan tanlash.
- **Ijtimoiy tarmoqlar:** `src/data/catalog.ts` dagi tayyor katalogdan tanlash.

Barcha o'zgarishlar Server Actions orqali `src/data/database.json` fayliga saqlanadi va `revalidatePath` bilan darhol sahifada aks etadi.

## Tuzilma

```
src/
├─ app/
│  ├─ layout.tsx             # Dinamik SEO metadata, shrift, mavzu skripti
│  ├─ page.tsx               # Bosh sahifa (database.json dan o'qiydi)
│  ├─ admin/
│  │  ├─ page.tsx            # Himoyalangan admin sahifasi
│  │  └─ actions.ts          # Server Actions (CRUD + revalidatePath)
│  └─ api/database/route.ts  # GET /api/database
├─ components/
│  ├─ ProfileHeader.tsx      # Profil, status, ijtimoiy tarmoqlar
│  ├─ LinkCard.tsx           # Asosiy tugma va frilans birjalari kartalari
│  ├─ ProjectCard.tsx        # Rangli xizmat/loyiha kartalari (shartli link)
│  ├─ CatalogIconView.tsx    # Katalog brend ikonkalari
│  └─ admin/                 # Admin panel komponentlari
├─ data/
│  ├─ database.json          # Dinamik saqlanadigan ma'lumotlar bazasi
│  └─ catalog.ts             # Birjalar va ijtimoiy tarmoqlar katalogi
└─ lib/
   ├─ auth.ts                # Cookie sessiya va ADMIN_PASSWORD tekshiruvi
   ├─ db.ts                  # Atomik JSON o'qish/yozish
   ├─ themes.ts              # Loyiha kartalari rang mavzulari
   └─ types.ts               # TypeScript interfeyslari
```
