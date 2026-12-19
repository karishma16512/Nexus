
package com.openpath.Main.dto;

import lombok.Data;

@Data
public class AccessibilityReportResponse {

    private Long totalResources;

    private Long reviewedResources;

    private Long approvedResources;

    private Long pendingResources;

    private Long resourcesWithAccessibilityMetadata;

    private Double metadataCoveragePercentage;
}
