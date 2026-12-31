# Snap

تطبيق إدارة مشاريع للفرق: Next.js في الواجهة، و ASP.NET Core ‏(.NET 10) و SQL Server في الخلفية.

- لوحة Kanban بالسحب والإفلات، بالفأرة واللمس ولوحة المفاتيح
- أعضاء ودعوات وثلاثة أدوار: Viewer و Member و Owner
- تحديث مباشر بين المتصفحات بـ SignalR
- تعليقات وسجل نشاط لكل مهمة
- مواعيد وتقويم ولوحة متابعة لكل مشروع

بُني خطوة بخطوة، والخطوات في [docs/ROADMAP.md](docs/ROADMAP.md).

## التشغيل بـ Docker

يحتاج [Docker Desktop](https://www.docker.com/products/docker-desktop/) فقط.

```powershell
Copy-Item .env.example .env
```

افتح `.env` واكتب كلمة مرور للقاعدة، ثم:

```powershell
docker compose up --build
```

افتح `http://localhost:3000`. للإيقاف اضغط `Ctrl+C`، ثم `docker compose down`. البيانات تبقى محفوظة.

- `docker compose down -v` **يحذف كل البيانات**.
- كلمة المرور تُثبَّت عند أول تشغيل. تغييرها في `.env` بعد ذلك لا يغيّرها داخل القاعدة.

## التشغيل للتطوير

يحتاج Node.js و ‎.NET 10 SDK و SQL Server على جهازك. شغّل كل جزء في نافذة منفصلة، من جذر المستودع.

الخلفية، على `http://localhost:5080`:

```powershell
cd backend
dotnet tool restore
dotnet ef database update --project Snap.Data --startup-project Snap.Api
dotnet run --project Snap.Api
```

أمر `database update` ينشئ قاعدة `Snap` وجداولها، ويلزم مرة أولى ثم بعد كل migration جديد. إن كان اسم الخادم عندك غير `localhost`، فغيّره في `backend/Snap.Api/appsettings.Development.json`.

الواجهة، على `http://localhost:3000`:

```powershell
cd frontend
npm install
npm run dev
```

لتغيير عنوان الـ API ضع `API_URL` في `frontend/.env.local`.

## الاختبارات

أوقف الـ API أولًا، ثم:

```powershell
cd backend
dotnet test
```

تحتاج SQL Server، وتستخدم قاعدة منفصلة اسمها `SnapTests` تُنشأ وتُحذف تلقائيًا.

## ترتيب المشروع

| المجلد | ما فيه | يعتمد على |
|---|---|---|
| `backend/Snap.Domain` | الكيانات: المشروع والمهمة والعضو | لا شيء من مشاريعنا |
| `backend/Snap.Data` | الجداول وملفات الـ migration | `Snap.Domain` |
| `backend/Snap.Api` | العمليات والصلاحيات والتحديث المباشر | `Snap.Data` |
| `backend/Snap.Api.Tests` | اختبارات تشغّل الـ API كاملًا | `Snap.Api` |
| `frontend/src/app` | الصفحات | `components` و `lib` |

لإضافة migration بعد تعديل كيان:

```powershell
cd backend
dotnet ef migrations add NAME --project Snap.Data --startup-project Snap.Api
```

## قبل النشر على الإنترنت

ملف `compose.yaml` مجهّز لجهازك. على خادم حقيقي تحتاج أيضًا إلى:

1. **HTTPS**، بخادم أمامي مثل Caddy. الـ cookie لا يعمل دونه إلا على `localhost`.
2. مستخدم لقاعدة البيانات بصلاحيات محدودة بدل `sa`.
3. نسخ احتياطي للقاعدة.
4. رمز تسجيل في متغير البيئة `SignupCode` للـ API، بطول 20 حرفًا عشوائيًا أو أكثر. **بدونه يستطيع أي شخص إنشاء حساب.** يحتاجه أيضًا من تدعوهم إن لم يكن لهم حساب، فأرسله إليهم مع رابط الدعوة.

العنوان `/api/health` يخبرك أن الـ API يعمل. لا يفحص قاعدة البيانات.

يمكن نشر الواجهة وحدها على Vercel، والملف `vercel.json` يحدد مكانها. التفاصيل في [README الواجهة](frontend/README.md).
