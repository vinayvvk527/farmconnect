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

    private void seedAdmin() {
        if (adminRepo.existsByPhone("9000000000")) return;
        adminRepo.save(Admin.builder()
            .phone("9000000000")
            .passwordHash(passwordEncoder.encode("Admin@123"))
            .name("FarmConnect Admin")
            .build());
        log.info("🔑 Admin seeded → phone: 9000000000 | password: Admin@123");
    }

    private void seedProviders() {
        // ── Guard: skip if already seeded ──
        if (providerRepo.existsByPhone("9111111111")) {
            log.info("✅ Providers already seeded — skipping.");
            return;
        }

        // ──────────────────────────────────────────────────────────
        // ANDHRA PRADESH — Nandyal region
        // ──────────────────────────────────────────────────────────
        Provider ramu = providerRepo.save(Provider.builder()
            .phone("9111111111").name("Ramu Machinery Services")
            .village("Nandyal").district("Nandyal")
            .latitude(15.4786).longitude(78.4875)
            .serviceTypes("MACHINERY")
            .description("Trusted farm machinery hire — 10+ years experience. Available 7 days a week.")
            .status(Provider.Status.APPROVED).build());

        machineryRepo.save(m(ramu, Machinery.Type.TRACTOR,   "Mahindra 575 DI Tractor",       "47 HP tractor for ploughing, field prep. 4 acres/day.", 1500));
        machineryRepo.save(m(ramu, Machinery.Type.TILLER,    "Rotavator / Power Tiller",       "Soil tilling & seedbed prep. 4–5 acres/day.", 800));
        machineryRepo.save(m(ramu, Machinery.Type.HARVESTER, "John Deere W50 Combine",         "High-capacity harvester — paddy & wheat. 8 acres/day.", 3500));

        // ──────────────────────────────────────────────────────────
        // Kurnool — 35 km from Nandyal
        // ──────────────────────────────────────────────────────────
        Provider krishna = providerRepo.save(Provider.builder()
            .phone("9222222222").name("Krishna Agri Equipment")
            .village("Kurnool").district("Kurnool")
            .latitude(15.8281).longitude(78.0373)
            .serviceTypes("MACHINERY")
            .description("Affordable machinery rental for small and medium farmers. Same-day booking available.")
            .status(Provider.Status.APPROVED).build());

        machineryRepo.save(m(krishna, Machinery.Type.TRACTOR,   "Eicher 380 Mini Tractor",      "Compact 38 HP, perfect for small farms and narrow fields.", 1200));
        machineryRepo.save(m(krishna, Machinery.Type.TILLER,    "VST Shakti Power Tiller",      "Lightweight, great for small farms and vegetable gardens.", 600));
        machineryRepo.save(m(krishna, Machinery.Type.HARVESTER, "Kubota DC-68G Harvester",      "Compact harvester — rice, wheat, maize. Fits in small fields.", 2800));

        // ──────────────────────────────────────────────────────────
        // Ongole (Prakasam) — spraying
        // ──────────────────────────────────────────────────────────
        Provider lakshmi = providerRepo.save(Provider.builder()
            .phone("9333333333").name("Lakshmi Agri Spraying")
            .village("Ongole").district("Prakasam")
            .latitude(15.5057).longitude(80.0499)
            .serviceTypes("SPRAYING")
            .description("Professional crop spraying — drone & power sprayers. Trained operators, quality equipment.")
            .status(Provider.Status.APPROVED).build());

        sprayingRepo.save(s(lakshmi, "Drone Spraying Service",          "Modern drone — 8–10 acres/day. Even coverage, minimal chemical waste.", 300, "rice,cotton,sugarcane,maize,chilli"));
        sprayingRepo.save(s(lakshmi, "Power Sprayer Service",           "Engine-powered backpack — 3–4 acres/day. All crops.", 200, "rice,cotton,sugarcane,maize,groundnut,chilli,tomato,wheat"));
        sprayingRepo.save(s(lakshmi, "Boom Sprayer (Tractor Mounted)",  "Wide boom — 15+ acres/day. Best for large open fields.", 150, "cotton,sugarcane,maize,groundnut"));

        // ──────────────────────────────────────────────────────────
        // Guntur — large farming district
        // ──────────────────────────────────────────────────────────
        Provider guntur1 = providerRepo.save(Provider.builder()
            .phone("9444444444").name("Guntur Agro Machinery")
            .village("Guntur").district("Guntur")
            .latitude(16.3067).longitude(80.4365)
            .serviceTypes("MACHINERY,SPRAYING")
            .description("Full-service agri solutions — machinery + spraying. 15 years serving Guntur farmers.")
            .status(Provider.Status.APPROVED).build());

        machineryRepo.save(m(guntur1, Machinery.Type.TRACTOR,   "Sonalika DI 750 III Tractor",  "75 HP heavy tractor for deep ploughing and transport.", 1800));
        machineryRepo.save(m(guntur1, Machinery.Type.HARVESTER, "New Holland TC5.30 Harvester", "Wide-cut harvester for large paddy and wheat fields.", 4000));
        sprayingRepo.save(s(guntur1, "DJI Agras T40 Drone Spray", "Latest DJI T40 drone — 40 litre tank, 40 acres/day. GPS guided.", 350, "rice,cotton,sugarcane,chilli,tomato,maize,wheat"));

        // ──────────────────────────────────────────────────────────
        // Vijayawada — Krishna district
        // ──────────────────────────────────────────────────────────
        Provider vijay1 = providerRepo.save(Provider.builder()
            .phone("9555555555").name("Vijaya Farm Services")
            .village("Vijayawada").district("Krishna")
            .latitude(16.5062).longitude(80.6480)
            .serviceTypes("MACHINERY")
            .description("Modern machinery fleet — serving Krishna district farmers since 2010.")
            .status(Provider.Status.APPROVED).build());

        machineryRepo.save(m(vijay1, Machinery.Type.TRACTOR,   "TAFE 8502 DI 4WD Tractor",    "85 HP 4WD tractor for tough soil conditions.", 2200));
        machineryRepo.save(m(vijay1, Machinery.Type.TILLER,    "Fieldking Rotary Tiller",     "Heavy duty rotary tiller — 6 acres/day.", 900));
        machineryRepo.save(m(vijay1, Machinery.Type.HARVESTER, "Preet 949 Rice Harvester",    "Self-propelled rice harvester, perfect for wet fields.", 3200));

        // ──────────────────────────────────────────────────────────
        // Kadapa — YSR district
        // ──────────────────────────────────────────────────────────
        Provider kadapa = providerRepo.save(Provider.builder()
            .phone("9666666666").name("Kadapa Kisaan Services")
            .village("Kadapa").district("YSR Kadapa")
            .latitude(14.4674).longitude(78.8241)
            .serviceTypes("MACHINERY,SPRAYING")
            .description("Budget-friendly farm services for Rayalaseema farmers.")
            .status(Provider.Status.APPROVED).build());

        machineryRepo.save(m(kadapa, Machinery.Type.TRACTOR,   "Farmtrac 60 Classic Tractor", "60 HP tractor, fuel efficient, good for red soil.", 1600));
        sprayingRepo.save(s(kadapa, "Power Sprayer & Weed Control", "Weedicide + pesticide spraying service. Experienced operators.", 180, "groundnut,cotton,maize,tomato,chilli"));

        // ──────────────────────────────────────────────────────────
        // Tirupati — near Chittoor
        // ──────────────────────────────────────────────────────────
        Provider tirupati = providerRepo.save(Provider.builder()
            .phone("9777777777").name("Sri Venkateswara Agri")
            .village("Tirupati").district("Chittoor")
            .latitude(13.6288).longitude(79.4192)
            .serviceTypes("SPRAYING")
            .description("Drone and manual spraying for Chittoor & Nellore regions.")
            .status(Provider.Status.APPROVED).build());

        sprayingRepo.save(s(tirupati, "Agricultural Drone Spraying", "Precision drone service for mango, tomato, paddy orchards.", 280, "rice,tomato,chilli,wheat,groundnut"));
        sprayingRepo.save(s(tirupati, "Knapsack Sprayer (Manual)",   "Manual knapsack — budget option for small 1–2 acre plots.", 120, "tomato,chilli,groundnut,cotton,wheat"));

        // ──────────────────────────────────────────────────────────
        // Anantapur — dryland farming
        // ──────────────────────────────────────────────────────────
        Provider ananth = providerRepo.save(Provider.builder()
            .phone("9888888888").name("Anantha Agro Tech")
            .village("Anantapur").district("Anantapur")
            .latitude(14.6819).longitude(77.6006)
            .serviceTypes("MACHINERY")
            .description("Dryland farming machinery — specialists in groundnut, sunflower fields.")
            .status(Provider.Status.APPROVED).build());

        machineryRepo.save(m(ananth, Machinery.Type.TRACTOR,   "Mahindra YUVO 575 DI Tractor", "45 HP, ideal for groundnut and sunflower cultivation.", 1400));
        machineryRepo.save(m(ananth, Machinery.Type.HARVESTER, "Groundnut Harvester/Digger",   "Specialized groundnut digger + shaker. 5 acres/day.", 2000));

        log.info("🌾 8 providers and 20+ services seeded across Andhra Pradesh.");
    }

    // ── Helpers ───────────────────────────────────────────────────
    private Machinery m(Provider p, Machinery.Type type, String name, String desc, double price) {
        return Machinery.builder().provider(p).type(type).name(name).description(desc).pricePerDay(price).build();
    }

    private SprayingService s(Provider p, String name, String desc, double price, String crops) {
        return SprayingService.builder().provider(p).name(name).description(desc).pricePerAcre(price).supportedCrops(crops).build();
    }
}
