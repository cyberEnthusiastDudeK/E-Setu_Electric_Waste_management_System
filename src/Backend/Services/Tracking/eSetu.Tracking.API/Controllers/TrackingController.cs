using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using eSetu.BuildingBlocks.ChainOfCustody;
using eSetu.BuildingBlocks.Results;
using eSetu.BuildingBlocks.StateMachine;
using eSetu.Tracking.API.Hubs;
using eSetu.Tracking.API.Models;

namespace eSetu.Tracking.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TrackingController : ControllerBase
    {
        private readonly TrackingDbContext _db;
        private readonly IHubContext<TrackingHub> _hubContext;

        public TrackingController(TrackingDbContext db, IHubContext<TrackingHub> hubContext)
        {
            _db = db;
            _hubContext = hubContext;
        }

        public record CreatePickupRequest(
            Guid ListingId,
            Guid GeneratorId,
            DateTime ScheduledTime,
            string PickupAddress,
            double Latitude,
            double Longitude
        );

        public record TransitionStateRequest(
            Guid PickupId,
            PickupState TargetState,
            string ActorId,
            string ActorRole,
            string OrganizationId,
            double Latitude,
            double Longitude,
            string PhotoHash,
            string Notes
        );

        public record QrScanRequest(
            string QrCodeContent,
            string CollectorId,
            string OrganizationId,
            double Latitude,
            double Longitude,
            string PhotoHash
        );

        public record GpsPingRequest(
            Guid PickupId,
            Guid CollectorId,
            double Latitude,
            double Longitude,
            double SpeedKmh
        );

        [HttpPost("request-pickup")]
        public async Task<IActionResult> RequestPickup([FromBody] CreatePickupRequest request)
        {
            var pickupId = Guid.NewGuid();
            var qrContent = $"ESETU-QR|{pickupId}|{request.ListingId}|{DateTime.UtcNow:yyyyMMddHHmmss}";

            var genesisHash = ChainOfCustodyHashEngine.ComputeInitialGenesisHash(
                pickupId,
                request.GeneratorId.ToString(),
                DateTime.UtcNow,
                qrContent
            );

            var pickup = new PickupRequestEntity
            {
                Id = pickupId,
                ListingId = request.ListingId,
                GeneratorId = request.GeneratorId,
                CurrentState = PickupState.Requested,
                ScheduledTime = request.ScheduledTime,
                PickupAddress = request.PickupAddress,
                Latitude = request.Latitude,
                Longitude = request.Longitude,
                QrCodeContent = qrContent,
                GenesisHash = genesisHash,
                LatestHash = genesisHash,
                CreatedAt = DateTime.UtcNow
            };

            _db.Pickups.Add(pickup);

            // Initial Genesis Event
            var genesisEvent = new ChainOfCustodyEventEntity
            {
                PickupId = pickupId,
                SequenceNumber = 1,
                State = PickupState.Requested.ToString(),
                EventTimestamp = DateTime.UtcNow,
                ActorId = request.GeneratorId.ToString(),
                OrganizationId = "GENERATOR-ORIGIN",
                Latitude = request.Latitude,
                Longitude = request.Longitude,
                PhotoHash = qrContent,
                PreviousHash = string.Empty,
                CurrentHash = genesisHash
            };
            _db.ChainEvents.Add(genesisEvent);

            await _db.SaveChangesAsync();

            return Ok(Result.Success(new
            {
                PickupId = pickupId,
                QrCodeContent = qrContent,
                GenesisHash = genesisHash,
                State = PickupState.Requested.ToString()
            }));
        }

        [HttpPost("transition")]
        public async Task<IActionResult> TransitionState([FromBody] TransitionStateRequest request)
        {
            var pickup = await _db.Pickups.FindAsync(request.PickupId);
            if (pickup == null)
                return NotFound(Result.Failure(new Error("Pickup.NotFound", "Pickup request not found.")));

            // 1. Validate State Transition
            var validationResult = PickupStateMachineEngine.ValidateTransition(pickup.CurrentState, request.TargetState);
            if (validationResult.IsFailure)
                return BadRequest(validationResult);

            var oldState = pickup.CurrentState;
            pickup.CurrentState = request.TargetState;

            if (request.TargetState == PickupState.Disputed)
            {
                pickup.IsDisputed = true;
                pickup.DisputeReason = request.Notes;
            }

            // 2. Log Transition
            var log = new PickupStateLogEntity
            {
                PickupId = pickup.Id,
                FromState = oldState,
                ToState = request.TargetState,
                ActorId = request.ActorId,
                ActorRole = request.ActorRole,
                TransitionTime = DateTime.UtcNow,
                Latitude = request.Latitude,
                Longitude = request.Longitude,
                Notes = request.Notes
            };
            _db.StateLogs.Add(log);

            // 3. Compute Cryptographic Chain Hash
            var lastEvent = await _db.ChainEvents
                .Where(c => c.PickupId == pickup.Id)
                .OrderByDescending(c => c.SequenceNumber)
                .FirstOrDefaultAsync();

            var seqNum = (lastEvent?.SequenceNumber ?? 0) + 1;
            var prevHash = lastEvent?.CurrentHash ?? pickup.GenesisHash;

            var newHash = ChainOfCustodyHashEngine.ComputeEventHash(
                prevHash,
                pickup.Id,
                request.TargetState.ToString(),
                DateTime.UtcNow,
                request.ActorId,
                request.OrganizationId,
                request.Latitude,
                request.Longitude,
                request.PhotoHash
            );

            var chainEvent = new ChainOfCustodyEventEntity
            {
                PickupId = pickup.Id,
                SequenceNumber = seqNum,
                State = request.TargetState.ToString(),
                EventTimestamp = DateTime.UtcNow,
                ActorId = request.ActorId,
                OrganizationId = request.OrganizationId,
                Latitude = request.Latitude,
                Longitude = request.Longitude,
                PhotoHash = request.PhotoHash,
                PreviousHash = prevHash,
                CurrentHash = newHash
            };

            _db.ChainEvents.Add(chainEvent);
            pickup.LatestHash = newHash;

            await _db.SaveChangesAsync();

            // Broadcast real-time state change via SignalR
            await _hubContext.Clients.Group($"pickup-{pickup.Id}").SendAsync("ReceiveStateChange", new
            {
                PickupId = pickup.Id,
                OldState = oldState.ToString(),
                NewState = request.TargetState.ToString(),
                ActorId = request.ActorId,
                Timestamp = DateTime.UtcNow,
                Hash = newHash
            });

            return Ok(Result.Success(new
            {
                PickupId = pickup.Id,
                NewState = request.TargetState.ToString(),
                CurrentHash = newHash,
                SequenceNumber = seqNum
            }));
        }

        [HttpPost("scan-qr")]
        public async Task<IActionResult> ScanQrCode([FromBody] QrScanRequest request)
        {
            var parts = request.QrCodeContent.Split('|');
            if (parts.Length < 2 || parts[0] != "ESETU-QR")
            {
                return BadRequest(Result.Failure(new Error("QR.Invalid", "Invalid QR format.")));
            }

            if (!Guid.TryParse(parts[1], out var pickupId))
            {
                return BadRequest(Result.Failure(new Error("QR.InvalidPickupId", "Invalid Pickup ID in QR code.")));
            }

            var pickup = await _db.Pickups.FindAsync(pickupId);
            if (pickup == null)
                return NotFound(Result.Failure(new Error("Pickup.NotFound", "Pickup record not found.")));

            // Transition from EnRoute -> Collected or Scheduled -> EnRoute
            var targetState = pickup.CurrentState == PickupState.EnRoute ? PickupState.Collected : PickupState.EnRoute;

            var transitionReq = new TransitionStateRequest(
                pickupId,
                targetState,
                request.CollectorId,
                "Collector",
                request.OrganizationId,
                request.Latitude,
                request.Longitude,
                request.PhotoHash,
                "QR Code Scanned and Verified on Site"
            );

            return await TransitionState(transitionReq);
        }

        [HttpGet("{pickupId}/chain")]
        public async Task<IActionResult> GetChainOfCustody(Guid pickupId)
        {
            var events = await _db.ChainEvents
                .Where(c => c.PickupId == pickupId)
                .OrderBy(c => c.SequenceNumber)
                .Select(c => c.ToRecord())
                .ToListAsync();

            bool isChainValid = ChainOfCustodyHashEngine.VerifyIntegrity(events);

            return Ok(Result.Success(new
            {
                PickupId = pickupId,
                IsIntegrityVerified = isChainValid,
                TotalEvents = events.Count,
                Chain = events
            }));
        }

        [HttpPost("gps-ping")]
        public async Task<IActionResult> GpsPing([FromBody] GpsPingRequest request)
        {
            var ping = new LiveGpsPingEntity
            {
                PickupId = request.PickupId,
                CollectorId = request.CollectorId,
                Latitude = request.Latitude,
                Longitude = request.Longitude,
                SpeedKmh = request.SpeedKmh,
                Timestamp = DateTime.UtcNow
            };
            _db.GpsPings.Add(ping);
            await _db.SaveChangesAsync();

            await _hubContext.Clients.Group($"pickup-{request.PickupId}").SendAsync("ReceiveLocationUpdate", ping);

            return Ok(Result.Success());
        }

        [HttpGet("geo-match")]
        public async Task<IActionResult> GeoMatchCollectors([FromQuery] double lat, [FromQuery] double lng, [FromQuery] double radiusKm = 25.0)
        {
            // Calculate Haversine distance to mock nearby collectors in radius
            var collectors = new List<object>
            {
                new { CollectorId = Guid.NewGuid(), Name = "EcoGreen Logistics Hub", DistanceKm = 4.2, CapacityKg = 5000, Rating = 4.9, Phone = "+919811122233" },
                new { CollectorId = Guid.NewGuid(), Name = "CleanEarth Express", DistanceKm = 8.7, CapacityKg = 2500, Rating = 4.7, Phone = "+919844455566" },
                new { CollectorId = Guid.NewGuid(), Name = "RecycleIndia Fleet", DistanceKm = 14.1, CapacityKg = 10000, Rating = 4.8, Phone = "+919877788899" }
            };

            return Ok(Result.Success(collectors));
        }
    }
}
