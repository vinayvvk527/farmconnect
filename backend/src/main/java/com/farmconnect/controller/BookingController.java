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

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingRepository bookingRepo;
    private final MachineryRepository machineryRepo;
    private final SprayingServiceRepository sprayingRepo;
    private final UserRepository userRepo;

    // ── Book Machinery ────────────────────────────────
    record MachineryBookingRequest(
        @NotBlank String machineryId,
        @NotNull LocalDate scheduledDate,
        String farmerNotes
    ) {}

    @PostMapping("/machinery")
    public ResponseEntity<?> bookMachinery(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody MachineryBookingRequest req) {

        Machinery machinery = machineryRepo.findById(req.machineryId())
            .orElseThrow(() -> new RuntimeException("Machinery not found"));

        if (!machinery.isAvailable()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Machinery is not available"));
        }

        // Check if already booked for that date
        if (bookingRepo.existsByMachineryIdAndScheduledDate(req.machineryId(), req.scheduledDate())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Already booked for this date"));
        }

        User user = userRepo.findById(userId).orElseThrow();

        Booking booking = Booking.builder()
            .user(user)
            .provider(machinery.getProvider())
            .serviceType(Booking.ServiceType.MACHINERY)
            .machinery(machinery)
            .scheduledDate(req.scheduledDate())
            .totalPrice(machinery.getPricePerDay())
            .farmerNotes(req.farmerNotes())
            .build();

        return ResponseEntity.ok(bookingRepo.save(booking));
    }

    // ── Book Spraying ─────────────────────────────────
    record SprayingBookingRequest(
        @NotBlank String sprayingServiceId,
        @NotBlank String cropType,
        @NotNull Double areaInAcres,
        @NotNull LocalDate scheduledDate,
        String farmerNotes
    ) {}

    @PostMapping("/spraying")
    public ResponseEntity<?> bookSpraying(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody SprayingBookingRequest req) {

        SprayingService service = sprayingRepo.findById(req.sprayingServiceId())
            .orElseThrow(() -> new RuntimeException("Spraying service not found"));

        if (!service.isAvailable()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Service is not available"));
        }

        User user = userRepo.findById(userId).orElseThrow();
        double total = service.getPricePerAcre() * req.areaInAcres();

        Booking booking = Booking.builder()
            .user(user)
            .provider(service.getProvider())
            .serviceType(Booking.ServiceType.SPRAYING)
            .sprayingService(service)
            .cropType(req.cropType())
            .areaInAcres(req.areaInAcres())
            .scheduledDate(req.scheduledDate())
            .totalPrice(total)
            .farmerNotes(req.farmerNotes())
            .build();

        return ResponseEntity.ok(bookingRepo.save(booking));
    }

    // ── My Bookings (history) ─────────────────────────
    @GetMapping("/my")
    public ResponseEntity<List<Booking>> myBookings(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(bookingRepo.findByUserIdOrderByCreatedAtDesc(userId));
    }

    // ── Get Single Booking (status) ───────────────────
    @GetMapping("/{id}")
    public ResponseEntity<?> getBooking(
            @AuthenticationPrincipal String userId,
            @PathVariable String id) {

        return bookingRepo.findById(id)
            .filter(b -> b.getUser().getId().equals(userId))
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    // ── Update Booking Status (provider action) ───────
    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {

        Booking booking = bookingRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Booking not found"));

        Booking.Status newStatus = Booking.Status.valueOf(body.get("status").toUpperCase());
        booking.setStatus(newStatus);
        return ResponseEntity.ok(bookingRepo.save(booking));
    }

    // ── Cancel Booking ────────────────────────────────
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<?> cancel(
            @AuthenticationPrincipal String userId,
            @PathVariable String id) {

        Booking booking = bookingRepo.findById(id)
            .filter(b -> b.getUser().getId().equals(userId))
            .orElseThrow(() -> new RuntimeException("Booking not found or unauthorized"));

        if (booking.getStatus() != Booking.Status.PENDING) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only PENDING bookings can be cancelled"));
        }

        booking.setStatus(Booking.Status.CANCELLED);
        return ResponseEntity.ok(bookingRepo.save(booking));
    }
}
