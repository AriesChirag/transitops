package com.transitops.dto;

import com.transitops.enums.VehicleStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VehicleRequest {
    @NotBlank
    private String registrationNumber;
    private String name;
    private String type;
    @NotNull
    private Double maxLoadCapacity;
    private Double odometer;
    private Double acquisitionCost;
    private String region;
    private VehicleStatus status;
}
