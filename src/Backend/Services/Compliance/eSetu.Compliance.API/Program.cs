using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using eSetu.Compliance.API.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<ComplianceDbContext>(options =>
    options.UseInMemoryDatabase("eSetu_Compliance_Db"));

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

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ComplianceDbContext>();
    if (!db.EprObligations.Any())
    {
        db.EprObligations.Add(new EprObligationEntity
        {
            Id = Guid.NewGuid(),
            OrganizationId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
            FiscalYear = 2026,
            RequiredTargetKg = 5000.0,
            AchievedTargetKg = 1550.0,
            Status = "In Progress"
        });
        db.SaveChanges();
    }
}

app.Run();
