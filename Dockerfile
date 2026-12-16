# Multi-etapa: build de React, empaquetado del JAR y runtime solo con JRE.
FROM node:22-bookworm-slim AS frontend
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM maven:3.9.9-eclipse-temurin-21 AS backend
WORKDIR /src
COPY backend/pom.xml backend/pom.xml
COPY backend/src backend/src
COPY --from=frontend /src/frontend/dist/ backend/src/main/resources/static/
RUN mvn -f backend/pom.xml -DskipTests package

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
RUN groupadd --system cna && useradd --system --gid cna --home-dir /app cna
COPY --from=backend /src/backend/target/cna-inscripciones.jar /app/app.jar
USER cna
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
