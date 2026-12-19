package com.openpath.Main.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Locale;

@Service
public class YouTubeApiService {

    private final String apiKey;
    private final String apiBaseUrl;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public YouTubeApiService(
            @Value("${YOUTUBE_API_KEY:${youtube.api.key:}}") String apiKey,
            @Value("${youtube.api.base-url:https://www.googleapis.com/youtube/v3}")
            String apiBaseUrl,
            ObjectMapper objectMapper) {
        this.apiKey = apiKey;
        this.apiBaseUrl = apiBaseUrl.replaceAll("/+$", "");
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    public VideoMetadata getPublicVideo(String url) {
        String videoId = extractVideoId(url);
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("YouTube API key is not configured");
        }

        String requestUrl = apiBaseUrl + "/videos?part=snippet,contentDetails,status&id="
                + encode(videoId) + "&key=" + encode(apiKey);
        HttpRequest request = HttpRequest.newBuilder(URI.create(requestUrl))
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();
        HttpResponse<String> response;
        try {
            response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("YouTube metadata request was interrupted", exception);
        } catch (IOException exception) {
            throw new IllegalStateException("Could not reach the YouTube Data API", exception);
        }
        if (response.statusCode() != 200) {
            throw new IllegalStateException(
                    "YouTube Data API returned HTTP " + response.statusCode());
        }

        JsonNode item = parseFirstItem(response.body());
        String privacyStatus = item.path("status").path("privacyStatus").asString("");
        if (!"public".equalsIgnoreCase(privacyStatus)) {
            throw new IllegalArgumentException("Only public YouTube videos can be submitted");
        }

        JsonNode snippet = item.path("snippet");
        JsonNode thumbnails = snippet.path("thumbnails");
        String thumbnailUrl = firstThumbnail(
                thumbnails.path("maxres"),
                thumbnails.path("high"),
                thumbnails.path("medium"),
                thumbnails.path("default"));
        String duration = item.path("contentDetails").path("duration").asString("");
        return new VideoMetadata(
                videoId,
                snippet.path("title").asString(""),
                snippet.path("description").asString(""),
                thumbnailUrl,
                durationInMinutes(duration));
    }

    public static String extractVideoId(String url) {
        if (url == null || url.isBlank()) {
            throw new IllegalArgumentException("A YouTube video URL is required");
        }
        URI uri;
        try {
            uri = URI.create(url);
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Invalid YouTube video URL", exception);
        }
        if (!"https".equalsIgnoreCase(uri.getScheme())) {
            throw new IllegalArgumentException("YouTube video URLs must use HTTPS");
        }

        String host = uri.getHost() == null
                ? ""
                : uri.getHost().toLowerCase(Locale.ROOT).replaceFirst("^www\\.", "");
        String videoId = null;
        if ("youtu.be".equals(host)) {
            videoId = uri.getPath().replaceFirst("^/", "").split("/")[0];
        } else if ("youtube.com".equals(host)
                || "m.youtube.com".equals(host)
                || "youtube-nocookie.com".equals(host)) {
            if ("/watch".equals(uri.getPath())) {
                videoId = queryParameter(uri.getRawQuery(), "v");
            } else {
                String[] parts = uri.getPath().split("/");
                if (parts.length == 3
                        && ("embed".equals(parts[1]) || "shorts".equals(parts[1]))) {
                    videoId = parts[2];
                }
            }
        }
        if (videoId == null || !videoId.matches("[A-Za-z0-9_-]{11}")) {
            throw new IllegalArgumentException("Invalid YouTube video URL");
        }
        return videoId;
    }

    private JsonNode parseFirstItem(String body) {
        try {
            JsonNode items = objectMapper.readTree(body).path("items");
            if (!items.isArray() || items.isEmpty()) {
                throw new IllegalArgumentException("YouTube video was not found or is unavailable");
            }
            return items.get(0);
        } catch (JacksonException exception) {
            throw new IllegalStateException("YouTube returned invalid metadata", exception);
        }
    }

    private String firstThumbnail(JsonNode... thumbnails) {
        for (JsonNode thumbnail : thumbnails) {
            String url = thumbnail.path("url").asString("");
            if (!url.isBlank()) {
                return url;
            }
        }
        return "";
    }

    private int durationInMinutes(String isoDuration) {
        try {
            long seconds = Duration.parse(isoDuration).getSeconds();
            if (seconds <= 0) {
                throw new IllegalArgumentException("YouTube video has no playable duration");
            }
            return Math.toIntExact((seconds + 59) / 60);
        } catch (ArithmeticException | java.time.format.DateTimeParseException exception) {
            throw new IllegalStateException("YouTube returned an invalid video duration", exception);
        }
    }

    private static String queryParameter(String query, String parameterName) {
        if (query == null) {
            return null;
        }
        for (String part : query.split("&")) {
            String[] pair = part.split("=", 2);
            if (pair.length == 2 && parameterName.equals(pair[0])) {
                return pair[1];
            }
        }
        return null;
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    public record VideoMetadata(
            String videoId,
            String title,
            String description,
            String thumbnailUrl,
            int durationMinutes) {
    }
}
