FROM node:22-alpine
WORKDIR /app
COPY public/ ./public/
COPY server.js commit-worker.js package.json ./
USER node
ENV PORT=8080 PI_MODE=production
EXPOSE 8080
CMD ["node","server.js"]
