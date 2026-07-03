using System;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using eSetu.BuildingBlocks.Results;
using eSetu.Compliance.API.Models;

namespace eSetu.Compliance.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ComplianceController : ControllerBase
    {
        private readonly ComplianceDbContext _db;

        public ComplianceController(ComplianceDbContext db)
        {
            _db = db;
        }

        public record GenerateCertificateRequest(
            Guid PickupId,
            Guid GeneratorId,
            Guid RecyclerId,
            double TonnageKg,
            string Category
        );

        [HttpPost("issue-certificate")]
        public async Task<IActionResult> IssueCertificate([FromBody] GenerateCertificateRequest request)
        {
            var existing = await _db.Certificates.FirstOrDefaultAsync(c => c.PickupId == request.PickupId);
            if (existing != null) return Ok(Result.Success(existing));

            var certNum = $"ESETU-EPR-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpper()}";
            var co2Saved = request.TonnageKg * 2.5; // Estimated 2.5kg CO2 offset per 1kg e-waste recycled

            // Generate SHA256 Digital Signature
            var payload = $"{certNum}|{request.PickupId}|{request.GeneratorId}|{request.RecyclerId}|{request.TonnageKg:F2}|{co2Saved:F2}|{DateTime.UtcNow:O}";
            using var sha = SHA256.Create();
            var signatureBytes = sha.ComputeHash(Encoding.UTF8.GetBytes(payload));
            var digitalSignature = Convert.ToBase64String(signatureBytes);

            var cert = new GreenCertificateEntity
            {
                Id = Guid.NewGuid(),
                PickupId = request.PickupId,
                GeneratorId = request.GeneratorId,
                RecyclerId = request.RecyclerId,
                CertificateNumber = certNum,
                TonnageKg = request.TonnageKg,
                Category = request.Category,
                Co2SavedKg = co2Saved,
                DigitalSignature = digitalSignature,
                IssuedAt = DateTime.UtcNow
            };

            _db.Certificates.Add(cert);

            // Update EPR Obligation
            var obligation = await _db.EprObligations.FirstOrDefaultAsync(e => e.OrganizationId == request.GeneratorId && e.FiscalYear == DateTime.UtcNow.Year);
            if (obligation != null)
            {
                obligation.AchievedTargetKg += request.TonnageKg;
                if (obligation.AchievedTargetKg >= obligation.RequiredTargetKg)
                {
                    obligation.Status = "Met";
                }
            }

            await _db.SaveChangesAsync();
            return Ok(Result.Success(cert));
        }

        [HttpGet("certificates/{generatorId}")]
        public async Task<IActionResult> GetCertificatesByGenerator(Guid generatorId)
        {
            var certs = await _db.Certificates.Where(c => c.GeneratorId == generatorId).ToListAsync();
            return Ok(Result.Success(certs));
        }

        [HttpGet("epr-report/{organizationId}")]
        public async Task<IActionResult> GetEprReport(Guid organizationId, [FromQuery] int year = 2026)
        {
            var certs = await _db.Certificates.Where(c => c.GeneratorId == organizationId).ToListAsync();
            var obligation = await _db.EprObligations.FirstOrDefaultAsync(e => e.OrganizationId == organizationId && e.FiscalYear == year);

            var categoryBreakdown = certs.GroupBy(c => c.Category)
                .Select(g => new { Category = g.Key, TotalTonnageKg = g.Sum(c => c.TonnageKg), CertificateCount = g.Count() })
                .ToList();

            var totalRecycledKg = certs.Sum(c => c.TonnageKg);
            var totalCo2OffsetKg = certs.Sum(c => c.Co2SavedKg);

            return Ok(Result.Success(new
            {
                OrganizationId = organizationId,
                FiscalYear = year,
                TotalRecycledKg = totalRecycledKg,
                TotalCo2OffsetKg = totalCo2OffsetKg,
                TargetRequiredKg = obligation?.RequiredTargetKg ?? 5000.0,
                TargetAchievedKg = totalRecycledKg,
                ComplianceStatus = (totalRecycledKg >= (obligation?.RequiredTargetKg ?? 5000.0)) ? "COMPLIANT" : "NON-COMPLIANT",
                CategoryBreakdown = categoryBreakdown,
                Certificates = certs
            }));
        }
    }
}
