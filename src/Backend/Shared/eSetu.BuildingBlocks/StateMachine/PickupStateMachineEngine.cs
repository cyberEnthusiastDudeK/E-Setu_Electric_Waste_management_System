using System;
using System.Collections.Generic;
using eSetu.BuildingBlocks.Results;

namespace eSetu.BuildingBlocks.StateMachine
{
    public enum PickupState
    {
        Requested = 1,
        Scheduled = 2,
        EnRoute = 3,
        Collected = 4,
        InTransit = 5,
        Sorted = 6,
        Processed = 7,
        Certified = 8,
        Closed = 9,
        Cancelled = 10,
        Disputed = 11
    }

    public record TransitionLog(
        Guid PickupId,
        PickupState OldState,
        PickupState NewState,
        string ActorId,
        string ActorRole,
        DateTime Timestamp,
        double Latitude,
        double Longitude,
        string Notes
    );

    public class PickupStateMachineEngine
    {
        private static readonly Dictionary<PickupState, List<PickupState>> AllowedTransitions = new()
        {
            [PickupState.Requested] = new() { PickupState.Scheduled, PickupState.Cancelled },
            [PickupState.Scheduled] = new() { PickupState.EnRoute, PickupState.Cancelled, PickupState.Disputed },
            [PickupState.EnRoute] = new() { PickupState.Collected, PickupState.Disputed },
            [PickupState.Collected] = new() { PickupState.InTransit, PickupState.Disputed },
            [PickupState.InTransit] = new() { PickupState.Sorted, PickupState.Disputed },
            [PickupState.Sorted] = new() { PickupState.Processed, PickupState.Disputed },
            [PickupState.Processed] = new() { PickupState.Certified, PickupState.Disputed },
            [PickupState.Certified] = new() { PickupState.Closed, PickupState.Disputed },
            [PickupState.Closed] = new() { },
            [PickupState.Cancelled] = new() { },
            [PickupState.Disputed] = new() { PickupState.Scheduled, PickupState.EnRoute, PickupState.Collected, PickupState.InTransit, PickupState.Sorted, PickupState.Processed, PickupState.Closed, PickupState.Cancelled }
        };

        public static bool IsTransitionAllowed(PickupState currentState, PickupState targetState)
        {
            if (AllowedTransitions.TryGetValue(currentState, out var validStates))
            {
                return validStates.Contains(targetState);
            }
            return false;
        }

        public static Result ValidateTransition(PickupState currentState, PickupState targetState)
        {
            if (!IsTransitionAllowed(currentState, targetState))
            {
                return Result.Failure(new Error(
                    "StateTransition.Invalid",
                    $"Transition from '{currentState}' to '{targetState}' is not permitted.",
                    ErrorType.Validation
                ));
            }
            return Result.Success();
        }
    }
}
