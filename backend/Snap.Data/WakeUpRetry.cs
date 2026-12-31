using System.Data.Common;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Snap.Data;

// القاعدة المجانية في Azure تنام عند الخمول، وأول اتصال بها يفشل حتى تستيقظ.
// هنا نعيد محاولة فتح الاتصال لمدة دقيقة ونصف تقريبًا.
// نكرر الاتصال فقط، لا الأوامر، فلا يمكن أن تُحفظ مهمة مرتين.
public class WakeUpRetry : DbConnectionInterceptor
{
    private static readonly SqlRetryLogicBaseProvider Retry =
        SqlConfigurableRetryFactory.CreateFixedRetryProvider(new SqlRetryLogicOption
        {
            // كل محاولة تأخذ نحو 10 ثوانٍ، ثم ننتظر 5 قبل التالية
            NumberOfTries = 6,
            DeltaTime = TimeSpan.FromSeconds(5),
            MaxTimeInterval = TimeSpan.FromSeconds(5), // بدونه لا ينتظر بين المحاولات
            // أخطاء مؤقتة في Azure فقط. كلمة مرور خاطئة مثلًا تفشل فورًا.
            // 40613: القاعدة غير متاحة الآن (نائمة). البقية: الخدمة مشغولة.
            TransientErrors = [40613, 40197, 40501, 49918, 49919, 49920],
        });

    public override DbConnection ConnectionCreated(
        ConnectionCreatedEventData eventData,
        DbConnection result)
    {
        if (result is SqlConnection connection)
        {
            connection.RetryLogicProvider = Retry;
        }

        return result;
    }
}
