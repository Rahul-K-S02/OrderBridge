package com.orderbridge.controller;

import com.orderbridge.dto.OrderRequest;
import com.orderbridge.model.Order;
import com.orderbridge.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<Order> createOrder(@Valid @RequestBody OrderRequest request, Authentication auth) {
        return ResponseEntity.ok(orderService.createOrder(auth.getName(), request));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Order>> getMyOrders(Authentication auth) {
        return ResponseEntity.ok(orderService.getUserOrders(auth.getName()));
    }

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders(Authentication auth) {
        requireAdmin(auth);
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(@PathVariable Long id,
                                               @RequestParam Order.OrderStatus status,
                                               Authentication auth) {
        requireAdmin(auth);
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }

    private void requireAdmin(Authentication auth) {
        if (auth.getAuthorities().stream().noneMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"))) {
            throw new AccessDeniedException("Administrator access is required");
        }
    }
}
