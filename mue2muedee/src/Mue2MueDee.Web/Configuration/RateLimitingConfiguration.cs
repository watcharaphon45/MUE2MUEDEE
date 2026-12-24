using System.Globalization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using Mue2MueDee.Application.Common.Models;

namespace Mue2MueDee.Web.Configuration;

public static class RateLimitingConfiguration
{
    public const string AuthLoginPolicy = "auth-login";
    public const string AuthSensitivePolicy = "auth-sensitive";

    public static void AddAppRateLimiting(this IServiceCollection services, IConfiguration configuration)
    {
        var loginPermitLimit = GetPositiveInt(configuration, "RateLimiting:AuthLoginPermitLimit", 10);
        var loginWindowSeconds = GetPositiveInt(configuration, "RateLimiting:AuthLoginWindowSeconds", 60);

        var sensitivePermitLimit = GetPositiveInt(configuration, "RateLimiting:AuthSensitivePermitLimit", 15);
        var sensitiveWindowSeconds = GetPositiveInt(configuration, "RateLimiting:AuthSensitiveWindowSeconds", 60);

        var globalPermitLimit = GetPositiveInt(configuration, "RateLimiting:GlobalPermitLimit", 120);
        var globalWindowSeconds = GetPositiveInt(configuration, "RateLimiting:GlobalWindowSeconds", 60);

        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

            options.OnRejected = async (context, cancellationToken) =>
            {
                var retrySeconds = context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter)
                    ? Math.Max(1, (int)Math.Ceiling(retryAfter.TotalSeconds))
                    : 60;
                context.HttpContext.Response.Headers.RetryAfter = retrySeconds.ToString(CultureInfo.InvariantCulture);

                context.HttpContext.Response.ContentType = "application/json";
                await context.HttpContext.Response.WriteAsJsonAsync(
                    ApiResponse.Fail("คุณทำรายการถี่เกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง", StatusCodes.Status429TooManyRequests),
                    cancellationToken);
            };

            options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
            {
                var path = httpContext.Request.Path;
                if (path.Equals("/health", StringComparison.OrdinalIgnoreCase) ||
                    path.Equals("/api/health", StringComparison.OrdinalIgnoreCase))
                {
                    return RateLimitPartition.GetNoLimiter("health");
                }

                var clientIp = GetClientIp(httpContext);
                return RateLimitPartition.GetFixedWindowLimiter(clientIp, _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = globalPermitLimit,
                    Window = TimeSpan.FromSeconds(globalWindowSeconds),
                    QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                    QueueLimit = 0
                });
            });

            options.AddPolicy(AuthLoginPolicy, httpContext =>
            {
                var clientIp = GetClientIp(httpContext);
                return RateLimitPartition.GetSlidingWindowLimiter(clientIp, _ => new SlidingWindowRateLimiterOptions
                {
                    PermitLimit = loginPermitLimit,
                    Window = TimeSpan.FromSeconds(loginWindowSeconds),
                    SegmentsPerWindow = 4,
                    QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                    QueueLimit = 0
                });
            });

            options.AddPolicy(AuthSensitivePolicy, httpContext =>
            {
                var clientIp = GetClientIp(httpContext);
                return RateLimitPartition.GetFixedWindowLimiter(clientIp, _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = sensitivePermitLimit,
                    Window = TimeSpan.FromSeconds(sensitiveWindowSeconds),
                    QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                    QueueLimit = 0
                });
            });
        });
    }

    private static string GetClientIp(HttpContext context)
        => context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

    private static int GetPositiveInt(IConfiguration configuration, string key, int defaultValue)
        => int.TryParse(configuration[key], out var parsed) && parsed > 0 ? parsed : defaultValue;
}
