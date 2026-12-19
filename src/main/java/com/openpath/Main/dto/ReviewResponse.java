
package com.openpath.Main.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReviewResponse {

    private Integer reviewId;

    private Integer resourceId;

    private Integer reviewerId;

    private String reviewerName;

    private String checklistJson;

    private String decision;

    private String comments;

    private LocalDateTime reviewedAt;
}
