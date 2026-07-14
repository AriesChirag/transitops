package com.transitops.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TripRequest {
    private String source;
    private String destination;
    @NotNull
    private Long vehicleId;
    @NotNull
    private Long driverId;
    @NotNull
    private Double cargoWeight;
    private Double plannedDistance;
}
