using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using eSetu.BuildingBlocks.Results;
using eSetu.Listing.API.Models;

namespace eSetu.Listing.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ListingController : ControllerBase
    {
        private readonly ListingDbContext _db;

        public ListingController(ListingDbContext db)
        {
            _db = db;
        }

        public record CreateListingRequest(
            Guid GeneratorId,
            string Title,
            string Category,
            string Description,
            double WeightKg,
            int Quantity,
            string Condition,
            bool IsHazardous,
            string HazardousNotes,
            string PhotoUrl,
            double Latitude,
            double Longitude,
            string Address
        );

        [HttpPost]
        public async Task<IActionResult> CreateListing([FromBody] CreateListingRequest request)
        {
            var item = new EWasteItemEntity
            {
                Id = Guid.NewGuid(),
                GeneratorId = request.GeneratorId,
                Title = request.Title,
                Category = request.Category,
                Description = request.Description,
                WeightKg = request.WeightKg,
                Quantity = request.Quantity,
                Condition = request.Condition,
                IsHazardous = request.IsHazardous,
                HazardousNotes = request.HazardousNotes,
                PhotoUrl = request.PhotoUrl,
                Latitude = request.Latitude,
                Longitude = request.Longitude,
                Address = request.Address,
                Status = "Available",
                CreatedAt = DateTime.UtcNow
            };

            _db.Items.Add(item);
            await _db.SaveChangesAsync();

            return Ok(Result.Success(item));
        }

        [HttpGet]
        public async Task<IActionResult> GetListings(
            [FromQuery] string? category,
            [FromQuery] string? status,
            [FromQuery] string? search,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            var query = _db.Items.AsQueryable();

            if (!string.IsNullOrWhiteSpace(category))
                query = query.Where(i => i.Category == category);

            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(i => i.Status == status);

            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(i => i.Title.Contains(search) || i.Description.Contains(search));

            var totalCount = await query.CountAsync();
            var items = await query.OrderByDescending(i => i.CreatedAt)
                                   .Skip((page - 1) * pageSize)
                                   .Take(pageSize)
                                   .ToListAsync();

            return Ok(Result.Success(new
            {
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize,
                Items = items
            }));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetListingById(Guid id)
        {
            var item = await _db.Items.FindAsync(id);
            if (item == null) return NotFound(Result.Failure(new Error("Listing.NotFound", "Listing not found.")));
            return Ok(Result.Success(item));
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteListing(Guid id)
        {
            var item = await _db.Items.FindAsync(id);
            if (item == null) return NotFound(Result.Failure(new Error("Listing.NotFound", "Listing not found.")));

            item.IsDeleted = true;
            item.DeletedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return Ok(Result.Success(new { Message = "Listing soft-deleted successfully." }));
        }
    }
}
