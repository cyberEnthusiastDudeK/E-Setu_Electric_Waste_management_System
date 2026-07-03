using System;
using Microsoft.EntityFrameworkCore;
using eSetu.BuildingBlocks.Domain;

namespace eSetu.Identity.API.Models
{
    public class UserEntity : AggregateRoot<Guid>
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty; // Consumer, Generator, Corporate, Collector, Recycler, Refurbisher, Admin
        public Guid? OrganizationId { get; set; }
        public bool IsEmailVerified { get; set; } = false;
        public bool IsPhoneVerified { get; set; } = false;
        public bool IsMfaEnabled { get; set; } = false;
        public string VerificationStatus { get; set; } = "Pending"; // Pending, Approved, Rejected
        public string? RefreshToken { get; set; }
        public DateTime? RefreshTokenExpiryTime { get; set; }
    }

    public class OrganizationEntity : AggregateRoot<Guid>
    {
        public string Name { get; set; } = string.Empty;
        public string RegistrationNumber { get; set; } = string.Empty;
        public string OrganizationType { get; set; } = string.Empty; // Corporate, Recycler, CollectorHub
        public string TaxId { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string KycDocumentUrl { get; set; } = string.Empty;
        public string VerificationStatus { get; set; } = "Pending"; // Pending, Verified, Rejected
        public string? RejectionReason { get; set; }
    }

    public class OtpVerificationEntity : Entity<Guid>
    {
        public string Target { get; set; } = string.Empty; // Phone or Email
        public string Code { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; }
        public bool IsUsed { get; set; } = false;

        public OtpVerificationEntity() : base(Guid.NewGuid()) { }
    }

    public class IdentityDbContext : DbContext
    {
        public IdentityDbContext(DbContextOptions<IdentityDbContext> options) : base(options) { }

        public DbSet<UserEntity> Users => Set<UserEntity>();
        public DbSet<OrganizationEntity> Organizations => Set<OrganizationEntity>();
        public DbSet<OtpVerificationEntity> OtpVerifications => Set<OtpVerificationEntity>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<UserEntity>().HasIndex(u => u.Email).IsUnique();
            modelBuilder.Entity<OrganizationEntity>().HasIndex(o => o.RegistrationNumber).IsUnique();
        }
    }
}
