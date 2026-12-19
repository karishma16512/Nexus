
package com.openpath.Main.services;

import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.User;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(User user, String password) {

    	if (userRepository.findByEmail(user.getEmail()).isPresent()) {
    	    throw new IllegalArgumentException(
    	            "Email already registered");
    	}

        String role = user.getRole();

        if (role == null) {
            throw new IllegalArgumentException("Role is required");
        }

        role = role.trim().toUpperCase();

        if (!role.equals("LEARNER")
                && !role.equals("CONTRIBUTOR")
                && !role.equals("REVIEWER")) {

            throw new IllegalArgumentException("Invalid registration role");
        }

        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters");
        }

        user.setRole(role);
        user.setPasswordHash(passwordEncoder.encode(password));

        if (role.equals("REVIEWER")) {
            user.setAccountStatus("PENDING");
        } else {
            user.setAccountStatus("ACTIVE");
        }

        return userRepository.save(user);
    }

    public User login(String email, String password) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid email or password"));

        if (!passwordEncoder.matches(
                password, user.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "Invalid email or password");
        }

        if (!"ACTIVE".equals(user.getAccountStatus())) {
            if ("REJECTED".equalsIgnoreCase(user.getAccountStatus())) {
                throw new IllegalArgumentException(
                        "Your reviewer registration was not approved");
            }
            throw new IllegalArgumentException(
                    "Your account is awaiting administrator approval");
        }

        return user;
    }
}
