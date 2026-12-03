package com.orderbridge.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "orders")
@Data @NoArgsConstructor @AllArgsConstructor
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne @JoinColumn(name = "user_id", nullable = false) private User user;
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL) private List<OrderItem> items;
    @Column(nullable = false) private BigDecimal totalAmount;
    @Enumerated(EnumType.STRING) private OrderStatus status = OrderStatus.PENDING;
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private PaymentStatus paymentStatus = PaymentStatus.NOT_REQUIRED;
    @Column(unique = true, length = 100) private String razorpayOrderId;
    @Column(length = 100) private String razorpayPaymentId;
    private LocalDateTime createdAt = LocalDateTime.now();
    public enum OrderStatus { PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED }
}
