# Rightful ID MCP server. No npm dependencies: Node runs the TypeScript sources
# directly (built-in type stripping, Node 22.18+).
FROM node:24-alpine
ENV NODE_ENV=production NODE_NO_WARNINGS=1
WORKDIR /app
COPY package.json ./
COPY src ./src
USER node
EXPOSE 8080
CMD ["node", "src/server.ts"]
