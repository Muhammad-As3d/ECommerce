using System.Globalization;

namespace ECommerce.Application.Abstractions.Localization;

public static class CurrentLanguage 
{
    public static bool IsArabic =>
        CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "ar";

    public static string Code => IsArabic ? "ar" : "en";
}