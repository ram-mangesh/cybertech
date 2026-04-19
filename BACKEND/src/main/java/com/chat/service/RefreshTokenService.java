package com.chat.service;

import com.chat.entity.RefreshToken;
import com.chat.repository.RefreshTokenRepository;
import com.chat.repository.Userrepo;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
public class RefreshTokenService {

    private static final long EXPIRY_MS = 604800000L; // 7 days

    private final RefreshTokenRepository repo;
    private final Userrepo userRepo;
    private final PasswordEncoder passwordEncoder;

    public RefreshTokenService(RefreshTokenRepository repo, Userrepo userRepo, PasswordEncoder passwordEncoder) {
        this.repo = repo;
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
    }

    // Returns [tokenId, rawSecret] — rawSecret goes to cookie, hash goes to DB
    @Transactional
    public String[] createRefreshToken(Integer userId, String ip, String userAgent) {
        String tokenId = UUID.randomUUID().toString();
        String rawSecret = UUID.randomUUID().toString();

        RefreshToken token = new RefreshToken();
        token.setUser(userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found")));
        token.setTokenId(tokenId);
        token.setTokenHash(passwordEncoder.encode(rawSecret));
        token.setExpiryDate(Instant.now().plusMillis(EXPIRY_MS));
        token.setIpAddress(ip != null ? ip : "UNKNOWN");
        token.setUserAgent(userAgent != null ? truncate(userAgent, 512) : "UNKNOWN");
        token.setUsed(false);

        repo.save(token);
        return new String[]{tokenId, rawSecret};
    }

    @Transactional
    public RefreshToken verifyToken(String tokenId, String rawSecret, String ip, String userAgent) {
        RefreshToken token = repo.findByTokenId(tokenId)
                .orElseThrow(() -> new RuntimeException("Token not found. Please login again."));

        if (token.isUsed()) {
            // Token reuse detected — revoke ALL sessions for this user (compromise assumed)
            repo.deleteByUser(token.getUser());
            throw new RuntimeException("Token reuse detected. All sessions revoked.");
        }

        if (!passwordEncoder.matches(rawSecret, token.getTokenHash())) {
            throw new RuntimeException("Invalid token secret.");
        }

        if (token.getExpiryDate().isBefore(Instant.now())) {
            repo.delete(token);
            throw new RuntimeException("Token expired. Please login again.");
        }

        String incomingAgent = userAgent != null ? truncate(userAgent, 512) : "UNKNOWN";
        if (!token.getUserAgent().equals(incomingAgent)) {
            throw new RuntimeException("Device mismatch. Please login again.");
        }

        token.setUsed(true);
        repo.save(token);
        return token;
    }

    public Optional<RefreshToken> findByTokenId(String tokenId) {
        return repo.findByTokenId(tokenId);
    }

    @Transactional
    public void deleteByUserId(Integer userId) {
        userRepo.findById(userId).ifPresent(repo::deleteByUser);
    }

    @Transactional
    public void revokeAllSessions(Integer userId) {
        deleteByUserId(userId);
    }

    private String truncate(String value, int maxLength) {
        return value.length() > maxLength ? value.substring(0, maxLength) : value;
    }
}
