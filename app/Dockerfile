## USAR IMAGE BASE
FROM node:22-alpine

USER root
WORKDIR /usr/src/app

## COPIAR ARCHIVOS
COPY package*.json ./ 
RUN npm install --production
COPY . .

EXPOSE 8080
CMD ["node", "./src/app-redis.js"]
