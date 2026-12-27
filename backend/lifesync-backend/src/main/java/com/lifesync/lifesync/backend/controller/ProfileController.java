package com.lifesync.lifesync.backend.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lifesync.lifesync.backend.dto.UserProfileResponse;
import com.lifesync.lifesync.backend.service.UserService;

@RestController
@RequestMapping("/api/users")
public class ProfileController {

    private final UserService userService;

    public ProfileController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public UserProfileResponse getProfile(Authentication authentication) {

        String email = authentication.getName();

        return userService.getUserProfile(email);
    }
}