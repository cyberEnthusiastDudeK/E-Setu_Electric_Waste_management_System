using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using eSetu.BuildingBlocks.ChainOfCustody;
using eSetu.Tracking.API.Models;

namespace eSetu.Tracking.API.Services
{
    public class NightlyIntegrityValidationWorker : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<NightlyIntegrityValidationWorker> _logger;

        public NightlyIntegrityValidationWorker(IServiceProvider serviceProvider, ILogger<NightlyIntegrityValidationWorker> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Nightly Chain of Custody Integrity Validation Service Started.");

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    using var scope = _serviceProvider.CreateScope();
                    var db = scope.ServiceProvider.GetRequiredService<TrackingDbContext>();

                    var pickupIds = await db.Pickups.Select(p => p.Id).ToListAsync(stoppingToken);

                    foreach (var id in pickupIds)
                    {
                        var chainEvents = await db.ChainEvents
                            .Where(c => c.PickupId == id)
                            .OrderBy(c => c.SequenceNumber)
                            .Select(c => c.ToRecord())
                            .ToListAsync(stoppingToken);

                        bool isValid = ChainOfCustodyHashEngine.VerifyIntegrity(chainEvents);
                        if (!isValid)
                        {
                            _logger.LogCritical("CHAIN TAMPERING DETECTED! PickupId: {PickupId} failed cryptographic verification!", id);
                        }
                    }

                    _logger.LogInformation("Completed integrity check for {Count} active pickup chains.", pickupIds.Count);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error executing nightly chain integrity check.");
                }

                // Run every 24 hours
                await Task.Delay(TimeSpan.FromHours(24), stoppingToken);
            }
        }
    }
}
