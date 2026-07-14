package com.transitops.service;

import com.transitops.dto.*;

import java.util.Map;

public interface AuthService {
    AuthResponse login(LoginRequest request);
    AuthResponse register(RegisterRequest request);
    Map<String, String> forgotPassword(ForgotPasswordRequest request);
    Map<String, String> resetPassword(ResetPasswordRequest request);
}