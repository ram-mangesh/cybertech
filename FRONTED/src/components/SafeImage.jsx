import React from 'react';

// A simple utility component to prevent Stored XSS via src-based javascript injection
export function SafeImage({ url, alt = 'image', className = '', fallback = '/default-avatar.png' }) {
    
    const isSafeUrl = (targetUrl) => {
        if (!targetUrl) return false;
        // Strict check: only allow http:// or https://, stopping javascript:, data:, etc.
        return targetUrl.startsWith('http://') || targetUrl.startsWith('https://');
    };

    const src = isSafeUrl(url) ? url : fallback;

    return (
        <img 
            src={src} 
            alt={alt} 
            className={className} 
            loading="lazy"
        />
    );
}

export default SafeImage;
