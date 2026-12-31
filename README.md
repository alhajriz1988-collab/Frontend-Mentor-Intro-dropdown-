# Snap

تطبيق إدارة مشاريع للفرق، قيد البناء خطوة بخطوة. الخطوات في [docs/ROADMAP.md](docs/ROADMAP.md).

- `frontend`: واجهة Next.js
- `backend/Snap.Api`: واجهة برمجية بـ ASP.NET Core (‏.NET 10)

## التشغيل

شغّل كل جزء في نافذة منفصلة، من جذر المستودع.

الخلفية، على `http://localhost:5080`. تحتاج SQL Server يعمل على جهازك:

```powershell
cd backend
dotnet tool restore
dotnet ef database update --project Snap.Api
dotnet run --project Snap.Api
```

أمر `database update` ينشئ قاعدة `Snap` وجداولها، ويلزم مرة أولى ثم بعد كل migration جديد. إن كان اسم الخادم عندك غير `localhost`، فغيّره في `backend/Snap.Api/appsettings.Development.json`.

الواجهة، على `http://localhost:3000`:

```powershell
cd frontend
npm install
npm run dev
```

أنشئ حسابًا من `http://localhost:3000/register`، ثم تفتح صفحة المشاريع `/projects`. تحتاج الصفحتان الخلفية تعمل. لتغيير عنوان الـ API ضع `API_URL` في `frontend/.env.local`.

## الاختبارات

أوقف الـ API أولًا، ثم:

```powershell
cd backend
dotnet test
```

تحتاج SQL Server، وتستخدم قاعدة منفصلة اسمها `SnapTests` تُنشأ وتُحذف تلقائيًا.
