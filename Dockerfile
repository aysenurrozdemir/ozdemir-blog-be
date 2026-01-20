FROM node:18-alpine

WORKDIR /app

# Package dosyalarını kopyala
COPY package*.json ./

# Dependencies yükle
RUN npm install --production

# Uygulama dosyalarını kopyala
COPY . .

# Database klasörünü oluştur
RUN mkdir -p database

EXPOSE 5000

CMD ["npm", "start"]

