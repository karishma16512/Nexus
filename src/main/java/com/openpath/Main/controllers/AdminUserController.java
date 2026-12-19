
package com.openpath.Main.controllers;

import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.User;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final UserRepository userRepository;

    public AdminUserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // VIEW PENDING REVIEWERS
    @GetMapping({"/reviewer-requests", "/reviewers/pending"})
    public ResponseEntity<?> getPendingReviewers() {

        List<User> reviewers =
                userRepository.findByRoleAndAccountStatus(
                        "REVIEWER", "PENDING");

        List<Map<String, Object>> result = reviewers.stream()
                .map(user -> {
                    Map<String, Object> data = new LinkedHashMap<>();
                    data.put("id", user.getUserId());
                    data.put("userId", user.getUserId());
                    data.put("name", user.getName());
                    data.put("email", user.getEmail());
                    data.put("role", user.getRole());
                    data.put("accountStatus", user.getAccountStatus());
                    data.put("approvalStatus", "PENDING");
                    return data;
                })
                .toList();

        return ResponseEntity.ok(result);
    }

    // APPROVE REVIEWER
    @RequestMapping(
            path = {"/reviewer-requests/{userId}/approve", "/reviewers/{userId}/approve"},
            method = {
                    org.springframework.web.bind.annotation.RequestMethod.PATCH,
                    org.springframework.web.bind.annotation.RequestMethod.PUT})
    public ResponseEntity<?> approveReviewer(
            @PathVariable Integer userId) {

        User reviewer = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!"REVIEWER".equals(reviewer.getRole())
                || !"PENDING".equals(reviewer.getAccountStatus())) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "This user is not a pending reviewer"));
        }

        reviewer.setAccountStatus("ACTIVE");
        userRepository.save(reviewer);

        return ResponseEntity.ok(
                Map.of("message", "Reviewer approved successfully"));
    }

    // REJECT REVIEWER
    @RequestMapping(
            path = {"/reviewer-requests/{userId}/reject", "/reviewers/{userId}/reject"},
            method = {
                    org.springframework.web.bind.annotation.RequestMethod.PATCH,
                    org.springframework.web.bind.annotation.RequestMethod.PUT})
    public ResponseEntity<?> rejectReviewer(
            @PathVariable Integer userId) {

        User reviewer = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!"REVIEWER".equals(reviewer.getRole())
                || !"PENDING".equals(reviewer.getAccountStatus())) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "This user is not a pending reviewer"));
        }

        reviewer.setAccountStatus("REJECTED");
        userRepository.save(reviewer);

        return ResponseEntity.ok(
                Map.of("message", "Reviewer rejected"));
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<?> getDashboardSummary() {
        return ResponseEntity.ok(Map.of(
                "totalLearners", userRepository.countByRole("LEARNER"),
                "totalContributors", userRepository.countByRole("CONTRIBUTOR"),
                "totalReviewers", userRepository.countByRole("REVIEWER"),
                "pendingReviewerApprovals",
                userRepository.countByRoleAndAccountStatus("REVIEWER", "PENDING")));
    }
}
