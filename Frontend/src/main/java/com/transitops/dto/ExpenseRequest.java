package com.transitops.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ExpenseRequest {
    @NotNull
    private Long vehicleId;
    private String type;
    private Double amount;
    private LocalDate date;
    private String description;
}
