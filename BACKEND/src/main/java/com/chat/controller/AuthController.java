package com.chat.controller;

import com.chat.config.JwtProvider;
import com.chat.entity.RefreshToken;
import com.chat.entity.Userdtls;
import com.chat.request.LoginRequest;
import com.chat.response.AuthResponse;
import com.chat.service.RefreshTokenService;
import com.chat.service.Userservice;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true")
public class AuthController {

    private final Userservice userservice;
    private final JwtProvider jwtProvider;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenService refreshTokenService;

    public AuthController(Userservice userservice, JwtProvider jwtProvider,
                          PasswordEncoder passwordEncoder, RefreshTokenService refreshTokenService) {
        this.userservice = userservice;
        this.jwtProvider = jwtProvider;
        this.passwordEncoder = passwordEncoder;
        this.refreshTokenService = refreshTokenService;
    }

    private String extractIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        return xff != null ? xff.split(",")[0].trim() : request.getRemoteAddr();
    }

    private ResponseCookie buildRefreshCookie(String tokenId, String secret) {
        String value = tokenId + ":" + secret;
        return ResponseCookie.from("refreshToken", value)
                .httpOnly(true)
                .secure(false)        // Set true in production (HTTPS only)
                .path("/auth")
                .sameSite("Lax")      // Lax allows navigation-triggered GET but blocks cross-site POSTs
                .maxAge(7 * 24 * 60 * 60)
                .build();
    }

    private ResponseCookie clearRefreshCookie() {
        return ResponseCookie.from("refreshToken", "")
                .httpOnly(true).secure(false).path("/auth").sameSite("Lax").maxAge(0).build();
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@RequestBody Userdtls user, HttpServletRequest request) {
        try {
            Userdtls saved = userservice.registerUser(user);
            String accessToken = jwtProvider.generateToken(saved.getEmail(), saved.getRole());
            String[] rt = refreshTokenService.createRefreshToken(saved.getId(), extractIp(request), request.getHeader("User-Agent"));
            return ResponseEntity.status(HttpStatus.CREATED)
                    .header(HttpHeaders.SET_COOKIE, buildRefreshCookie(rt[0], rt[1]).toString())
                    .body(new AuthResponse(accessToken, "Signup successful"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new AuthResponse(null, "Signup failed: " + e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest req, HttpServletRequest request) {
        try {
            Userdtls user = userservice.findUserByEmail(req.getEmail());
            if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new AuthResponse(null, "Invalid credentials"));
            }

            String accessToken = jwtProvider.generateToken(user.getEmail(), user.getRole());

            // Delete any existing session before creating new one (single-session policy)
            refreshTokenService.deleteByUserId(user.getId());
            String[] rt = refreshTokenService.createRefreshToken(user.getId(), extractIp(request), request.getHeader("User-Agent"));

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, buildRefreshCookie(rt[0], rt[1]).toString())
                    .body(new AuthResponse(accessToken, "Login successful"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new AuthResponse(null, "Login failed: " + e.getMessage()));
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(
            @CookieValue(name = "refreshToken", required = false) String compositeToken,
            HttpServletRequest request) {

        if (compositeToken == null || !compositeToken.contains(":")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .header(HttpHeaders.SET_COOKIE, clearRefreshCookie().toString())
                    .body(new AuthResponse(null, "Missing or malformed refresh token"));
        }

        String[] parts = compositeToken.split(":", 2);
        try {
            RefreshToken verified = refreshTokenService.verifyToken(
                    parts[0], parts[1], extractIp(request), request.getHeader("User-Agent"));

            Userdtls user = verified.getUser();

            // Rotate: delete used token row, issue brand new pair
            refreshTokenService.deleteByUserId(user.getId());
            String[] newRt = refreshTokenService.createRefreshToken(user.getId(), extractIp(request), request.getHeader("User-Agent"));

            String newAccess = jwtProvider.generateToken(user.getEmail());

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, buildRefreshCookie(newRt[0], newRt[1]).toString())
                    .body(new AuthResponse(newAccess, "Token refreshed"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .header(HttpHeaders.SET_COOKIE, clearRefreshCookie().toString())
                    .body(new AuthResponse(null, e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logout(@CookieValue(name = "refreshToken", required = false) String compositeToken) {
        if (compositeToken != null && compositeToken.contains(":")) {
            String tokenId = compositeToken.split(":", 2)[0];
            refreshTokenService.findByTokenId(tokenId)
                    .ifPresent(t -> refreshTokenService.deleteByUserId(t.getUser().getId()));
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, clearRefreshCookie().toString())
                .body("Logged out successfully");
    }

    @PostMapping("/logout/all")
    public ResponseEntity<String> logoutAll(@RequestHeader("Authorization") String authHeader) {
        try {
            String email = jwtProvider.getEmailFromToken(authHeader.substring(7));
            Userdtls user = userservice.findUserByEmail(email);
            refreshTokenService.revokeAllSessions(user.getId());
            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, clearRefreshCookie().toString())
                    .body("All sessions terminated");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Logout failed: " + e.getMessage());
        }
    }
}
