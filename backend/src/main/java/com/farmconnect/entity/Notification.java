package com.farmconnect.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    // Who receives it
    @Column(nullable = false)
    private String recipientId;    // userId or providerId

    @Column(nullable = false)
    private String recipientType;  // "FARMER", "PROVIDER", "ADMIN"

    @Column(nullable = false)
    private String message;

    private String bookingId;      // optional deep-link

    @Builder.Default
    private boolean isRead = false;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }
}
