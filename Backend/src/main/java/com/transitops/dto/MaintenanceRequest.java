package com.transitops.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class MaintenanceRequest {
    @NotNull
    private Long vehicleId;
    private String description;
    private Double cost;
    private LocalDate date;
}
