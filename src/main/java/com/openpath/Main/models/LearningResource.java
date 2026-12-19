
package com.openpath.Main.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "learning_resources")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LearningResource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "resource_id")
    private Integer resourceId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contributor_id")
    private User contributor;

    @Column(name = "title")
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "topic")
    private String topic;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "file_size_bytes")
    private Long fileSizeBytes;

    @Column(name = "low_bandwidth")
    private Boolean lowBandwidth;

    @Column(name = "thumbnail_url")
    private String thumbnailUrl;

    @Column(name = "accessibility_json", columnDefinition = "JSON")
    private String accessibilityJson;

    @Column(name = "language")
    private String language;

    @Column(name = "level")
    private String level;

    @Column(name = "format")
    private String format;

    @Column(name = "url")
    private String url;

    @Column(name = "source")
    private String source;

    @Column(name = "r2_object_key")
    private String r2ObjectKey;

    @Column(name = "mime_type")
    private String mimeType;

    @Column(name = "checksum_sha256")
    private String checksumSha256;

    @Column(name = "status")
    private String status;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) {
            createdAt = now;
        }
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
