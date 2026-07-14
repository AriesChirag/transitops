package com.transitops.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        String resetLink = frontendUrl + "/reset-password?token=" + resetToken;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("TransitOps — Password Reset Request");
        message.setText(
                "Hello,\n\n" +
                        "We received a request to reset your TransitOps password.\n" +
                        "Click the link below to set a new password (valid for 30 minutes):\n\n" +
                        resetLink + "\n\n" +
                        "If you didn't request this, you can safely ignore this email.\n\n" +
                        "— TransitOps"
        );

        try {
            mailSender.send(message);
            log.info("Password reset email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send password reset email to {}: {}", toEmail, e.getMessage());
            // Don't let email failure block the request — the token is still valid,
            // it just wasn't delivered. In production, consider retry/queue logic here.
        }
    }
}