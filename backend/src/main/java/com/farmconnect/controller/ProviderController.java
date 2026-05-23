package com.farmconnect.controller;

import com.farmconnect.entity.*;
import com.farmconnect.repository.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/provider")
@RequiredArgsConstructor
public class ProviderController {

    private final ProviderRepository providerRepo;
    private final MachineryRepository machineryRepo;
    private final SprayingServiceRepository sprayingRepo;
    private final BookingRepository bookingRepo;

    // ── GET /api/provider/me ──────────────────────────
    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal String providerId) {
        return providerRepo.findById(providerId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    // ── GET /api/provider/machinery ───────────────────
    @GetMapping("/machinery")
    public ResponseEntity<List<Machinery>> myMachinery(@AuthenticationPrincipal String providerId) {
        Provider provider = providerRepo.findById(providerId).orElseThrow();
        return ResponseEntity.ok(machineryRepo.findByProviderAndIsAvailableTrue(provider));
    }

    // ── POST /api/provider/machinery ──────────────────
    record AddMachineryRequest(
        @NotBlank String name,
        @NotNull Machinery.Type type,
        String description,
        @NotNull Double pricePerDay,
        String imageUrl
    ) {}

    @PostMapping("/machinery")
    public ResponseEntity<?> addMachinery(
            @AuthenticationPrincipal String providerId,
            @Valid @RequestBody AddMachineryRequest req) {

        Provider provider = providerRepo.findById(providerId).orElseThrow();
        if (provider.getStatus() != Provider.Status.APPROVED) {
            return ResponseEntity.status(403).body(Map.of("error", "Account not approved yet"));
        }
        Machinery m = machineryRepo.save(Machinery.builder()
            .provider(provider)
            .name(req.name())
            .type(req.type())
            .description(req.description())
            .pricePerDay(req.pricePerDay())
            .imageUrl(req.imageUrl())
            .build());
        return ResponseEntity.ok(m);
    }

    // ── DELETE /api/provider/machinery/{id} ───────────
    @DeleteMapping("/machinery/{id}")
    public ResponseEntity<?> deleteMachinery(
            @AuthenticationPrincipal String providerId,
            @PathVariable String id) {
        Machinery m = machineryRepo.findById(id)
            .filter(x -> x.getProvider().getId().equals(providerId))
            .orElseThrow(() -> new RuntimeException("Not found or unauthorized"));
        m.setAvailable(false);
        machineryRepo.save(m);
        return ResponseEntity.ok(Map.of("message", "Removed"));
    }

    // ── GET /api/provider/spraying ────────────────────
    @GetMapping("/spraying")
    public ResponseEntity<List<SprayingService>> mySpraying(@AuthenticationPrincipal String providerId) {
        Provider provider = providerRepo.findById(providerId).orElseThrow();
        return ResponseEntity.ok(sprayingRepo.findByProviderAndIsAvailableTrue(provider));
    }

    // ── POST /api/provider/spraying ───────────────────
    record AddSprayingRequest(
        @NotBlank String name,
        @NotNull Double pricePerAcre,
        String supportedCrops,
        String description
    ) {}

    @PostMapping("/spraying")
    public ResponseEntity<?> addSpraying(
            @AuthenticationPrincipal String providerId,
            @Valid @RequestBody AddSprayingRequest req) {

        Provider provider = providerRepo.findById(providerId).orElseThrow();
        if (provider.getStatus() != Provider.Status.APPROVED) {
            return ResponseEntity.status(403).body(Map.of("error", "Account not approved yet"));
        }
        SprayingService s = sprayingRepo.save(SprayingService.builder()
            .provider(provider)
            .name(req.name())
            .pricePerAcre(req.pricePerAcre())
            .supportedCrops(req.supportedCrops())
            .description(req.description())
            .build());
        return ResponseEntity.ok(s);
    }

    // ── DELETE /api/provider/spraying/{id} ───────────
    @DeleteMapping("/spraying/{id}")
    public ResponseEntity<?> deleteSpraying(
            @AuthenticationPrincipal String providerId,
            @PathVariable String id) {
        SprayingService s = sprayingRepo.findById(id)
            .filter(x -> x.getProvider().getId().equals(providerId))
            .orElseThrow(() -> new RuntimeException("Not found or unauthorized"));
        s.setAvailable(false);
        sprayingRepo.save(s);
        return ResponseEntity.ok(Map.of("message", "Removed"));
    }

    // ── GET /api/provider/bookings ────────────────────
    @GetMapping("/bookings")
    public ResponseEntity<List<Booking>> myBookings(@AuthenticationPrincipal String providerId) {
        return ResponseEntity.ok(bookingRepo.findByProviderIdOrderByCreatedAtDesc(providerId));
    }

    // ── PATCH /api/provider/bookings/{id}/status ──────
    @PatchMapping("/bookings/{id}/status")
    public ResponseEntity<?> updateStatus(
            @AuthenticationPrincipal String providerId,
            @PathVariable String id,
            @RequestBody Map<String, String> body) {

        Booking booking = bookingRepo.findById(id)
            .filter(b -> b.getProvider().getId().equals(providerId))
            .orElseThrow(() -> new RuntimeException("Not found or unauthorized"));

        Booking.Status newStatus = Booking.Status.valueOf(body.get("status").toUpperCase());
        booking.setStatus(newStatus);
        return ResponseEntity.ok(bookingRepo.save(booking));
    }
}
