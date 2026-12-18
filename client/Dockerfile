FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3001

# Pokretanje Next.js/React u dev modu
CMD ["npm", "run", "dev"]