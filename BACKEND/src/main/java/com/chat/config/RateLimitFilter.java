package com.chat.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final ConcurrentHashMap<String, long[]> cache = new ConcurrentHashMap<>();
    private static final int MAX = 5;
    private static final long WINDOW_MS = 60_000L;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        if (path.equals("/auth/refresh") || path.equals("/auth/login")) {
            String ip = getIp(request);
            long now = System.currentTimeMillis();

            cache.compute(ip, (k, v) -> {
                if (v == null || now - v[0] > WINDOW_MS) return new long[]{now, 1};
                v[1]++;
                return v;
            });

            long[] bucket = cache.get(ip);
            if (bucket[1] > MAX) {
                response.setStatus(429);
                response.getWriter().write("Rate limit exceeded. Try again in 60 seconds.");
                return;
            }
        }

        chain.doFilter(request, response);
    }

    private String getIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        return xff != null ? xff.split(",")[0].trim() : request.getRemoteAddr();
    }
}
