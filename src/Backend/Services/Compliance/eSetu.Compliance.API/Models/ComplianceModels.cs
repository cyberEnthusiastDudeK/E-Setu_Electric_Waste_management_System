using System;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using eSetu.BuildingBlocks.Domain;

namespace eSetu.Compliance.API.Models
{
    public class GreenCertificateEntity : AggregateRoot<Guid>
    {
        public Guid PickupId { get; set; }
        public Guid GeneratorId { get; set; }
        public Guid RecyclerId { get; set; }
        public string CertificateNumber { get; set; } = string.Empty;
        public double TonnageKg { get; set; }
        public string Category { get; set; } = string.Empty;
        public string RecyclingMethod { get; set; } = "Zero Landfill Dismantling & Material Recovery";
        public double Co2SavedKg { get; set; }
        public string DigitalSignature { get; set; } = string.Empty;
        public DateTime IssuedAt { get; set; } = DateTime.UtcNow;
    }

    public class EprObligationEntity : AggregateRoot<Guid>
    {
        public Guid OrganizationId { get; set; }
        public int FiscalYear { get; set; }
        public double RequiredTargetKg { get; set; }
        public double AchievedTargetKg { get; set; }
        public string Status { get; set; } = "In Progress"; // Met, In Progress, Deficit
    }

    public class ComplianceDbContext : DbContext
    {
        public ComplianceDbContext(DbContextOptions<ComplianceDbContext> options) : base(options) { }

        public DbSet<GreenCertificateEntity> Certificates => Set<GreenCertificateEntity>();
        public DbSet<EprObligationEntity> EprObligations => Set<EprObligationEntity>();
    }
}
