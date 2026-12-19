
package com.openpath.Main.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class LearningPathRequest {

    @NotBlank(message = "Learning path title is required")
    @Size(max = 255)
    private String title;

    private String description;

    private List<Integer> resourceIds;
}
