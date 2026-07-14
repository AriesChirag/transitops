package com.transitops.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ForgotPasswordRequest {
    // Accepts either an email address or a mobile/contact number
    @NotBlank
    private String identifier;
}