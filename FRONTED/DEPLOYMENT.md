# 🚀 InstaClone - Deployment Guide

This guide covers deploying InstaClone to various platforms.

## 📋 Table of Contents
1. [Frontend Deployment](#frontend-deployment)
2. [Backend Deployment](#backend-deployment)
3. [Database Setup](#database-setup)
4. [Environment Configuration](#environment-configuration)
5. [SSL Certificates](#ssl-certificates)
6. [Domain Configuration](#domain-configuration)
7. [Monitoring & Logging](#monitoring--logging)

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

**Pros**: Free tier, auto-deploy from Git, global CDN, serverless

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# For production
vercel --prod
```

**vercel.json Configuration**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "REACT_APP_API_URL": "@react_app_api_url"
  }
}
```

### Option 2: Netlify

**Pros**: Free tier, Git integration, form handling

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

**netlify.toml Configuration**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[dev]
  command = "npm run dev"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Option 3: GitHub Pages

**Pros**: Free, simple, good for static sites

```bash
# Add to package.json
"homepage": "https://yourusername.github.io/instaclone"

# Add deploy scripts
"predeploy": "npm run build",
"deploy": "gh-pages -d dist"

# Install gh-pages
npm install --save-dev gh-pages

# Deploy
npm run deploy
```

### Option 4: AWS S3 + CloudFront

**Pros**: Scalable, CDN included, pay-per-use

```bash
# Build
npm run build

# Create S3 bucket
aws s3 mb s3://instaclone-frontend

# Upload files
aws s3 sync dist/ s3://instaclone-frontend

# Create CloudFront distribution
# Console → CloudFront → Create distribution
# Origin: S3 bucket
# Default root object: index.html
# Viewer protocol policy: Redirect HTTP to HTTPS
```

### Option 5: Docker + Nginx

**Dockerfile**
```dockerfile
# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**nginx.conf**
```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }
}
```

**Deploy Docker**
```bash
# Build image
docker build -t instaclone-frontend .

# Run container
docker run -d -p 80:80 instaclone-frontend

# Push to registry
docker push yourusername/instaclone-frontend:latest
```

---

## Backend Deployment

### Option 1: Heroku (Easy)

**Pros**: Git push to deploy, free tier available

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create instaclone-api

# Add MySQL add-on
heroku addons:create cleardb:ignite

# Deploy
git push heroku main

# Check logs
heroku logs --tail
```

**Procfile**
```
web: java -Dserver.port=$PORT $JAVA_OPTS -jar target/app.jar
```

### Option 2: AWS EC2

**Pros**: Full control, scalable, reasonable pricing

```bash
# 1. Create EC2 instance
# Ubuntu 22.04, t3.small (2GB RAM)
# Security group: Allow 8080, 22

# 2. SSH into instance
ssh -i key.pem ubuntu@your-ip

# 3. Install Java
sudo apt update
sudo apt install openjdk-17-jdk maven

# 4. Clone repository
git clone https://github.com/yourusername/instaclone.git
cd instaclone/backend

# 5. Build
mvn clean package -DskipTests

# 6. Run
java -jar target/app.jar &

# 7. Setup systemd service
sudo nano /etc/systemd/system/instaclone.service
```

**instaclone.service**
```ini
[Unit]
Description=InstaClone Backend
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/instaclone/backend
ExecStart=/usr/bin/java -jar target/app.jar
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

```bash
# Enable service
sudo systemctl enable instaclone
sudo systemctl start instaclone
```

### Option 3: Google Cloud Run

**Pros**: Serverless, auto-scaling, pay-per-use

```bash
# Authenticate
gcloud auth login

# Create Docker image
docker build -t instaclone-backend .

# Tag image
docker tag instaclone-backend gcr.io/PROJECT_ID/instaclone-backend

# Push to Container Registry
docker push gcr.io/PROJECT_ID/instaclone-backend

# Deploy to Cloud Run
gcloud run deploy instaclone-backend \
  --image gcr.io/PROJECT_ID/instaclone-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars SPRING_DATASOURCE_URL="..." \
  --set-env-vars SPRING_DATASOURCE_USERNAME="..."
```

### Option 4: Docker Compose

**docker-compose.yml**
```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: root123
      MYSQL_DATABASE: instagram_clone
      MYSQL_USER: instagram_user
      MYSQL_PASSWORD: password123
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/instagram_clone
      SPRING_DATASOURCE_USERNAME: instagram_user
      SPRING_DATASOURCE_PASSWORD: password123
    depends_on:
      - mysql

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    environment:
      REACT_APP_API_URL: http://localhost:8080
    depends_on:
      - backend

volumes:
  mysql_data:
```

**Deploy**
```bash
docker-compose up -d
```

---

## Database Setup

### Production Database

**Create Database**
```sql
CREATE DATABASE instagram_clone_prod;
CREATE USER 'prod_user'@'%' IDENTIFIED BY 'StrongPassword123!@#';
GRANT ALL PRIVILEGES ON instagram_clone_prod.* TO 'prod_user'@'%';
FLUSH PRIVILEGES;
```

**Backup Database**
```bash
# Dump database
mysqldump -u prod_user -p instagram_clone_prod > backup.sql

# Compress
gzip backup.sql

# Restore
gunzip backup.sql.gz
mysql -u prod_user -p instagram_clone_prod < backup.sql
```

**Database Replication (Optional)**
```sql
-- Master configuration
CHANGE MASTER TO
  MASTER_HOST = 'slave-host',
  MASTER_USER = 'repl_user',
  MASTER_PASSWORD = 'password',
  MASTER_LOG_FILE = 'mysql-bin.000001',
  MASTER_LOG_POS = 154;

START SLAVE;
```

---

## Environment Configuration

### Frontend (.env.production)
```env
REACT_APP_API_URL=https://api.instaclone.com
REACT_APP_APP_NAME=InstaClone
REACT_APP_VERSION=1.0.0
REACT_APP_ENVIRONMENT=production
```

### Backend (application-prod.properties)
```properties
# Database
spring.datasource.url=jdbc:mysql://prod-db-host:3306/instagram_clone_prod
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=validate

# JWT
jwt.secret=${JWT_SECRET}
jwt.expiration=86400000

# Server
server.port=8080
server.servlet.context-path=/
server.compression.enabled=true

# Logging
logging.level.root=WARN
logging.level.com.chat=INFO

# File upload
spring.servlet.multipart.max-file-size=50MB
spring.servlet.multipart.max-request-size=50MB

# Cache
spring.cache.type=redis
spring.redis.host=${REDIS_HOST}
spring.redis.port=${REDIS_PORT}
```

---

## SSL Certificates

### Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d instaclone.com -d www.instaclone.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Configure Nginx with SSL

```nginx
server {
    listen 443 ssl http2;
    server_name instaclone.com www.instaclone.com;

    ssl_certificate /etc/letsencrypt/live/instaclone.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/instaclone.com/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://localhost:3000;
    }

    location /api {
        proxy_pass http://localhost:8080;
    }
}

server {
    listen 80;
    server_name instaclone.com www.instaclone.com;
    return 301 https://$server_name$request_uri;
}
```

---

## Domain Configuration

### DNS Records

**For Vercel/Netlify**
```
CNAME: www.instaclone.com → your-domain.vercel.app
A Record: instaclone.com → your-vercel-ip
```

**For AWS S3**
```
ALIAS: instaclone.com → your-cloudfront-domain.cloudfront.net
CNAME: www.instaclone.com → instaclone.com
```

**For Self-Hosted**
```
A Record: instaclone.com → your-server-ip
CNAME: www.instaclone.com → instaclone.com
MX Record: mail.instaclone.com (if needed)
```

---

## Monitoring & Logging

### Frontend Monitoring

**Sentry Setup**
```bash
npm install @sentry/react @sentry/tracing

# Initialize in main.jsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://...@sentry.io/...",
  environment: "production",
  tracesSampleRate: 1.0,
});
```

### Backend Monitoring

**Spring Boot Actuator**
```properties
management.endpoints.web.exposure.include=health,info,metrics
management.endpoint.health.show-details=when-authorized
```

**Prometheus Metrics**
```xml
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>
```

### Logging

**ELK Stack Setup**
```yaml
version: '3'
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
    environment:
      - xpack.security.enabled=false
    ports:
      - "9200:9200"

  logstash:
    image: docker.elastic.co/logstash/logstash:8.0.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf

  kibana:
    image: docker.elastic.co/kibana/kibana:8.0.0
    ports:
      - "5601:5601"
```

---

## Performance Optimization

### Frontend Optimization
```bash
# Enable gzip compression
npm run build  # Vite automatically optimizes

# Analyze bundle size
npm install --save-dev webpack-bundle-analyzer
```

### Backend Optimization
```properties
# Connection pooling
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5

# Caching
spring.cache.type=redis

# Query optimization
spring.jpa.properties.hibernate.jdbc.batch_size=20
spring.jpa.properties.hibernate.order_inserts=true
```

---

## Rollback Procedure

### Frontend Rollback
```bash
# Vercel
vercel rollback

# Netlify
netlify deploy --prod (previous build)

# Manual
git revert commit-hash
git push origin main
```

### Backend Rollback
```bash
# Docker
docker run -d previous-image:tag

# Git
git revert commit-hash
mvn clean package
java -jar target/app.jar
```

---

## Health Checks

### Frontend Health
```javascript
// Add to App.jsx
useEffect(() => {
  const interval = setInterval(async () => {
    try {
      const response = await fetch('/api/health');
      console.log('Health:', response.ok ? 'UP' : 'DOWN');
    } catch (error) {
      console.error('Health check failed:', error);
    }
  }, 30000);
  return () => clearInterval(interval);
}, []);
```

### Backend Health
```java
@GetMapping("/health")
public ResponseEntity<String> health() {
    return ResponseEntity.ok("UP");
}
```

---

**Deployment Complete! 🎉**

Your InstaClone is now live and ready for users!

Last Updated: 2024
