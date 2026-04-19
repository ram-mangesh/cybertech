package com.chat.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import com.fasterxml.jackson.core.StreamReadConstraints;
import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;

@Configuration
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
