package com.transitops.dto;

import lombok.Data;

@Data
public class TripCompleteRequest {
    private Double actualDistance;
    private Double fuelConsumed;
    private Double finalOdometer;
}
