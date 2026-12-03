package com.orderbridge.controller;

import com.orderbridge.dto.CheckoutOrderResponse;
import com.orderbridge.dto.OrderRequest;
import com.orderbridge.dto.PaymentVerificationRequest;
import com.orderbridge.model.Order;
import com.orderbridge.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/orders")
    public ResponseEntity<CheckoutOrderResponse> createCheckoutOrder(
            @Valid @RequestBody OrderRequest request, Authentication authentication) {
        return ResponseEntity.ok(
                paymentService.createCheckoutOrder(authentication.getName(), request));
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<CheckoutOrderResponse> getCheckoutOrder(
            @PathVariable Long orderId, Authentication authentication) {
        return ResponseEntity.ok(
                paymentService.getCheckoutOrder(authentication.getName(), orderId));
    }

    @PostMapping("/verify")
    public ResponseEntity<Order> verifyPayment(
            @Valid @RequestBody PaymentVerificationRequest request, Authentication authentication) {
        return ResponseEntity.ok(paymentService.verifyPayment(authentication.getName(), request));
    }

    @PostMapping("/webhook")
    public ResponseEntity<Void> webhook(
            @RequestBody String payload,
            @RequestHeader("X-Razorpay-Signature") String signature) {
        paymentService.handleWebhook(payload, signature);
        return ResponseEntity.noContent().build();
    }
}
