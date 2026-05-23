package com.farmconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Booking {

    public enum ServiceType { MACHINERY, SPRAYING }
    public enum Status      { PENDING, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"bookings","reviews","hibernateLazyInitializer"})
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "provider_id", nullable = false)
    @JsonIgnoreProperties({"machinery","sprayingServices","bookings","hibernateLazyInitializer"})
    private Provider provider;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ServiceType serviceType;

    // ── Machinery fields ──────────────────────────────
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "machinery_id")
    @JsonIgnoreProperties({"bookings","provider","hibernateLazyInitializer"})
    private Machinery machinery;

    // ── Spraying fields ───────────────────────────────
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "spraying_service_id")
    @JsonIgnoreProperties({"bookings","provider","hibernateLazyInitializer"})
    private SprayingService sprayingService;

    private String cropType;
    private Double areaInAcres;

    // ── Common fields ─────────────────────────────────
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.PENDING;

    private Double totalPrice;
    private String farmerNotes;

    @Column(nullable = false)
    private LocalDate scheduledDate;

    @Column(updatable = false)
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL)
    @JsonIgnoreProperties({"booking","hibernateLazyInitializer"})
    private Review review;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL)
    @JsonIgnoreProperties({"booking","hibernateLazyInitializer"})
    private Payment payment;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
