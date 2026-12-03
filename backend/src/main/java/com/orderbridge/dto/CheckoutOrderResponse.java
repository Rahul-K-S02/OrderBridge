package com.orderbridge.dto;

public record CheckoutOrderResponse(
        Long orderId,
        String razorpayOrderId,
        long amount,
        String currency,
        String keyId) {
}
