package com.orderbridge.repository;

import com.orderbridge.model.Order;
import com.orderbridge.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUser(User user);
    List<Order> findByStatus(Order.OrderStatus status);
    java.util.Optional<Order> findByRazorpayOrderId(String razorpayOrderId);
    java.util.Optional<Order> findByIdAndUserUsername(Long id, String username);
}
