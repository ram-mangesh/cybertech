	package com.chat.controller;
	
	import com.chat.config.JwtProvider;
	import com.chat.entity.Userdtls;
	import com.chat.request.LoginRequest;
	import com.chat.response.AuthResponse;
	import com.chat.service.Userservice;
	import org.springframework.http.HttpStatus;
	import org.springframework.http.ResponseEntity;
	import org.springframework.security.crypto.password.PasswordEncoder;
	import org.springframework.web.bind.annotation.*;
	
	@RestController
	@RequestMapping("/auth")
	@CrossOrigin
	public class AuthController {
	    
	    private final Userservice userservice;
	    private final JwtProvider jwtProvider;
	    private final PasswordEncoder passwordEncoder;
	    
	    public AuthController(Userservice userservice, JwtProvider jwtProvider, PasswordEncoder passwordEncoder) {
	        this.userservice = userservice;
	        this.jwtProvider = jwtProvider;
	        this.passwordEncoder = passwordEncoder;
	    }
	    
	    @PostMapping("/signup")
	    public ResponseEntity<AuthResponse> signup(@RequestBody Userdtls user) {
	        try {
	            Userdtls newUser = userservice.registerUser(user);
	            String token = jwtProvider.generateToken(newUser.getEmail());
	            AuthResponse authResponse = new AuthResponse(token, "User registered successfully");
	            return ResponseEntity.status(HttpStatus.CREATED).body(authResponse);
	        } catch (Exception e) {
	            AuthResponse authResponse = new AuthResponse(null, "Signup failed: " + e.getMessage());
	            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(authResponse);
	        }
	    }
	    
	    @PostMapping("/login")
	    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest loginRequest) {
	        try {
	            Userdtls user = userservice.findUserByEmail(loginRequest.getEmail());
	            if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
	                AuthResponse authResponse = new AuthResponse(null, "Invalid credentials");
	                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(authResponse);
	            }
	            String token = jwtProvider.generateToken(user.getEmail());
	            AuthResponse authResponse = new AuthResponse(token, "Login successful");
	            return ResponseEntity.ok(authResponse);
	        } catch (Exception e) {
	            AuthResponse authResponse = new AuthResponse(null, "Login failed: " + e.getMessage());
	            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(authResponse);
	        }
	    }
	}
