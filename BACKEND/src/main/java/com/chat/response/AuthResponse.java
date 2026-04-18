package com.chat.response;

public class AuthResponse {

    private String tokenS;
    private String message;

    // No-args constructor
    public AuthResponse() {
    }

    // All-args constructor
    public AuthResponse(String tokenS, String message) {
        this.tokenS = tokenS;
        this.message = message;
    }

    // Getter for tokenS
    public String getTokenS() {
        return tokenS;
    }

    // Setter for tokenS
    public void setTokenS(String tokenS) {
        this.tokenS = tokenS;
    }

    // Getter for message
    public String getMessage() {
        return message;
    }

    // Setter for message
    public void setMessage(String message) {
        this.message = message;
    }
}