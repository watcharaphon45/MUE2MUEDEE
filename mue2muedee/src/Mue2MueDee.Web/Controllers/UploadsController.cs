using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Mue2MueDee.Application.Common.Exceptions;
using Mue2MueDee.Application.Common.Interfaces;
using Mue2MueDee.Web.Controllers.Common;

namespace Mue2MueDee.Web.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UploadsController : ApiControllerBase
{
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<UploadsController> _logger;
    private readonly IImageStorage _imageStorage;

    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".webp", ".gif" };
    private const long MaxFileSize = 10 * 1024 * 1024; // 10MB

    public UploadsController(IWebHostEnvironment environment, ILogger<UploadsController> logger, IImageStorage imageStorage)
    {
        _environment = environment;
        _logger = logger;
        _imageStorage = imageStorage;
    }

    [HttpPost("image")]
    [Authorize]
    public async Task<IActionResult> UploadImage(IFormFile? file, CancellationToken ct)
    {
        if (file == null || file.Length == 0)
        {
            throw AppException.BadRequest("กรุณาเลือกไฟล์รูปภาพที่ต้องการอัปโหลด");
        }

        var result = await SaveAsync(file, ct);
        return Success(result, "อัปโหลดรูปภาพสำเร็จ");
    }

    [HttpPost("images")]
    [Authorize]
    [RequestSizeLimit(200 * 1024 * 1024)]
    public async Task<IActionResult> UploadImages(List<IFormFile>? files, CancellationToken ct)
    {
        if (files == null || files.Count == 0)
        {
            throw AppException.BadRequest("กรุณาเลือกไฟล์รูปภาพอย่างน้อย 1 ไฟล์");
        }

        var results = new List<object>();
        foreach (var file in files.Where(f => f.Length > 0))
        {
            results.Add(await SaveAsync(file, ct));
        }

        return Success(results, $"อัปโหลดรูปภาพสำเร็จ {results.Count} รูป");
    }

    private async Task<object> SaveAsync(IFormFile file, CancellationToken ct)
    {
        if (file.Length > MaxFileSize)
        {
            throw AppException.BadRequest($"ไฟล์ '{file.FileName}' มีขนาดเกิน 10MB");
        }

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
        {
            throw AppException.BadRequest($"ไฟล์ '{file.FileName}' ไม่รองรับ — รองรับเฉพาะ .jpg, .jpeg, .png, .webp, .gif");
        }

        await using (var checkStream = file.OpenReadStream())
        {
            var header = new byte[12];
            var bytesRead = await checkStream.ReadAsync(header.AsMemory(0, header.Length), ct);
            if (!IsValidImageSignature(ext, header, bytesRead))
            {
                throw AppException.BadRequest($"ไฟล์ '{file.FileName}' ไม่ใช่ไฟล์รูปภาพที่ถูกต้องตามรูปแบบที่รองรับ");
            }
        }

        await using var stream = file.OpenReadStream();
        var stored = await _imageStorage.UploadAsync(stream, file.FileName, "items", ct);

        _logger.LogInformation("Image uploaded: {Url} ({Size} bytes)", stored.Url, file.Length);

        return new { Url = stored.Url, FileName = file.FileName, Size = file.Length };
    }

    private static bool IsValidImageSignature(string ext, byte[] header, int bytesRead) => ext switch
    {
        ".jpg" or ".jpeg" => bytesRead >= 3 && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF,
        ".png" => bytesRead >= 8 &&
                  header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47 &&
                  header[4] == 0x0D && header[5] == 0x0A && header[6] == 0x1A && header[7] == 0x0A,
        ".gif" => bytesRead >= 6 &&
                  header[0] == 0x47 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x38 &&
                  (header[4] == 0x37 || header[4] == 0x39) && header[5] == 0x61,
        ".webp" => bytesRead >= 12 &&
                   header[0] == 0x52 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x46 &&
                   header[8] == 0x57 && header[9] == 0x45 && header[10] == 0x42 && header[11] == 0x50,
        _ => false
    };

    [HttpGet("{fileName}")]
    [AllowAnonymous]
    public IActionResult GetImage(string fileName)
    {
        var safeFileName = Path.GetFileName(fileName);
        var filePath = Path.Combine(_environment.ContentRootPath, "App_Data", "uploads", safeFileName);

        if (!System.IO.File.Exists(filePath))
        {
            return NotFound();
        }

        var ext = Path.GetExtension(safeFileName).ToLowerInvariant();
        var contentType = ext switch
        {
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            ".webp" => "image/webp",
            ".gif" => "image/gif",
            _ => "application/octet-stream"
        };

        Response.Headers["X-Content-Type-Options"] = "nosniff";
        Response.Headers["Cache-Control"] = "public, max-age=86400";

        return PhysicalFile(filePath, contentType);
    }
}
