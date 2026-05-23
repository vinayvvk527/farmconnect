package com.farmconnect.controller;

import com.farmconnect.entity.SprayingService;
import com.farmconnect.repository.SprayingServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/spraying")
@RequiredArgsConstructor
public class SprayingController {

    private final SprayingServiceRepository sprayingRepo;

    // GET /api/spraying?crop=rice
    @GetMapping
    public ResponseEntity<List<SprayingService>> list(
            @RequestParam(required = false) String crop) {

        List<SprayingService> result = (crop != null && !crop.isBlank())
            ? sprayingRepo.findAvailableByCrop(crop)
            : sprayingRepo.findAllAvailable();

        return ResponseEntity.ok(result);
    }

    // GET /api/spraying/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable String id) {
        return sprayingRepo.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
}
