using System;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;

namespace eSetu.BuildingBlocks.ChainOfCustody
{
    public record ChainCustodyEvent(
        Guid EventId,
        Guid PickupId,
        int SequenceNumber,
        string State,
        DateTime Timestamp,
        string ActorId,
        string OrganizationId,
        double Latitude,
        double Longitude,
        string PhotoHash,
        string PreviousHash,
        string CurrentHash
    );

    public class ChainOfCustodyHashEngine
    {
        public static string ComputeInitialGenesisHash(Guid pickupId, string generatorId, DateTime timestamp, string catalogHash)
        {
            var raw = $"GENESIS|{pickupId}|{generatorId}|{timestamp:O}|{catalogHash}";
            return ComputeSha256(raw);
        }

        public static string ComputeEventHash(
            string previousHash,
            Guid pickupId,
            string state,
            DateTime timestamp,
            string actorId,
            string organizationId,
            double latitude,
            double longitude,
            string photoHash)
        {
            var raw = $"{previousHash}|{pickupId}|{state}|{timestamp:O}|{actorId}|{organizationId}|{latitude:F6}|{longitude:F6}|{photoHash}";
            return ComputeSha256(raw);
        }

        public static bool VerifyIntegrity(IReadOnlyList<ChainCustodyEvent> events)
        {
            if (events == null || events.Count == 0) return true;

            for (int i = 0; i < events.Count; i++)
            {
                var ev = events[i];

                // Re-calculate hash
                string expectedHash;
                if (i == 0 && string.IsNullOrEmpty(ev.PreviousHash))
                {
                    expectedHash = ComputeInitialGenesisHash(ev.PickupId, ev.ActorId, ev.Timestamp, ev.PhotoHash);
                }
                else
                {
                    expectedHash = ComputeEventHash(
                        ev.PreviousHash,
                        ev.PickupId,
                        ev.State,
                        ev.Timestamp,
                        ev.ActorId,
                        ev.OrganizationId,
                        ev.Latitude,
                        ev.Longitude,
                        ev.PhotoHash
                    );
                }

                if (!string.Equals(ev.CurrentHash, expectedHash, StringComparison.OrdinalIgnoreCase))
                {
                    return false;
                }

                if (i > 0)
                {
                    if (!string.Equals(ev.PreviousHash, events[i - 1].CurrentHash, StringComparison.OrdinalIgnoreCase))
                    {
                        return false;
                    }
                }
            }

            return true;
        }

        private static string ComputeSha256(string rawData)
        {
            using var sha256 = SHA256.Create();
            byte[] bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(rawData));
            var builder = new StringBuilder();
            for (int i = 0; i < bytes.Length; i++)
            {
                builder.Append(bytes[i].ToString("x2"));
            }
            return builder.ToString();
        }
    }
}
