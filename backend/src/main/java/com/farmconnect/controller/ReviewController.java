package com.farmconnect.controller;

import com.farmconnect.entity.*;
import com.farmconnect.repository.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewRepository reviewRepo;
    private final BookingRepository bookingRepo;
    private final UserRepository userRepo;

    // ── POST /api/reviews  (submit review after completed booking) ──
    record ReviewRequest(
        @NotBlank String bookingId,
        @Min(1) @Max(5) int rating,
        String comment
    ) {}

    @PostMapping
    public ResponseEntity<?> submitReview(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody ReviewRequest req) {

        Booking booking = bookingRepo.findById(req.bookingId())
            .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getUser().getId().equals(userId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Not your booking"));
        }

        if (booking.getStatus() != Booking.Status.COMPLETED) {
            return ResponseEntity.badRequest().body(Map.of("error", "Can only review completed bookings"));
        }

        if (booking.getReview() != null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Already reviewed"));
        }

        User user = userRepo.findById(userId).orElseThrow();

        Review review = Review.builder()
            .booking(booking)
            .user(user)
            .provider(booking.getProvider())
            .rating(req.rating())
            .comment(req.comment())
            .build();

        return ResponseEntity.ok(reviewRepo.save(review));
    }

    // ── GET /api/reviews/provider/{providerId} ──────
    @GetMapping("/provider/{providerId}")
    public ResponseEntity<?> providerReviews(@PathVariable String providerId) {
        List<Review> reviews = reviewRepo.findByProviderId(providerId);
        Double avg = reviewRepo.avgRatingByProvider(providerId);
        return ResponseEntity.ok(Map.of(
            "reviews", reviews,
            "averageRating", avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0,
            "totalReviews", reviews.size()
        ));
    }
}
