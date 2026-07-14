package com.transitops.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class FuelLogRequest {
    @NotNull
    private Long vehicleId;
    private Double liters;
    private Double cost;
    private LocalDate date;
}
