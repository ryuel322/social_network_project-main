FROM node:18
WORKDIR /app
COPY . .
RUN npm install express dotenv prom-client pg
CMD ["node", "server.js"]