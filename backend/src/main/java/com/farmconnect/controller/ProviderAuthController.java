package com.farmconnect.controller;

import com.farmconnect.entity.Provider;
import com.farmconnect.repository.ProviderRepository;
import com.farmconnect.security.JwtUtil;
import com.farmconnect.service.OtpService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth/provider")
@RequiredArgsConstructor
public class ProviderAuthController {

    private final OtpService otpService;
    private final ProviderRepository providerRepo;
    private final JwtUtil jwtUtil;

    // ── POST /api/auth/provider/register ─────────────
    record RegisterRequest(
        @NotBlank String phone,
        @NotBlank String name,
        String village,
        String district,
        String serviceTypes,   // e.g. "MACHINERY,SPRAYING"
        String description
    ) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (providerRepo.existsByPhone(req.phone())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Phone already registered"));
        }
        Provider provider = providerRepo.save(Provider.builder()
            .phone(req.phone())
            .name(req.name())
            .village(req.village())
            .district(req.district())
            .serviceTypes(req.serviceTypes())
            .description(req.description())
            .status(Provider.Status.PENDING)
            .build());

        // Send OTP to verify phone
        otpService.sendOtp(req.phone());

        return ResponseEntity.ok(Map.of(
            "message", "Registration submitted. Verify your phone with OTP.",
            "providerId", provider.getId()
        ));
    }

    // ── POST /api/auth/provider/send-otp ─────────────
    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> body) {
        String phone = body.get("phone");
        if (!providerRepo.existsByPhone(phone)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Phone not registered as provider"));
        }
        otpService.sendOtp(phone);
        return ResponseEntity.ok(Map.of("message", "OTP sent"));
    }

    // ── POST /api/auth/provider/verify-otp ───────────
    record VerifyOtpRequest(@NotBlank String phone, @NotBlank String otp) {}

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@Valid @RequestBody VerifyOtpRequest req) {
        if (!otpService.verifyOtp(req.phone(), req.otp())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired OTP"));
        }
        Provider provider = providerRepo.findByPhone(req.phone())
            .orElseThrow(() -> new RuntimeException("Provider not found"));

        if (provider.getStatus() == Provider.Status.REJECTED) {
            return ResponseEntity.status(403).body(Map.of("error", "Your registration was rejected. Contact support."));
        }
        if (provider.getStatus() == Provider.Status.PENDING) {
            return ResponseEntity.status(403).body(Map.of(
                "error", "Your account is pending admin approval. You'll receive an SMS once approved.",
                "status", "PENDING"
            ));
        }

        String token = jwtUtil.generateToken(provider.getId(), provider.getPhone(), "PROVIDER");
        return ResponseEntity.ok(Map.of(
            "token", token,
            "role", "PROVIDER",
            "providerId", provider.getId(),
            "name", provider.getName(),
            "status", provider.getStatus()
        ));
    }
}
