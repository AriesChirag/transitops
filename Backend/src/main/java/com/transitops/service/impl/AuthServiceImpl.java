package com.transitops.service.impl;

import com.transitops.dto.*;
import com.transitops.entity.Role;
import com.transitops.entity.User;
import com.transitops.enums.RoleName;
import com.transitops.exception.BadRequestException;
import com.transitops.exception.InvalidCredentialsException;
import com.transitops.exception.ResourceNotFoundException;
import com.transitops.repository.RoleRepository;
import com.transitops.repository.UserRepository;
import com.transitops.security.JwtTokenProvider;
import com.transitops.security.UserPrincipal;
import com.transitops.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final EmailService emailService;
    // If you add SMS (e.g. Twilio), inject an SmsService here the same way.

    private static final int RESET_TOKEN_VALID_MINUTES = 30;

    @Override
    public AuthResponse login(LoginRequest request) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        } catch (BadCredentialsException e) {
            throw new InvalidCredentialsException("Invalid email or password");
        }
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtTokenProvider.generateToken(principal);
        UserDto userDto = new UserDto(principal.getId(), principal.getEmail(), principal.getName(), principal.getRole());
        return new AuthResponse(token, userDto);
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }
        RoleName roleName;
        try {
            roleName = RoleName.valueOf(request.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid role: " + request.getRole());
        }
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new BadRequestException("Role not found: " + roleName));

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .contactNumber(request.getContactNumber())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();
        user = userRepository.save(user);

        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtTokenProvider.generateToken(principal);
        UserDto userDto = new UserDto(user.getId(), user.getEmail(), user.getName(), role.getName().name());
        return new AuthResponse(token, userDto);
    }

    @Override
    public Map<String, String> forgotPassword(ForgotPasswordRequest request) {
        String identifier = request.getIdentifier().trim();

        User user = userRepository.findByEmailOrContactNumber(identifier, identifier)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No account found with that email or mobile number"));

        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(RESET_TOKEN_VALID_MINUTES));
        userRepository.save(user);

        // Route by which type of identifier matched. Mobile-based delivery (SMS) is
        // stubbed here -- plug in Twilio/SNS the same way EmailService is wired in.
        if (user.getEmail() != null && user.getEmail().equalsIgnoreCase(identifier)) {
            emailService.sendPasswordResetEmail(user.getEmail(), token);
        } else {
            log.warn("SMS delivery not yet implemented. Reset token for {} (mobile): {}", identifier, token);
            // smsService.sendPasswordResetSms(user.getContactNumber(), token);
        }

        return Map.of(
                "message", "If an account exists for that email/mobile, a reset link has been sent."
        );
    }

    @Override
    public Map<String, String> resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByResetToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset token has expired. Please request a new one.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);

        return Map.of("message", "Password has been reset successfully. You can now log in.");
    }
}