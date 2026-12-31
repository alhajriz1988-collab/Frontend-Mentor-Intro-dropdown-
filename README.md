# Snap

تطبيق إدارة مشاريع للفرق، قيد البناء خطوة بخطوة. الخطوات في [docs/ROADMAP.md](docs/ROADMAP.md).

- `frontend`: واجهة Next.js
- `backend/Snap.Api`: واجهة برمجية بـ ASP.NET Core (‏.NET 10)

## التشغيل

شغّل كل جزء في نافذة منفصلة، من جذر المستودع.

الخلفية، على `http://localhost:5080/api/tasks`:

```powershell
dotnet run --project backend/Snap.Api
```

الواجهة، على `http://localhost:3000`:

```powershell
cd frontend
npm install
npm run dev
```

الواجهة لا تتصل بالخلفية بعد. الربط في الخطوة 4.
