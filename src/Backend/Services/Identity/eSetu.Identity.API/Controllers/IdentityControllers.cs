using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using eSetu.BuildingBlocks.Results;
using eSetu.BuildingBlocks.Security;
using eSetu.Identity.API.Models;

namespace eSetu.Identity.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IdentityDbContext _db;
        private readonly IConfiguration _config;

        public AuthController(IdentityDbContext db, IConfiguration config)
        {
            _db = db;
            _config = config;
        }

        public record RegisterRequest(string FullName, string Email, string Password, string PhoneNumber, string Role, string? OrganizationName, string? RegNumber);
        public record LoginRequest(string Email, string Password);
        public record RefreshTokenRequest(string AccessToken, string RefreshToken);
        public record OtpRequest(string Target, string Code);

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (await _db.Users.AnyAsync(u => u.Email == request.Email))
            {
                return BadRequest(Result.Failure(new Error("Auth.EmailExists", "User with this email already exists.")));
            }

            Guid? orgId = null;
            if (!string.IsNullOrEmpty(request.OrganizationName))
            {
                var org = new OrganizationEntity
                {
                    Id = Guid.NewGuid(),
                    Name = request.OrganizationName,
                    RegistrationNumber = request.RegNumber ?? Guid.NewGuid().ToString("N")[..8],
                    OrganizationType = request.Role
                };
                _db.Organizations.Add(org);
                orgId = org.Id;
            }

            var user = new UserEntity
            {
                Id = Guid.NewGuid(),
                FullName = request.FullName,
                Email = request.Email,
                PasswordHash = PasswordHasher.HashPassword(request.Password),
                PhoneNumber = request.PhoneNumber,
                Role = request.Role,
                OrganizationId = orgId,
                VerificationStatus = "Pending"
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            return Ok(Result.Success(new { UserId = user.Id, Message = "Registration successful. Please verify OTP and submit KYC." }));
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user == null || !PasswordHasher.VerifyPassword(request.Password, user.PasswordHash))
            {
                return Unauthorized(Result.Failure(new Error("Auth.InvalidCredentials", "Invalid email or password.", ErrorType.Unauthorized)));
            }

            var secret = _config["JwtSettings:Secret"] ?? "eSetuEnterpriseSuperSecretKey2026SecureVaultToken!";
            var issuer = _config["JwtSettings:Issuer"] ?? "eSetuIdentityService";
            var audience = _config["JwtSettings:Audience"] ?? "eSetuClients";

            var (token, expires) = JwtTokenGenerator.GenerateJwtToken(
                user.Id.ToString(),
                user.Email,
                user.Role,
                user.OrganizationId?.ToString() ?? "",
                secret,
                issuer,
                audience
            );

            var refreshToken = JwtTokenGenerator.GenerateRefreshToken();
            user.RefreshToken = refreshToken;
            user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
            await _db.SaveChangesAsync();

            return Ok(Result.Success(new
            {
                Token = token,
                ExpiresAt = expires,
                RefreshToken = refreshToken,
                User = new { user.Id, user.FullName, user.Email, user.Role, user.OrganizationId, user.VerificationStatus }
            }));
        }

        [HttpPost("refresh-token")]
        public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenRequest request)
        {
            var user = await _db.Users.FirstOrDefaultAsync(u => u.RefreshToken == request.RefreshToken);
            if (user == null || user.RefreshTokenExpiryTime <= DateTime.UtcNow)
            {
                return BadRequest(Result.Failure(new Error("Auth.InvalidRefreshToken", "Expired or invalid refresh token.")));
            }

            var secret = _config["JwtSettings:Secret"] ?? "eSetuEnterpriseSuperSecretKey2026SecureVaultToken!";
            var issuer = _config["JwtSettings:Issuer"] ?? "eSetuIdentityService";
            var audience = _config["JwtSettings:Audience"] ?? "eSetuClients";

            var (newToken, expires) = JwtTokenGenerator.GenerateJwtToken(
                user.Id.ToString(),
                user.Email,
                user.Role,
                user.OrganizationId?.ToString() ?? "",
                secret,
                issuer,
                audience
            );

            user.RefreshToken = JwtTokenGenerator.GenerateRefreshToken();
            user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
            await _db.SaveChangesAsync();

            return Ok(Result.Success(new { Token = newToken, RefreshToken = user.RefreshToken, ExpiresAt = expires }));
        }

        [HttpPost("send-otp")]
        public async Task<IActionResult> SendOtp([FromBody] string target)
        {
            var otp = new OtpVerificationEntity
            {
                Target = target,
                Code = new Random().Next(100000, 999999).ToString(),
                ExpiresAt = DateTime.UtcNow.AddMinutes(10)
            };
            _db.OtpVerifications.Add(otp);
            await _db.SaveChangesAsync();

            return Ok(Result.Success(new { Message = $"OTP sent successfully to {target}", CodeDemo = otp.Code }));
        }

        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp([FromBody] OtpRequest request)
        {
            var record = await _db.OtpVerifications.FirstOrDefaultAsync(o =>
                o.Target == request.Target &&
                o.Code == request.Code &&
                !o.IsUsed &&
                o.ExpiresAt > DateTime.UtcNow);

            if (record == null)
            {
                return BadRequest(Result.Failure(new Error("Otp.Invalid", "Invalid or expired OTP code.")));
            }

            record.IsUsed = true;
            await _db.SaveChangesAsync();

            return Ok(Result.Success(new { Message = "OTP verified successfully." }));
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class KycController : ControllerBase
    {
        private readonly IdentityDbContext _db;

        public KycController(IdentityDbContext db)
        {
            _db = db;
        }

        public record KycSubmitRequest(Guid OrganizationId, string TaxId, string Address, string KycDocumentUrl);
        public record KycReviewRequest(Guid OrganizationId, bool Approved, string? RejectionReason);

        [HttpPost("submit")]
        public async Task<IActionResult> SubmitKyc([FromBody] KycSubmitRequest request)
        {
            var org = await _db.Organizations.FindAsync(request.OrganizationId);
            if (org == null) return NotFound(Result.Failure(new Error("Org.NotFound", "Organization not found.")));

            org.TaxId = request.TaxId;
            org.Address = request.Address;
            org.KycDocumentUrl = request.KycDocumentUrl;
            org.VerificationStatus = "Pending";

            await _db.SaveChangesAsync();
            return Ok(Result.Success(new { Message = "KYC documents submitted for verification." }));
        }

        [HttpGet("pending")]
        public async Task<IActionResult> GetPendingKycs()
        {
            var pending = await _db.Organizations.Where(o => o.VerificationStatus == "Pending").ToListAsync();
            return Ok(Result.Success(pending));
        }

        [HttpPost("review")]
        public async Task<IActionResult> ReviewKyc([FromBody] KycReviewRequest request)
        {
            var org = await _db.Organizations.FindAsync(request.OrganizationId);
            if (org == null) return NotFound(Result.Failure(new Error("Org.NotFound", "Organization not found.")));

            org.VerificationStatus = request.Approved ? "Verified" : "Rejected";
            org.RejectionReason = request.RejectionReason;

            var users = await _db.Users.Where(u => u.OrganizationId == org.Id).ToListAsync();
            foreach (var u in users)
            {
                u.VerificationStatus = org.VerificationStatus;
            }

            await _db.SaveChangesAsync();
            return Ok(Result.Success(new { Message = $"KYC status updated to {org.VerificationStatus}" }));
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly IdentityDbContext _db;

        public UserController(IdentityDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _db.Users.Select(u => new
            {
                u.Id,
                u.FullName,
                u.Email,
                u.PhoneNumber,
                u.Role,
                u.OrganizationId,
                u.VerificationStatus,
                u.CreatedAt
            }).ToListAsync();

            return Ok(Result.Success(users));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserById(Guid id)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null) return NotFound(Result.Failure(new Error("User.NotFound", "User not found.")));
            return Ok(Result.Success(user));
        }
    }
}
