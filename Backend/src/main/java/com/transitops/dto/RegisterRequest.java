package com.transitops.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank
    private String name;
    @NotBlank @Email
    private String email;
    private String contactNumber; // optional, used for mobile-based password reset
    @NotBlank
    private String password;
    @NotBlank
    private String role; // FLEET_MANAGER, DRIVER, SAFETY_OFFICER, FINANCIAL_ANALYST
}