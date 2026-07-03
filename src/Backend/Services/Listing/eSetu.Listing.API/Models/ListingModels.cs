using System;
using Microsoft.EntityFrameworkCore;
using eSetu.BuildingBlocks.Domain;

namespace eSetu.Listing.API.Models
{
    public class EWasteItemEntity : AggregateRoot<Guid>
    {
        public Guid GeneratorId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty; // E-Waste Category (IT Hardware, Consumer Electronics, Batteries, Solar Panels, Cable/Wire)
        public string Description { get; set; } = string.Empty;
        public double WeightKg { get; set; }
        public int Quantity { get; set; }
        public string Condition { get; set; } = "Working"; // Working, Refurbishable, Scrap
        public bool IsHazardous { get; set; } = false;
        public string HazardousNotes { get; set; } = string.Empty;
        public string PhotoUrl { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string Address { get; set; } = string.Empty;
        public string Status { get; set; } = "Available"; // Available, Scheduled, Collected, Recycled
    }

    public class ListingDbContext : DbContext
    {
        public ListingDbContext(DbContextOptions<ListingDbContext> options) : base(options) { }

        public DbSet<EWasteItemEntity> Items => Set<EWasteItemEntity>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<EWasteItemEntity>().HasIndex(i => i.Category);
            modelBuilder.Entity<EWasteItemEntity>().HasIndex(i => i.Status);
        }
    }
}
