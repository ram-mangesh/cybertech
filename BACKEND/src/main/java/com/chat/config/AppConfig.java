package com.chat.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import com.fasterxml.jackson.core.StreamReadConstraints;
import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class AppConfig {
    
    @Bean
    public Jackson2ObjectMapperBuilderCustomizer jacksonCustomizer() {
        return builder -> {
            builder.postConfigurer(objectMapper -> {
                objectMapper.getFactory().setStreamReadConstraints(
                    StreamReadConstraints.builder().maxStringLength(1_000_000_000).build()
                );
            });
        };
    }
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtValidator jwtValidator) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/auth/**").permitAll()
                        .requestMatchers("/api/users/profile").permitAll()
                        .requestMatchers("/ws/**").permitAll()
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtValidator, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration corsConfig = new CorsConfiguration();
        corsConfig.setAllowedOrigins(Arrays.asList(
                "http://localhost:3000",
                "http://localhost:5173",
                "http://localhost:8080"
        ));
        corsConfig.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        corsConfig.setAllowedHeaders(Arrays.asList("*"));
        corsConfig.setAllowCredentials(true);
        corsConfig.setMaxAge(3600L);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfig);
        return source;
    }
    
    @Bean
    public CommandLineRunner forceDatabaseUpgrades(DataSource dataSource) {
        return args -> {
            try (Connection conn = dataSource.getConnection();
                 Statement stmt = conn.createStatement()) {
                
                stmt.execute("SET FOREIGN_KEY_CHECKS=0");
                
                String[] queries = {
                    "ALTER TABLE userdtls MODIFY id INT AUTO_INCREMENT",
                    "ALTER TABLE postdtls MODIFY id INT AUTO_INCREMENT",
                    "ALTER TABLE commentdtls MODIFY id INT AUTO_INCREMENT",
                    "ALTER TABLE chatdtls MODIFY id INT AUTO_INCREMENT",
                    "ALTER TABLE messdtls MODIFY id INT AUTO_INCREMENT",
                    "ALTER TABLE reelsdts MODIFY id INT AUTO_INCREMENT",
                    "ALTER TABLE storydtls MODIFY id INT AUTO_INCREMENT",
                    
                    "ALTER TABLE userdtls MODIFY profile_image LONGTEXT",
                    "ALTER TABLE postdtls MODIFY image LONGTEXT",
                    "ALTER TABLE postdtls MODIFY video LONGTEXT",
                    "ALTER TABLE storydtls MODIFY image LONGTEXT",
                    "ALTER TABLE reelsdts MODIFY video LONGTEXT",
                    "ALTER TABLE messdtls MODIFY image LONGTEXT"
                };
                
                for (String q : queries) {
                    try { stmt.execute(q); } catch (Exception ignored) {}
                }
                
                stmt.execute("SET FOREIGN_KEY_CHECKS=1");
                System.out.println(">>> Database upgraded successfully! <<<");
            } catch (Exception e) {
                e.printStackTrace();
            }
        };
    }
}
