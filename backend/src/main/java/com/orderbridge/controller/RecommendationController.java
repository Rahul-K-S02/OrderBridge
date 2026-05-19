package com.orderbridge.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {
    @Value("${python.service.url:http://localhost:5000}")
    private String pythonServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/{category}")
    public ResponseEntity<?> getRecommendations(@PathVariable String category) {
        try {
            String url = pythonServiceUrl + "/recommendations/" + category;
            ResponseEntity<Object> response = restTemplate.getForEntity(url, Object.class);
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("message", "Recommendation service unavailable", "category", category));
        }
    }

    @PostMapping("/similar")
    public ResponseEntity<?> getSimilarProducts(@RequestBody Map<String, Object> payload) {
        try {
            String url = pythonServiceUrl + "/similar";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);
            ResponseEntity<Object> response = restTemplate.postForEntity(url, entity, Object.class);
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("message", "Recommendation service unavailable"));
        }
    }
}
