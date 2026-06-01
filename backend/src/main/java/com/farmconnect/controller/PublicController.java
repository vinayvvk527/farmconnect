package com.farmconnect.controller;

import com.farmconnect.entity.Machinery;
import com.farmconnect.entity.Provider;
import com.farmconnect.entity.SprayingService;
import com.farmconnect.repository.MachineryRepository;
import com.farmconnect.repository.ProviderRepository;
import com.farmconnect.repository.ReviewRepository;
import com.farmconnect.repository.SprayingServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final ProviderRepository providerRepository;
    private final MachineryRepository machineryRepository;
    private final SprayingServiceRepository sprayingRepository;
    private final ReviewRepository reviewRepository;

    // GET /api/public/providers/{id}
    // Public profile of an APPROVED provider
    @GetMapping("/providers/{id}")
    public ResponseEntity<?> getProviderProfile(@PathVariable String id) {
        Provider provider = providerRepository.findById(id)
            .filter(p -> p.getStatus() == Provider.Status.APPROVED)
            .orElse(null);

        if (provider == null) {
            return ResponseEntity.notFound().build();
        }

        List<Machinery> machinery = machineryRepository.findByProviderAndIsAvailableTrue(provider);
        List<SprayingService> spraying = sprayingRepository.findByProviderAndIsAvailableTrue(provider);
        Double avgRatingObj = reviewRepository.avgRatingByProvider(id);
        double avgRating = avgRatingObj != null ? avgRatingObj : 0.0;
        long totalReviews = reviewRepository.findByProviderId(id).size();

        return ResponseEntity.ok(Map.ofEntries(
            Map.entry("id",           provider.getId()),
            Map.entry("name",         provider.getName()),
            Map.entry("village",      provider.getVillage() != null ? provider.getVillage() : ""),
            Map.entry("district",     provider.getDistrict() != null ? provider.getDistrict() : ""),
            Map.entry("serviceTypes", provider.getServiceTypes() != null ? provider.getServiceTypes() : ""),
            Map.entry("description",  provider.getDescription() != null ? provider.getDescription() : ""),
            Map.entry("phone",        provider.getPhone()),
            Map.entry("machinery",    machinery),
            Map.entry("spraying",     spraying),
            Map.entry("avgRating",    Math.round(avgRating * 10.0) / 10.0),
            Map.entry("totalReviews", totalReviews)
        ));
    }
}
