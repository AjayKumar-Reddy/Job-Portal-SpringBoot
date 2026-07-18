FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY user-service/target/user-service-0.0.1-SNAPSHOT.jar app.jar
RUN mkdir -p /app/uploads/resumes
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
