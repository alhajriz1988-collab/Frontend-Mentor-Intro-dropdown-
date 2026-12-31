# المرحلة الأولى: بناء. فيها الـ SDK كاملًا، ولا تصل إلى الصورة النهائية.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# ملفات المشاريع أولًا: ما دامت لم تتغير، يستخدم Docker الحزم المحفوظة ولا ينزّلها من جديد
COPY Snap.Domain/Snap.Domain.csproj Snap.Domain/
COPY Snap.Data/Snap.Data.csproj Snap.Data/
COPY Snap.Api/Snap.Api.csproj Snap.Api/
RUN dotnet restore Snap.Api/Snap.Api.csproj

COPY . .
RUN dotnet publish Snap.Api/Snap.Api.csproj --no-restore -c Release -o /app

# المرحلة الثانية: التشغيل فقط
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .

# هنا مفاتيح تشفير الـ cookie. يحفظها compose.yaml في volume، وإلا خرج الجميع مع كل تحديث.
RUN install -d -o $APP_UID /home/app/.aspnet/DataProtection-Keys

USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Snap.Api.dll"]
