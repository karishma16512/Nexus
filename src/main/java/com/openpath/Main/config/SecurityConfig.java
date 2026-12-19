
package com.openpath.Main.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // Password encryption
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Authentication manager
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    // Security filter chain
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            // Enable CORS
            .cors(Customizer.withDefaults())

            // Stateless JWT authentication
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())

            .authorizeHttpRequests(auth -> auth

                // Public authentication APIs
                .requestMatchers("/api/auth/**").permitAll()

                // Learning resource discovery
                // All four roles can view approved resources
                .requestMatchers(HttpMethod.GET, "/api/resources/**")
                    .hasAnyRole("LEARNER", "CONTRIBUTOR", "REVIEWER", "ADMIN")

                // Contributor submits learning resources
                .requestMatchers(HttpMethod.POST, "/api/resources")
                    .hasRole("CONTRIBUTOR")

                // Reviewer reviews learning resources
                .requestMatchers(HttpMethod.PATCH, "/api/resources/*/review")
                    .hasRole("REVIEWER")

                // Learner bookmarks resources
                .requestMatchers(HttpMethod.POST, "/api/resources/*/bookmarks")
                    .hasRole("LEARNER")

                // Learning path discovery
                .requestMatchers(HttpMethod.GET, "/api/learning-paths/**")
                    .hasAnyRole("LEARNER", "CONTRIBUTOR", "REVIEWER", "ADMIN")

                // Contributor creates learning paths
                .requestMatchers(HttpMethod.POST, "/api/learning-paths")
                    .hasRole("CONTRIBUTOR")

                // Learner enrollment
                .requestMatchers(HttpMethod.POST, "/api/learning-paths/*/enroll")
                    .hasRole("LEARNER")

                // Learner updates progress
                .requestMatchers(HttpMethod.PATCH, "/api/enrollments/**")
                    .hasRole("LEARNER")

                // Reviewer reports
                .requestMatchers("/api/reports/**")
                    .hasRole("REVIEWER")

                // Admin APIs
                .requestMatchers("/api/admin/**")
                    .hasRole("ADMIN")

                .requestMatchers("/api/users/**")
                    .hasRole("ADMIN")
                 .requestMatchers(
                    	    HttpMethod.PATCH,
                    	    "/api/learning-paths/*/publish"
                    	).hasRole("CONTRIBUTOR")
                 .requestMatchers(HttpMethod.GET, "/api/learning-paths")
                 .hasAnyRole("LEARNER", "CONTRIBUTOR", "REVIEWER", "ADMIN")
                // All other APIs require authentication
                .anyRequest().authenticated()
            )

            // Register JWT filter
            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
