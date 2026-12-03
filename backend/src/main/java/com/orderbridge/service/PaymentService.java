package com.orderbridge.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.orderbridge.dto.CheckoutOrderResponse;
import com.orderbridge.dto.OrderRequest;
import com.orderbridge.dto.PaymentVerificationRequest;
import com.orderbridge.model.Order;
import com.orderbridge.model.PaymentStatus;
import com.orderbridge.repository.OrderRepository;
import com.razorpay.Payment;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;

@Service
public class PaymentService {
    private static final String HMAC_SHA256 = "HmacSHA256";

    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final ObjectMapper objectMapper;
    private final String keyId;
    private final String keySecret;
    private final String webhookSecret;

    public PaymentService(
            OrderService orderService,
            OrderRepository orderRepository,
            ObjectMapper objectMapper,
            @Value("${razorpay.key-id:}") String keyId,
            @Value("${razorpay.key-secret:}") String keySecret,
            @Value("${razorpay.webhook-secret:}") String webhookSecret) {
        this.orderService = orderService;
        this.orderRepository = orderRepository;
        this.objectMapper = objectMapper;
        this.keyId = keyId;
        this.keySecret = keySecret;
        this.webhookSecret = webhookSecret;
    }

    @Transactional
    public CheckoutOrderResponse createCheckoutOrder(String username, OrderRequest request) {
        RazorpayClient client = createClient();
        Order order = orderService.createPaymentOrder(username, request);
        long amount = toPaise(order.getTotalAmount());

        try {
            JSONObject payload = new JSONObject();
            payload.put("amount", amount);
            payload.put("currency", "INR");
            payload.put("receipt", "order_" + order.getId());

            com.razorpay.Order razorpayOrder = client.orders.create(payload);
            String razorpayOrderId = razorpayOrder.get("id").toString();
            order.setRazorpayOrderId(razorpayOrderId);
            orderRepository.save(order);
            return new CheckoutOrderResponse(order.getId(), razorpayOrderId, amount, "INR", keyId);
        } catch (RazorpayException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Unable to create Razorpay checkout order", exception);
        }
    }

    @Transactional
    public Order verifyPayment(String username, PaymentVerificationRequest request) {
        Order order = orderRepository.findByIdAndUserUsername(request.getOrderId(), username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        if (order.getRazorpayOrderId() == null
                || !order.getRazorpayOrderId().equals(request.getRazorpayOrderId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Payment order does not match");
        }

        String signedData = order.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();
        if (!isValidSignature(signedData, request.getRazorpaySignature(), keySecret)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid payment signature");
        }

        try {
            Payment payment = createClient().payments.fetch(request.getRazorpayPaymentId());
            if (!order.getRazorpayOrderId().equals(payment.get("order_id").toString())
                    || toPaise(order.getTotalAmount()) != Long.parseLong(payment.get("amount").toString())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Payment details do not match order");
            }
            if ("captured".equals(payment.get("status").toString())) {
                return orderService.markPaymentCaptured(
                        order.getRazorpayOrderId(), request.getRazorpayPaymentId());
            }
            return order;
        } catch (RazorpayException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Unable to verify Razorpay payment", exception);
        }
    }

    @Transactional
    public void handleWebhook(String payload, String signature) {
        if (!isValidSignature(payload, signature, webhookSecret)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid Razorpay webhook signature");
        }
        try {
            JsonNode root = objectMapper.readTree(payload);
            String event = root.path("event").asText();
            if (!"payment.captured".equals(event) && !"payment.failed".equals(event)) {
                return;
            }
            JsonNode payment = root.path("payload").path("payment").path("entity");
            String razorpayOrderId = payment.path("order_id").asText();
            String paymentId = payment.path("id").asText();
            if (razorpayOrderId.isBlank() || paymentId.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Webhook payment details are missing");
            }

            if ("payment.captured".equals(event)) {
                Order order = orderRepository.findByRazorpayOrderId(razorpayOrderId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
                if (toPaise(order.getTotalAmount()) != payment.path("amount").asLong()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Webhook amount does not match order");
                }
                orderService.markPaymentCaptured(razorpayOrderId, paymentId);
            } else if ("payment.failed".equals(event)) {
                orderService.markPaymentFailed(razorpayOrderId);
            }
        } catch (java.io.IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid webhook payload", exception);
        }
    }

    @Transactional(readOnly = true)
    public CheckoutOrderResponse getCheckoutOrder(String username, Long orderId) {
        ensurePaymentKeysConfigured();
        Order order = orderRepository.findByIdAndUserUsername(orderId, username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        if (order.getRazorpayOrderId() == null
                || order.getPaymentStatus() == PaymentStatus.PAID
                || order.getPaymentStatus() == PaymentStatus.NOT_REQUIRED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This order is not awaiting payment");
        }
        return new CheckoutOrderResponse(
                order.getId(), order.getRazorpayOrderId(), toPaise(order.getTotalAmount()), "INR", keyId);
    }

    private RazorpayClient createClient() {
        ensurePaymentKeysConfigured();
        try {
            return new RazorpayClient(keyId, keySecret);
        } catch (RazorpayException exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Unable to initialize Razorpay client", exception);
        }
    }

    private void ensurePaymentKeysConfigured() {
        if (keyId.isBlank() || keySecret.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Razorpay keys are not configured on the backend");
        }
    }

    private long toPaise(BigDecimal amount) {
        try {
            long paise = amount.movePointRight(2).longValueExact();
            if (paise < 1) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Order amount must be positive");
            }
            return paise;
        } catch (ArithmeticException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Order amount cannot be represented in paise", exception);
        }
    }

    private boolean isValidSignature(String data, String signature, String secret) {
        if (secret == null || secret.isBlank() || signature == null || signature.isBlank()) {
            return false;
        }
        try {
            Mac mac = Mac.getInstance(HMAC_SHA256);
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), HMAC_SHA256));
            byte[] expected = HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)))
                    .getBytes(StandardCharsets.US_ASCII);
            return MessageDigest.isEqual(expected, signature.getBytes(StandardCharsets.US_ASCII));
        } catch (java.security.GeneralSecurityException exception) {
            throw new IllegalStateException("HMAC-SHA256 is unavailable", exception);
        }
    }
}
