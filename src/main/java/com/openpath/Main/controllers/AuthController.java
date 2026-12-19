
package com.openpath.Main.controllers;

import com.openpath.Main.models.User;
import com.openpath.Main.services.AuthService;
import com.openpath.Main.services.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(
            AuthService authService,
            JwtService jwtService) {
        this.authService = authService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request) {

        User user = new User();

        user.setName(request.name());
        user.setEmail(request.email());
        user.setRole(request.role());
        user.setPreferredLanguage(
                request.preferredLanguage() == null
                        ? "en"
                        : request.preferredLanguage()
        );

        User savedUser =
                authService.register(user, request.password());

        Map<String, Object> userData = new LinkedHashMap<>();

        userData.put("id", savedUser.getUserId());
        userData.put("name", savedUser.getName());
        userData.put("email", savedUser.getEmail());
        userData.put("role", savedUser.getRole());
        userData.put("approvalStatus", frontendApprovalStatus(savedUser.getAccountStatus()));

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Registration successful");
        response.put("user", userData);
        response.put("approvalStatus", frontendApprovalStatus(savedUser.getAccountStatus()));

        // Active accounts receive a JWT immediately.
        if ("ACTIVE".equals(savedUser.getAccountStatus())) {
            String token =
                    jwtService.generateToken(savedUser.getEmail());

            response.put("token", token);
        }

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        User user = authService.login(
                request.email(),
                request.password()
        );

        String token =
                jwtService.generateToken(user.getEmail());

        Map<String, Object> userData = new LinkedHashMap<>();

        userData.put("id", user.getUserId());
        userData.put("name", user.getName());
        userData.put("email", user.getEmail());
        userData.put("role", user.getRole());
        userData.put("approvalStatus", frontendApprovalStatus(user.getAccountStatus()));

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Login successful");
        response.put("token", token);
        response.put("user", userData);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword() {
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(Map.of(
                        "message",
                        "Password reset delivery is not configured for this backend"));
    }

    public record RegisterRequest(
            String name,
            String email,
            String password,
            String role,
            String preferredLanguage
    ) {}

    public record LoginRequest(
            String email,
            String password
    ) {}

    private String frontendApprovalStatus(String status) {
        return "ACTIVE".equalsIgnoreCase(status) ? "APPROVED" : status;
    }
}
