
package com.openpath.Main.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ProgressRequest {

    @NotBlank(message = "Progress status is required")
    private String status;
}
