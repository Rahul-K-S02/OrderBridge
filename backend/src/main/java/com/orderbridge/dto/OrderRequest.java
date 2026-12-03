package com.orderbridge.dto;

import lombok.Data;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.List;

@Data
public class OrderRequest {
    @NotEmpty
    private List<@NotNull @Valid OrderItemRequest> items;

    @Data
    public static class OrderItemRequest {
        @NotNull
        @Positive
        private Long productId;
        @NotNull
        @Positive
        private Integer quantity;
    }
}
