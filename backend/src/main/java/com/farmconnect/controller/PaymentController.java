package com.farmconnect.controller;

import com.farmconnect.entity.*;
import com.farmconnect.repository.*;
import com.farmconnect.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentRepository paymentRepo;
    private final BookingRepository bookingRepo;
    private final UserRepository userRepo;
    private final NotificationService notificationService;

    // ── GET /api/payments/booking/{bookingId} ─────────
    // Get payment status for a booking
    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<?> getPayment(
            @AuthenticationPrincipal String userId,
            @PathVariable String bookingId) {

        Booking booking = bookingRepo.findById(bookingId)
            .filter(b -> b.getUser().getId().equals(userId))
            .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (paymentRepo.findByBookingId(bookingId).isPresent()) {
            return ResponseEntity.ok(paymentRepo.findByBookingId(bookingId).get());
        }
        return ResponseEntity.ok(Map.of(
            "status", "NOT_INITIATED",
            "amount", booking.getTotalPrice()
        ));
    }

    // ── POST /api/payments/confirm ────────────────────
    // Simulated payment — in production replace with Razorpay webhook
    record ConfirmRequest(String bookingId, String method) {}

    @PostMapping("/confirm")
    public ResponseEntity<?> confirm(
            @AuthenticationPrincipal String userId,
            @RequestBody ConfirmRequest req) {

        Booking booking = bookingRepo.findById(req.bookingId())
            .filter(b -> b.getUser().getId().equals(userId))
            .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getStatus() != Booking.Status.PENDING) {
            return ResponseEntity.badRequest().body(Map.of("error", "Booking is not in PENDING state"));
        }

        // Simulate payment success
        Payment payment = paymentRepo.save(Payment.builder()
            .booking(booking)
            .amount(booking.getTotalPrice())
            .method(Payment.Method.valueOf(req.method().toUpperCase()))
            .status(Payment.Status.SUCCESS)
            .transactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
            .paidAt(LocalDateTime.now())
            .build());

        // Update booking status to CONFIRMED
        booking.setStatus(Booking.Status.CONFIRMED);
        bookingRepo.save(booking);

        // Send notifications to farmer + provider
        User farmer = booking.getUser();
        Provider provider = booking.getProvider();
        String serviceName = booking.getServiceType() == Booking.ServiceType.MACHINERY
            ? booking.getMachinery().getName()
            : booking.getSprayingService().getName();

        notificationService.notifyBookingConfirmed(
            farmer.getId(), farmer.getPhone(), farmer.getName() != null ? farmer.getName() : "Farmer",
            provider.getId(), provider.getPhone(),
            booking.getId(), serviceName,
            booking.getScheduledDate().toString(),
            booking.getTotalPrice()
        );

        return ResponseEntity.ok(Map.of(
            "message", "Payment successful! Booking confirmed.",
            "transactionId", payment.getTransactionId(),
            "bookingId", booking.getId(),
            "status", "CONFIRMED"
        ));
    }
}
