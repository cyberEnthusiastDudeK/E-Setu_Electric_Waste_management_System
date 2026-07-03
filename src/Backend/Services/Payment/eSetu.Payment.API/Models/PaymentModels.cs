using System;
using Microsoft.EntityFrameworkCore;
using eSetu.BuildingBlocks.Domain;

namespace eSetu.Payment.API.Models
{
    public class InvoiceEntity : AggregateRoot<Guid>
    {
        public string InvoiceNumber { get; set; } = string.Empty;
        public Guid PickupId { get; set; }
        public Guid PayerId { get; set; }
        public Guid PayeeId { get; set; }
        public decimal SubTotal { get; set; }
        public decimal TaxGst { get; set; }
        public decimal TotalAmount { get; set; }
        public string Currency { get; set; } = "INR";
        public string PaymentStatus { get; set; } = "Pending"; // Pending, Paid, Refunded
        public string PaymentMethod { get; set; } = "UPI / Escrow Gateway";
        public DateTime DueDate { get; set; }
        public DateTime? PaidAt { get; set; }
    }

    public class PaymentDbContext : DbContext
    {
        public PaymentDbContext(DbContextOptions<PaymentDbContext> options) : base(options) { }

        public DbSet<InvoiceEntity> Invoices => Set<InvoiceEntity>();
    }
}
