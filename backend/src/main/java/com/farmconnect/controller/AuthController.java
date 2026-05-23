package com.farmconnect.controller;

import com.farmconnect.entity.User;
import com.farmconnect.repository.UserRepository;
import com.farmconnect.security.JwtUtil;
import com.farmconnect.service.OtpService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final OtpService otpService;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    // ── POST /api/auth/send-otp ──────────────────────
    record SendOtpRequest(
        @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$", message = "Invalid Indian mobile number")
        String phone
    ) {}

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@Valid @RequestBody SendOtpRequest req) {
        otpService.sendOtp(req.phone());
        return ResponseEntity.ok(Map.of("message", "OTP sent successfully"));
    }

    // ── POST /api/auth/verify-otp ────────────────────
    record VerifyOtpRequest(
        @NotBlank String phone,
        @NotBlank String otp,
        String name    // optional — for first-time registration
    ) {}

    record AuthResponse(String token, boolean isNewUser, String userId, String name) {}

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@Valid @RequestBody VerifyOtpRequest req) {
        if (!otpService.verifyOtp(req.phone(), req.otp())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired OTP"));
        }

        boolean isNewUser = !userRepository.existsByPhone(req.phone());

        User user = userRepository.findByPhone(req.phone())
            .orElseGet(() -> userRepository.save(
                User.builder()
                    .phone(req.phone())
                    .name(req.name())
                    .build()
            ));

        // Update name if provided on re-login
        if (!isNewUser && req.name() != null && !req.name().isBlank()) {
            user.setName(req.name());
            userRepository.save(user);
        }

        String token = jwtUtil.generateToken(user.getId(), user.getPhone(), "FARMER");
        return ResponseEntity.ok(new AuthResponse(token, isNewUser, user.getId(), user.getName()));
    }

    // ── GET /api/auth/me ────────────────────────────
    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestAttribute String userId) {
        return userRepository.findById(userId)
            .map(u -> ResponseEntity.ok(Map.of(
                "id", u.getId(),
                "phone", u.getPhone(),
                "name", u.getName() != null ? u.getName() : "",
                "village", u.getVillage() != null ? u.getVillage() : "",
                "district", u.getDistrict() != null ? u.getDistrict() : ""
            )))
            .orElse(ResponseEntity.notFound().build());
    }
}
