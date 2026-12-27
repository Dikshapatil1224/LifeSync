package com.lifesync.lifesync.backend.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;

import com.lifesync.lifesync.backend.dto.RegisterRequest;
import com.lifesync.lifesync.backend.dto.RegisterResponse;
import com.lifesync.lifesync.backend.dto.LoginRequest;
import com.lifesync.lifesync.backend.dto.LoginResponse;

import com.lifesync.lifesync.backend.entity.User;
import com.lifesync.lifesync.backend.repository.UserRepository;
import com.lifesync.lifesync.backend.security.JwtService;
import com.lifesync.lifesync.backend.dto.UserProfileResponse;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // USER REGISTRATION
    public RegisterResponse registerUser(RegisterRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        User savedUser = userRepository.save(user);

        return new RegisterResponse(
                "Registration successful!",
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail());
    }

    // USER LOGIN
    public LoginResponse loginUser(LoginRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadCredentialsException(
                        "Invalid email or password."));

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new BadCredentialsException(
                    "Invalid email or password.");
        }

        String token = jwtService.generateToken(user);

        return new LoginResponse(
                "Login successful!",
                token,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole());
    }

    // GET LOGGED-IN USER PROFILE
    public UserProfileResponse getUserProfile(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt());
    }
}