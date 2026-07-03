using System.Threading.Tasks;
using Microsoft.AspNetCore.SignalR;

namespace eSetu.Tracking.API.Hubs
{
    public class TrackingHub : Hub
    {
        public async Task JoinPickupTrack(string pickupId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"pickup-{pickupId}");
        }

        public async Task LeavePickupTrack(string pickupId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"pickup-{pickupId}");
        }

        public async Task SendLocationPing(string pickupId, double lat, double lng, double speed)
        {
            await Clients.Group($"pickup-{pickupId}").SendAsync("ReceiveLocationUpdate", new
            {
                PickupId = pickupId,
                Latitude = lat,
                Longitude = lng,
                SpeedKmh = speed,
                Timestamp = System.DateTime.UtcNow
            });
        }
    }
}
