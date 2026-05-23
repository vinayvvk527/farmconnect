package com.farmconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "spraying_services")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SprayingService {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "provider_id", nullable = false)
    @JsonIgnoreProperties({"machinery","sprayingServices","bookings","hibernateLazyInitializer"})
    private Provider provider;

    @Column(nullable = false)
    private String name;

    private Double pricePerAcre;
    private String supportedCrops;   // comma-separated
    private String description;

    @Builder.Default
    private boolean isAvailable = true;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @JsonIgnore
    @OneToMany(mappedBy = "sprayingService")
    private List<Booking> bookings;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }

    public List<String> getCropList() {
        if (supportedCrops == null || supportedCrops.isBlank()) return List.of();
        return List.of(supportedCrops.split(","));
    }

    public void setCropList(List<String> crops) {
        this.supportedCrops = String.join(",", crops);
    }
}
