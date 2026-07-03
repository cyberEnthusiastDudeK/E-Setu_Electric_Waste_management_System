using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using eSetu.Listing.API.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<ListingDbContext>(options =>
    options.UseInMemoryDatabase("eSetu_Listing_Db"));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy => policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();

// Seed Sample Listing Data
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ListingDbContext>();
    if (!db.Items.Any())
    {
        db.Items.AddRange(
            new EWasteItemEntity
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                GeneratorId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                Title = "Enterprise Servers & Switches Lot",
                Category = "IT Hardware",
                Description = "20x Dell PowerEdge R740 Rack Servers, fully decommissioned.",
                WeightKg = 350.0,
                Quantity = 20,
                Condition = "Refurbishable",
                IsHazardous = false,
                Latitude = 19.0760,
                Longitude = 72.8777,
                Address = "Bandra Kurla Complex, Mumbai",
                Status = "Available",
                CreatedAt = DateTime.UtcNow
            },
            new EWasteItemEntity
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
                GeneratorId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                Title = "Used Li-Ion EV Battery Modules",
                Category = "Batteries",
                Description = "High capacity lithium-ion battery cells, requiring specialized recycling.",
                WeightKg = 1200.0,
                Quantity = 15,
                Condition = "Scrap",
                IsHazardous = true,
                HazardousNotes = "Contains Lithium Cobalt Oxide; handle with Class 9 HazMat procedures.",
                Latitude = 28.6139,
                Longitude = 77.2090,
                Address = "Okhla Industrial Area, New Delhi",
                Status = "Available",
                CreatedAt = DateTime.UtcNow
            }
        );
        db.SaveChanges();
    }
}

app.Run();
