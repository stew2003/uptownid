FROM node:12.7.0

WORKDIR /app

# Install Packages
COPY package*.json .
RUN npm install --only=production

# Specify production environment
ENV NODE_ENV=production

COPY . .

CMD ["npm", "start"]
