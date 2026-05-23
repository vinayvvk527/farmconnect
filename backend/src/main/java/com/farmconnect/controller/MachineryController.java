package com.farmconnect.controller;

import com.farmconnect.entity.Machinery;
import com.farmconnect.repository.MachineryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/machinery")
@RequiredArgsConstructor
public class MachineryController {

    private final MachineryRepository machineryRepository;

    // GET /api/machinery?type=TRACTOR
    @GetMapping
    public ResponseEntity<List<Machinery>> list(
            @RequestParam(required = false) String type) {

        List<Machinery> result = (type != null)
            ? machineryRepository.findAvailableByType(Machinery.Type.valueOf(type.toUpperCase()))
            : machineryRepository.findAllAvailable();

        return ResponseEntity.ok(result);
    }

    // GET /api/machinery/nearby?lat=17.3850&lng=78.4867&radius=20
    @GetMapping("/nearby")
    public ResponseEntity<List<Machinery>> nearby(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "20") double radius) {

        return ResponseEntity.ok(machineryRepository.findNearby(lat, lng, radius));
    }

    // GET /api/machinery/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable String id) {
        return machineryRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
}
