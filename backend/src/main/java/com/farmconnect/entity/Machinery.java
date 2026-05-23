package com.farmconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "machinery")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Machinery {

    public enum Type { TRACTOR, TILLER, HARVESTER }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "provider_id", nullable = false)
    @JsonIgnoreProperties({"machinery","sprayingServices","bookings","hibernateLazyInitializer"})
    private Provider provider;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Type type;

    @Column(nullable = false)
    private String name;

    private String description;
    private Double pricePerDay;
    private String imageUrl;

    @Builder.Default
    private boolean isAvailable = true;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @JsonIgnore
    @OneToMany(mappedBy = "machinery")
    private List<Booking> bookings;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }
}
