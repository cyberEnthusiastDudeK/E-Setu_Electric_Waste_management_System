using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using eSetu.BuildingBlocks.ChainOfCustody;
using eSetu.BuildingBlocks.Domain;
using eSetu.BuildingBlocks.StateMachine;

namespace eSetu.Tracking.API.Models
{
    public class PickupRequestEntity : AggregateRoot<Guid>
    {
        public Guid ListingId { get; set; }
        public Guid GeneratorId { get; set; }
        public Guid? CollectorId { get; set; }
        public Guid? RecyclerId { get; set; }
        public PickupState CurrentState { get; set; } = PickupState.Requested;
        public DateTime ScheduledTime { get; set; }
        public string PickupAddress { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string QrCodeContent { get; set; } = string.Empty;
        public string GenesisHash { get; set; } = string.Empty;
        public string LatestHash { get; set; } = string.Empty;
        public bool IsDisputed { get; set; } = false;
        public string? DisputeReason { get; set; }
    }

    public class PickupStateLogEntity : Entity<Guid>
    {
        public Guid PickupId { get; set; }
        public PickupState FromState { get; set; }
        public PickupState ToState { get; set; }
        public string ActorId { get; set; } = string.Empty;
        public string ActorRole { get; set; } = string.Empty;
        public DateTime TransitionTime { get; set; } = DateTime.UtcNow;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string Notes { get; set; } = string.Empty;

        public PickupStateLogEntity() : base(Guid.NewGuid()) { }
    }

    public class ChainOfCustodyEventEntity : Entity<Guid>
    {
        public Guid PickupId { get; set; }
        public int SequenceNumber { get; set; }
        public string State { get; set; } = string.Empty;
        public DateTime EventTimestamp { get; set; } = DateTime.UtcNow;
        public string ActorId { get; set; } = string.Empty;
        public string OrganizationId { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string PhotoHash { get; set; } = string.Empty;
        public string PreviousHash { get; set; } = string.Empty;
        public string CurrentHash { get; set; } = string.Empty;

        public ChainOfCustodyEventEntity() : base(Guid.NewGuid()) { }

        public ChainCustodyEvent ToRecord() => new(
            Id,
            PickupId,
            SequenceNumber,
            State,
            EventTimestamp,
            ActorId,
            OrganizationId,
            Latitude,
            Longitude,
            PhotoHash,
            PreviousHash,
            CurrentHash
        );
    }

    public class LiveGpsPingEntity : Entity<Guid>
    {
        public Guid PickupId { get; set; }
        public Guid CollectorId { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public double SpeedKmh { get; set; }
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;

        public LiveGpsPingEntity() : base(Guid.NewGuid()) { }
    }

    public class TrackingDbContext : DbContext
    {
        public TrackingDbContext(DbContextOptions<TrackingDbContext> options) : base(options) { }

        public DbSet<PickupRequestEntity> Pickups => Set<PickupRequestEntity>();
        public DbSet<PickupStateLogEntity> StateLogs => Set<PickupStateLogEntity>();
        public DbSet<ChainOfCustodyEventEntity> ChainEvents => Set<ChainOfCustodyEventEntity>();
        public DbSet<LiveGpsPingEntity> GpsPings => Set<LiveGpsPingEntity>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<PickupRequestEntity>().HasIndex(p => p.CurrentState);
            modelBuilder.Entity<ChainOfCustodyEventEntity>().HasIndex(c => c.PickupId);
            modelBuilder.Entity<ChainOfCustodyEventEntity>().HasIndex(c => c.CurrentHash).IsUnique();
        }
    }
}
