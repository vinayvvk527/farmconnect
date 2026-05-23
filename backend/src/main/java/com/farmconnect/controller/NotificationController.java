package com.farmconnect.controller;

import com.farmconnect.entity.Notification;
import com.farmconnect.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepo;

    // GET /api/notifications/my
    @GetMapping("/my")
    public ResponseEntity<List<Notification>> myNotifications(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(notificationRepo.findByRecipientIdOrderByCreatedAtDesc(userId));
    }

    // GET /api/notifications/unread-count
    @GetMapping("/unread-count")
    public ResponseEntity<?> unreadCount(@AuthenticationPrincipal String userId) {
        long count = notificationRepo.countByRecipientIdAndIsReadFalse(userId);
        return ResponseEntity.ok(Map.of("count", count));
    }

    // PATCH /api/notifications/{id}/read
    @PatchMapping("/{id}/read")
    public ResponseEntity<?> markRead(
            @AuthenticationPrincipal String userId,
            @PathVariable String id) {
        return notificationRepo.findById(id)
            .filter(n -> n.getRecipientId().equals(userId))
            .map(n -> {
                n.setRead(true);
                return ResponseEntity.ok(notificationRepo.save(n));
            })
            .orElse(ResponseEntity.notFound().build());
    }

    // PATCH /api/notifications/read-all
    @PatchMapping("/read-all")
    public ResponseEntity<?> markAllRead(@AuthenticationPrincipal String userId) {
        List<Notification> unread = notificationRepo
            .findByRecipientIdOrderByCreatedAtDesc(userId)
            .stream()
            .filter(n -> !n.isRead())
            .toList();
        unread.forEach(n -> n.setRead(true));
        notificationRepo.saveAll(unread);
        return ResponseEntity.ok(Map.of("message", "All marked as read"));
    }
}
