
package com.openpath.Main.controllers;

import com.openpath.Main.models.Enrollment;
import com.openpath.Main.services.EnrollmentService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/learning-paths")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    @PostMapping("/{id}/enroll")
    public ResponseEntity<Enrollment> enroll(
            @PathVariable Integer id,
            @RequestHeader("X-User-Id") Integer learnerId) {

        Enrollment enrollment =
                enrollmentService.enroll(learnerId, id);

        return ResponseEntity.status(HttpStatus.CREATED).body(enrollment);
    }
}
