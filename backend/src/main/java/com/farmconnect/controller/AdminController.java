package com.farmconnect.controller;

import com.farmconnect.entity.*;
import com.farmconnect.repository.*;
import com.farmconnect.security.JwtUtil;
import com.farmconnect.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminRepository adminRepo;
    private final ProviderRepository providerRepo;
    private final UserRepository userRepo;
    private final BookingRepository bookingRepo;
    private final JwtUtil jwtUtil;
    private final NotificationService notificationService;
    private final BCryptPasswordEncoder passwordEncoder;

    // ── POST /api/admin/login ─────────────────────────
    record LoginRequest(String phone, String password) {}

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        Admin admin = adminRepo.findByPhone(req.phone())
            .orElse(null);
        if (admin == null || !passwordEncoder.matches(req.password(), admin.getPasswordHash())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }
        String token = jwtUtil.generateToken(admin.getId(), admin.getPhone(), "ADMIN");
        return ResponseEntity.ok(Map.of(
            "token", token,
            "role", "ADMIN",
            "name", admin.getName()
        ));
    }

    // ── GET /api/admin/stats ──────────────────────────
    @GetMapping("/stats")
    public ResponseEntity<?> stats() {
        long totalFarmers   = userRepo.count();
        long totalProviders = providerRepo.count();
        long pendingProviders = providerRepo.findByStatus(Provider.Status.PENDING).size();
        long totalBookings  = bookingRepo.count();

        return ResponseEntity.ok(Map.of(
            "totalFarmers",    totalFarmers,
            "totalProviders",  totalProviders,
            "pendingProviders",pendingProviders,
            "totalBookings",   totalBookings
        ));
    }

    // ── GET /api/admin/providers ──────────────────────
    @GetMapping("/providers")
    public ResponseEntity<List<Provider>> providers(
            @RequestParam(required = false) String status) {
        if (status != null) {
            return ResponseEntity.ok(providerRepo.findByStatus(Provider.Status.valueOf(status.toUpperCase())));
        }
        return ResponseEntity.ok(providerRepo.findAll());
    }

    // ── PATCH /api/admin/providers/{id}/approve ───────
    @PatchMapping("/providers/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable String id) {
        Provider p = providerRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Provider not found"));
        p.setStatus(Provider.Status.APPROVED);
        providerRepo.save(p);
        notificationService.notifyProviderApproved(p.getId(), p.getPhone(), p.getName());
        return ResponseEntity.ok(Map.of("message", "Provider approved", "provider", p));
    }

    // ── PATCH /api/admin/providers/{id}/reject ────────
    @PatchMapping("/providers/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable String id,
                                    @RequestBody(required = false) Map<String, String> body) {
        Provider p = providerRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Provider not found"));
        p.setStatus(Provider.Status.REJECTED);
        providerRepo.save(p);
        notificationService.sendSms(p.getPhone(),
            "Sorry, your FarmConnect provider registration was not approved. Contact support for details.");
        return ResponseEntity.ok(Map.of("message", "Provider rejected"));
    }

    // ── GET /api/admin/bookings ───────────────────────
    @GetMapping("/bookings")
    public ResponseEntity<List<Booking>> bookings() {
        return ResponseEntity.ok(bookingRepo.findAll());
    }

    // ── GET /api/admin/users ──────────────────────────
    @GetMapping("/users")
    public ResponseEntity<List<User>> users() {
        return ResponseEntity.ok(userRepo.findAll());
    }
}
