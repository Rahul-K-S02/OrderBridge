package com.orderbridge.service;

import com.orderbridge.model.Order;
import com.orderbridge.model.PaymentStatus;
import com.orderbridge.repository.OrderRepository;
import com.orderbridge.repository.ProductRepository;
import com.orderbridge.repository.UserRepository;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class OrderServicePaymentTest {
    private final OrderRepository orderRepository = mock(OrderRepository.class);
    private final OrderService orderService = new OrderService(
            orderRepository, mock(ProductRepository.class), mock(UserRepository.class));

    @Test
    void capturedPaymentConfirmsOrder() {
        Order order = new Order();
        order.setPaymentStatus(PaymentStatus.CREATED);
        order.setStatus(Order.OrderStatus.PENDING);
        when(orderRepository.findByRazorpayOrderId("order_1")).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Order result = orderService.markPaymentCaptured("order_1", "pay_1");

        assertSame(order, result);
        assertEquals(PaymentStatus.PAID, result.getPaymentStatus());
        assertEquals("pay_1", result.getRazorpayPaymentId());
        assertEquals(Order.OrderStatus.CONFIRMED, result.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void repeatedCaptureDoesNotOverwritePayment() {
        Order order = new Order();
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setRazorpayPaymentId("pay_original");
        when(orderRepository.findByRazorpayOrderId("order_1")).thenReturn(Optional.of(order));

        Order result = orderService.markPaymentCaptured("order_1", "pay_duplicate");

        assertSame(order, result);
        assertEquals("pay_original", result.getRazorpayPaymentId());
        verify(orderRepository, never()).save(any(Order.class));
    }
}
