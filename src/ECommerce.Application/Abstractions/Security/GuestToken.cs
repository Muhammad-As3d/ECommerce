using System.Security.Cryptography;
using System.Text;

namespace ECommerce.Application.Abstractions.Security;

public static class GuestToken
{
    public static string Generate() => Convert.ToHexString(RandomNumberGenerator.GetBytes(32));

    public static string Hash(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
}