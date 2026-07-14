package com.transitops.dto;

import com.transitops.enums.DriverStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

@Data
public class DriverRequest {
    @NotBlank
    private String name;
    @NotBlank
    private String licenseNumber;
    private String licenseCategory;
    private LocalDate licenseExpiryDate;
    private String contactNumber;
    private Double safetyScore;
    private DriverStatus status;
}
