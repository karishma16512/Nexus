
package com.openpath.Main.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.Map;

@Data
public class ResourceRequest {

    private String id;

    @NotBlank(message = "Title is required")
    @Size(max = 255)
    private String title;

    private String description;

    private String topic;

    private String subject;

    @NotBlank(message = "Language is required")
    private String language;

    @NotBlank(message = "Level is required")
    private String level;

    @NotBlank(message = "Format is required")
    private String format;

    @Pattern(
        regexp = "^(https?://.*)?$",
        message = "URL must start with http:// or https://"
    )
    private String url;

    private String source;

    private String r2ObjectKey;

    private String mimeType;

    private String checksumSha256;

    private Integer durationMinutes;

    private Double downloadSizeMb;

    private Map<String, Boolean> accessibility;

    private Boolean asDraft;
}
