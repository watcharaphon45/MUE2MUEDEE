using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Mue2MueDee.Application.Common.Interfaces;
using Mue2MueDee.Domain.Entities;
using Mue2MueDee.Domain.Enums;

namespace Mue2MueDee.Infrastructure.Security;

public static class JwtSecretValidator
{
    private static readonly HashSet<string> KnownDevSecrets = new(StringComparer.Ordinal)
    {
        "Mue2MueDeeSuperSecretSecurityKey2026!@#$%^&*()_+DefaultKeyForDevOnly",
        "LocalDevelopmentOnlyJwtSigningKey_DoNotUseInProduction_2026!"
    };

    public static string Validate(string? secretKey, bool isProduction)
    {
        if (string.IsNullOrWhiteSpace(secretKey) || Encoding.UTF8.GetByteCount(secretKey) < 32)
        {
            throw new InvalidOperationException(
                "ไม่ได้ตั้งค่า Jwt:SecretKey หรือคีย์สั้นเกินไป (ต้องยาวอย่างน้อย 32 ตัวอักษร) กรุณาตั้งค่าผ่าน Environment Variable 'Jwt__SecretKey'");
        }

        if (isProduction && KnownDevSecrets.Contains(secretKey.Trim()))
        {
            throw new InvalidOperationException(
                "ห้ามใช้ค่า Jwt:SecretKey สำหรับ Development ในโหมด Production กรุณาตั้งค่าคีย์ลับใหม่ผ่าน Environment Variable 'Jwt__SecretKey'");
        }

        return secretKey;
    }
}

public class JwtTokenService : IJwtTokenService
{
    private readonly IConfiguration _configuration;

    public JwtTokenService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public TimeSpan AccessTokenLifetime => TimeSpan.FromMinutes(
        int.TryParse(_configuration["Jwt:ExpiryMinutes"], out var minutes) && minutes > 0 ? minutes : 60);

    public TimeSpan RefreshTokenLifetime => TimeSpan.FromHours(
        int.TryParse(_configuration["Jwt:RefreshTokenExpiryHours"], out var hours) && hours > 0 ? hours : 12);

    public string GenerateAccessToken(User user, Guid? storeId, StoreRole? role)
    {
        var secretKey = JwtSecretValidator.Validate(_configuration["Jwt:SecretKey"], isProduction: false);
        var issuer = _configuration["Jwt:Issuer"] ?? "Mue2MueDee";
        var audience = _configuration["Jwt:Audience"] ?? "Mue2MueDeeApp";

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.UniqueName, user.Username),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.Name, user.FullName),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        if (user.IsSuperAdmin)
        {
            claims.Add(new Claim("is_super_admin", "true"));
            claims.Add(new Claim(ClaimTypes.Role, "SUPERADMIN"));
            claims.Add(new Claim("role", "SUPERADMIN"));
        }

        if (storeId.HasValue)
        {
            claims.Add(new Claim("store_id", storeId.Value.ToString()));
        }

        if (role.HasValue)
        {
            claims.Add(new Claim(ClaimTypes.Role, role.Value.ToString().ToUpperInvariant()));
            claims.Add(new Claim("role", role.Value.ToString().ToUpperInvariant()));
        }

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.Add(AccessTokenLifetime),
            Issuer = issuer,
            Audience = audience,
            SigningCredentials = credentials
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }

    public string GenerateRefreshToken()
    {
        var randomNumber = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomNumber);
        return Convert.ToBase64String(randomNumber);
    }

    public ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
    {
        var secretKey = JwtSecretValidator.Validate(_configuration["Jwt:SecretKey"], isProduction: false);
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));

        var tokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false,
            ValidateIssuer = false,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = key,
            ValidateLifetime = false // want principal even if expired
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var principal = tokenHandler.ValidateToken(token, tokenValidationParameters, out var securityToken);

        if (securityToken is not JwtSecurityToken jwtSecurityToken ||
            !jwtSecurityToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
        {
            throw new SecurityTokenException("Invalid token format");
        }

        return principal;
    }
}
