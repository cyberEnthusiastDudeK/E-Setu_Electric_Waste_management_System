using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using eSetu.Identity.API.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<IdentityDbContext>(options =>
    options.UseInMemoryDatabase("eSetu_Identity_Db"));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("AllowAll");
app.UseAuthorization();

app.MapControllers();

// Seed Default Admin User
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<IdentityDbContext>();
    if (!db.Users.Any())
    {
        db.Users.Add(new UserEntity
        {
            Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
            FullName = "System Administrator",
            Email = "admin@esetu.gov.in",
            PasswordHash = eSetu.BuildingBlocks.Security.PasswordHasher.HashPassword("AdminPass123!"),
            PhoneNumber = "+919876543210",
            Role = "Admin",
            VerificationStatus = "Verified",
            IsEmailVerified = true
        });
        db.SaveChanges();
    }
}

app.Run();
