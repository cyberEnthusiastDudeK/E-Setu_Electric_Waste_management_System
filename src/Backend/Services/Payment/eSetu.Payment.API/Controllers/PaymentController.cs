using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using eSetu.BuildingBlocks.Results;
using eSetu.Payment.API.Models;

namespace eSetu.Payment.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentController : ControllerBase
    {
        private readonly PaymentDbContext _db;

        public PaymentController(PaymentDbContext db)
        {
            _db = db;
        }

        public record CreateInvoiceRequest(
            Guid PickupId,
            Guid PayerId,
            Guid PayeeId,
            decimal SubTotal
        );

        [HttpPost("invoices")]
        public async Task<IActionResult> CreateInvoice([FromBody] CreateInvoiceRequest request)
        {
            var invoiceNum = $"INV-ESETU-{DateTime.UtcNow:yyyyMM}-{Guid.NewGuid().ToString("N")[..5].ToUpper()}";
            var gst = request.SubTotal * 0.18m; // 18% GST standard rate
            var total = request.SubTotal + gst;

            var invoice = new InvoiceEntity
            {
                Id = Guid.NewGuid(),
                InvoiceNumber = invoiceNum,
                PickupId = request.PickupId,
                PayerId = request.PayerId,
                PayeeId = request.PayeeId,
                SubTotal = request.SubTotal,
                TaxGst = gst,
                TotalAmount = total,
                PaymentStatus = "Pending",
                DueDate = DateTime.UtcNow.AddDays(15),
                CreatedAt = DateTime.UtcNow
            };

            _db.Invoices.Add(invoice);
            await _db.SaveChangesAsync();

            return Ok(Result.Success(invoice));
        }

        [HttpPost("invoices/{id}/pay")]
        public async Task<IActionResult> ProcessPayment(Guid id)
        {
            var invoice = await _db.Invoices.FindAsync(id);
            if (invoice == null) return NotFound(Result.Failure(new Error("Invoice.NotFound", "Invoice not found.")));

            invoice.PaymentStatus = "Paid";
            invoice.PaidAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return Ok(Result.Success(new { Message = "Payment processed successfully.", InvoiceNumber = invoice.InvoiceNumber, PaidAt = invoice.PaidAt }));
        }

        [HttpGet("invoices/user/{userId}")]
        public async Task<IActionResult> GetUserInvoices(Guid userId)
        {
            var invoices = await _db.Invoices
                .Where(i => i.PayerId == userId || i.PayeeId == userId)
                .OrderByDescending(i => i.CreatedAt)
                .ToListAsync();

            return Ok(Result.Success(invoices));
        }
    }
}
