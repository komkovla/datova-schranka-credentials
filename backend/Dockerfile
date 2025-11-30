# Use the official Node.js runtime as base image
FROM node:20-slim

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
# Use npm ci for faster, reliable builds (requires package-lock.json)
# Fallback to npm install if package-lock.json is missing
RUN if [ -f package-lock.json ]; then \
      npm ci --omit=dev; \
    else \
      npm install --omit=dev && npm cache clean --force; \
    fi

# Copy application code
COPY . .

# Expose port (Cloud Run sets PORT automatically)
EXPOSE 8080

# Set PORT environment variable (Cloud Run will override if needed)
ENV PORT=8080

# Start the application
CMD ["node", "src/server.js"]

