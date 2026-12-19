
package com.openpath.Main.dto;

import lombok.Data;

@Data
public class ResourceResponse {

    private Integer resourceId;

    private Integer contributorId;

    private String contributorName;

    private String title;

    private String description;

    private String topic;

    private String language;

    private String level;

    private String format;

    private String url;

    private String source;

    private String r2ObjectKey;

    private String mimeType;

    private String checksumSha256;

    private String status;
}
