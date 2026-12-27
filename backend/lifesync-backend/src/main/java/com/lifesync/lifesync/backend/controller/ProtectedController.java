package com.lifesync.lifesync.backend.controller;

import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/protected")
public class ProtectedController {

    @GetMapping("/test")
    public Map<String, String> testAuthentication(
            Authentication authentication) {

        return Map.of(
            "message", "JWT authentication successful!",
            "email", authentication.getName(),
            "status", "Authenticated"
        );
    }
}