
package com.openpath.Main.dto;

import lombok.Data;
import java.util.List;

@Data
public class LearningPathResponse {

    private Integer pathId;

    private Integer creatorId;

    private String creatorName;

    private String title;

    private String description;

    private String status;

    private List<Integer> resourceIds;
}
