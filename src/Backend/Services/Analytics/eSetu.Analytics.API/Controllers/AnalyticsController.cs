using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using eSetu.BuildingBlocks.Results;

namespace eSetu.Analytics.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AnalyticsController : ControllerBase
    {
        [HttpGet("admin")]
        public IActionResult GetAdminDashboard()
        {
            return Ok(Result.Success(new
            {
                TotalEWasteCollectedTons = 1450.85,
                TotalActiveOrganizations = 412,
                TotalVerifiedRecyclers = 85,
                TotalCollectorsInField = 120,
                TotalEprCertificatesIssued = 1890,
                SystemHealth = "100% Operational",
                MonthlyCollectionTrend = new[]
                {
                    new { Month = "Jan", Tonnage = 95.2 },
                    new { Month = "Feb", Tonnage = 110.5 },
                    new { Month = "Mar", Tonnage = 142.0 },
                    new { Month = "Apr", Tonnage = 165.8 },
                    new { Month = "May", Tonnage = 210.3 },
                    new { Month = "Jun", Tonnage = 285.4 }
                },
                CategoryDistribution = new[]
                {
                    new { Category = "IT Assets", Percentage = 42.5 },
                    new { Category = "Consumer Electronics", Percentage = 28.0 },
                    new { Category = "Li-Ion Batteries", Percentage = 18.5 },
                    new { Category = "Solar Modules", Percentage = 7.0 },
                    new { Category = "Cables & Wiring", Percentage = 4.0 }
                }
            }));
        }

        [HttpGet("corporate/{organizationId}")]
        public IActionResult GetCorporateDashboard(Guid organizationId)
        {
            return Ok(Result.Success(new
            {
                OrganizationId = organizationId,
                EprFulfillmentPercentage = 84.5,
                TargetTonnageKg = 50000.0,
                RecycledTonnageKg = 42250.0,
                Co2OffsetTons = 105.6,
                GreenCertificatesCount = 48,
                PendingPickupsCount = 3,
                CompletedPickupsCount = 45
            }));
        }

        [HttpGet("recycler/{recyclerId}")]
        public IActionResult GetRecyclerDashboard(Guid recyclerId)
        {
            return Ok(Result.Success(new
            {
                RecyclerId = recyclerId,
                CurrentCapacityTonsPerDay = 50.0,
                UtlizedCapacityPercentage = 76.4,
                InventoryTonnageKg = 12400.0,
                ProcessedThisMonthKg = 38500.0,
                RefurbishedItemYield = 1420,
                MaterialRecoveryYieldKg = new
                {
                    Copper = 4200.0,
                    Aluminum = 3100.0,
                    GoldGrams = 185.5,
                    SilverGrams = 840.0,
                    Plastics = 5100.0
                }
            }));
        }

        [HttpGet("collector/{collectorId}")]
        public IActionResult GetCollectorDashboard(Guid collectorId)
        {
            return Ok(Result.Success(new
            {
                CollectorId = collectorId,
                TotalPickupsAssigned = 12,
                CompletedToday = 8,
                InTransitToday = 3,
                PendingSchedule = 1,
                TotalDistanceTraveledKm = 148.5,
                VehicleCapacityUtilization = 82.0,
                AverageTurnaroundMinutes = 38.5
            }));
        }

        [HttpGet("consumer/{userId}")]
        public IActionResult GetConsumerDashboard(Guid userId)
        {
            return Ok(Result.Success(new
            {
                UserId = userId,
                TotalItemsRecycled = 8,
                TotalGreenPointsEarned = 1250,
                Co2SavedKg = 48.2,
                TreeEquivalentPlanted = 2.4,
                CashbackRewardsEarnedInr = 3400.0
            }));
        }
    }
}
