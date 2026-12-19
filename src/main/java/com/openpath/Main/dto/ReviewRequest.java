
package com.openpath.Main.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ReviewRequest {

    @NotBlank(message = "Checklist JSON is required")
    private String checklistJson;

    @NotBlank(message = "Decision is required")
    private String decision;

    private String comments;
}
