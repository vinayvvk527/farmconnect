package com.farmconnect.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
@Slf4j
public class OtpService {

    @Value("${app.env}")
    private String appEnv;

    @Value("${app.otp.expiry-minutes}")
    private int expiryMinutes;

    @Value("${app.msg91.auth-key:}")
    private String msg91AuthKey;

    @Value("${app.msg91.template-id:}")
    private String msg91TemplateId;

    // In-memory OTP store (phone → {otp, expiry})
    // In production, replace with Redis
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    private record OtpEntry(String otp, LocalDateTime expiry) {}

    public void sendOtp(String phone) {
        String otp = String.format("%06d", new Random().nextInt(999999));
        otpStore.put(phone, new OtpEntry(otp, LocalDateTime.now().plusMinutes(expiryMinutes)));

        if ("dev".equalsIgnoreCase(appEnv)) {
            // In dev mode — log OTP to console, no SMS sent
            log.info("📱 [DEV MODE] OTP for {}: {}", phone, otp);
        } else {
            sendViaMSG91(phone, otp);
        }
    }

    public boolean verifyOtp(String phone, String otp) {
        OtpEntry entry = otpStore.get(phone);
        if (entry == null) return false;
        if (LocalDateTime.now().isAfter(entry.expiry())) {
            otpStore.remove(phone);
            return false;
        }
        if (!entry.otp().equals(otp)) return false;
        otpStore.remove(phone); // OTP used — remove
        return true;
    }

    private void sendViaMSG91(String phone, String otp) {
        // MSG91 OTP API
        WebClient client = WebClient.create("https://control.msg91.com");
        try {
            client.post()
                .uri("/api/v5/otp?template_id={tid}&mobile={phone}&authkey={key}&otp={otp}",
                        msg91TemplateId, "91" + phone, msg91AuthKey, otp)
                .retrieve()
                .bodyToMono(String.class)
                .subscribe(res -> log.info("MSG91 response: {}", res));
        } catch (Exception e) {
            log.error("Failed to send OTP via MSG91: {}", e.getMessage());
        }
    }
}
