package com.farmconnect.config;

import com.farmconnect.entity.*;
import com.farmconnect.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataLoader implements CommandLineRunner {

    private final AdminRepository adminRepo;
    private final ProviderRepository providerRepo;
    private final MachineryRepository machineryRepo;
    private final SprayingServiceRepository sprayingRepo;
    private final BCryptPasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedAdmin();
        seedProviders();
        log.info("✅ Seed data loaded.");
    }

    // ── Admin ─────────────────────────────────────────
    private void seedAdmin() {
        if (adminRepo.existsByPhone("9000000000")) return;
        adminRepo.save(Admin.builder()
            .phone("9000000000")
            .passwordHash(passwordEncoder.encode("Admin@123"))
            .name("FarmConnect Admin")
            .build());
        log.info("🔑 Admin seeded → phone: 9000000000 | password: Admin@123");
    }

    // ── Providers + Services ──────────────────────────
    private void seedProviders() {
        if (providerRepo.existsByPhone("9111111111")) return;

        // ── Provider 1: Ramu Machinery ──
        Provider ramu = providerRepo.save(Provider.builder()
            .phone("9111111111")
            .name("Ramu Machinery Services")
            .village("Nandyal")
            .district("Nandyal")
            .latitude(15.4786)
            .longitude(78.4875)
            .serviceTypes("MACHINERY")
            .description("Trusted farm machinery hire with 10+ years experience")
            .status(Provider.Status.APPROVED)
            .build());

        machineryRepo.save(Machinery.builder()
            .provider(ramu).type(Machinery.Type.TRACTOR)
            .name("Mahindra 575 DI Tractor")
            .description("Powerful 47 HP tractor, ideal for ploughing and field preparation")
            .pricePerDay(1500.0).build());

        machineryRepo.save(Machinery.builder()
            .provider(ramu).type(Machinery.Type.TILLER)
            .name("Rotavator / Power Tiller")
            .description("Rotavator for soil tilling and seedbed preparation. 4-5 acres per day")
            .pricePerDay(800.0).build());

        machineryRepo.save(Machinery.builder()
            .provider(ramu).type(Machinery.Type.HARVESTER)
            .name("John Deere W50 Combine Harvester")
            .description("High-capacity combine harvester for paddy and wheat. 8 acres per day")
            .pricePerDay(3500.0).build());

        // ── Provider 2: Krishna Agri ──
        Provider krishna = providerRepo.save(Provider.builder()
            .phone("9222222222")
            .name("Krishna Agri Equipment")
            .village("Kurnool")
            .district("Kurnool")
            .latitude(15.8281)
            .longitude(78.0373)
            .serviceTypes("MACHINERY")
            .description("Affordable machinery rental for small and medium farmers")
            .status(Provider.Status.APPROVED)
            .build());

        machineryRepo.save(Machinery.builder()
            .provider(krishna).type(Machinery.Type.TRACTOR)
            .name("Eicher 380 Mini Tractor")
            .description("Compact 38 HP tractor, perfect for small farms and narrow fields")
            .pricePerDay(1200.0).build());

        machineryRepo.save(Machinery.builder()
            .provider(krishna).type(Machinery.Type.TILLER)
            .name("VST Shakti Power Tiller")
            .description("Lightweight power tiller suitable for small farms and vegetable gardens")
            .pricePerDay(600.0).build());

        machineryRepo.save(Machinery.builder()
            .provider(krishna).type(Machinery.Type.HARVESTER)
            .name("Kubota DC-68G Harvester")
            .description("Compact harvester for rice, wheat and maize. Fits in small fields")
            .pricePerDay(2800.0).build());

        // ── Provider 3: Lakshmi Spraying ──
        Provider lakshmi = providerRepo.save(Provider.builder()
            .phone("9333333333")
            .name("Lakshmi Agri Spraying Services")
            .village("Ongole")
            .district("Prakasam")
            .latitude(15.5057)
            .longitude(80.0499)
            .serviceTypes("SPRAYING")
            .description("Professional crop spraying with trained operators and quality equipment")
            .status(Provider.Status.APPROVED)
            .build());

        sprayingRepo.save(SprayingService.builder()
            .provider(lakshmi)
            .name("Drone Spraying Service")
            .description("Modern drone spraying — covers 8-10 acres per day. Even coverage, minimal chemical waste")
            .pricePerAcre(300.0)
            .supportedCrops("rice,cotton,sugarcane,maize,chilli")
            .build());

        sprayingRepo.save(SprayingService.builder()
            .provider(lakshmi)
            .name("Power Sprayer Service")
            .description("Engine-powered backpack sprayer. 3-4 acres per day. Suitable for all crops")
            .pricePerAcre(200.0)
            .supportedCrops("rice,cotton,sugarcane,maize,groundnut,chilli,tomato")
            .build());

        sprayingRepo.save(SprayingService.builder()
            .provider(lakshmi)
            .name("Boom Sprayer (Tractor Mounted)")
            .description("Wide boom sprayer mounted on tractor. Best for large open fields. 15+ acres per day")
            .pricePerAcre(150.0)
            .supportedCrops("cotton,sugarcane,maize,groundnut")
            .build());

        log.info("🌾 3 providers and 9 services seeded.");
    }
}
