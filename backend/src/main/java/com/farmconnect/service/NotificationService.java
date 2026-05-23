package com.farmconnect.service;

import com.farmconnect.entity.Notification;
import com.farmconnect.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepo;

    @Value("${app.env}")
    private String appEnv;

    @Value("${app.msg91.auth-key:}")
    private String msg91AuthKey;

    // ── Create in-app notification ───────────────────
    public Notification create(String recipientId, String recipientType,
                               String message, String bookingId) {
        return notificationRepo.save(
            Notification.builder()
                .recipientId(recipientId)
                .recipientType(recipientType)
                .message(message)
                .bookingId(bookingId)
                .build()
        );
    }

    // ── Send SMS ─────────────────────────────────────
    public void sendSms(String phone, String message) {
        if ("dev".equalsIgnoreCase(appEnv)) {
            log.info("📩 [DEV SMS] To +91{}: {}", phone, message);
            return;
        }
        try {
            WebClient.create("https://api.msg91.com")
                .post()
                .uri("/api/v2/sendsms")
                .header("authkey", msg91AuthKey)
                .bodyValue("""
                    {"sender":"FRMCNT","route":"4","country":"91",
                     "sms":[{"message":"%s","to":["%s"]}]}
                    """.formatted(message, phone))
                .retrieve()
                .bodyToMono(String.class)
                .subscribe(r -> log.info("SMS sent: {}", r));
        } catch (Exception e) {
            log.error("SMS failed: {}", e.getMessage());
        }
    }

    // ── Notify both parties on booking confirmation ──
    public void notifyBookingConfirmed(
            String farmerId, String farmerPhone, String farmerName,
            String providerId, String providerPhone,
            String bookingId, String serviceName, String date, double amount) {

        String farmerMsg = "✅ Booking confirmed! %s on %s. Total: ₹%.0f. Booking ID: %s"
                .formatted(serviceName, date, amount, bookingId.substring(0, 8).toUpperCase());

        String providerMsg = "🆕 New booking from %s for %s on %s. ₹%.0f. ID: %s"
                .formatted(farmerName, serviceName, date, amount, bookingId.substring(0, 8).toUpperCase());

        // In-app
        create(farmerId,   "FARMER",   farmerMsg,   bookingId);
        create(providerId, "PROVIDER", providerMsg, bookingId);

        // SMS
        sendSms(farmerPhone,   farmerMsg);
        sendSms(providerPhone, providerMsg);
    }

    // ── Notify provider when farmer registers new booking ──
    public void notifyNewBooking(
            String providerId, String providerPhone,
            String farmerName, String bookingId,
            String serviceName, String date) {

        String msg = "🔔 New booking request from %s for %s on %s. Please check FarmConnect."
                .formatted(farmerName, serviceName, date);

        create(providerId, "PROVIDER", msg, bookingId);
        sendSms(providerPhone, msg);
    }

    // ── Notify provider approved ──────────────────────
    public void notifyProviderApproved(String providerId, String providerPhone, String name) {
        String msg = "🎉 Congratulations %s! Your FarmConnect provider account is approved. Login to add your services."
                .formatted(name);
        create(providerId, "PROVIDER", msg, null);
        sendSms(providerPhone, msg);
    }
}
