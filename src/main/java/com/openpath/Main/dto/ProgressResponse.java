
package com.openpath.Main.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ProgressResponse {

    private Integer progressId;

    private Integer enrollmentId;

    private Integer itemId;

    private String status;

    private LocalDateTime completedAt;
}
