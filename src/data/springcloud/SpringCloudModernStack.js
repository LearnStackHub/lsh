const springCloudModernStack = {
  id: 'spring-cloud-modern-stack',
  title: 'Spring Cloud 2025 — Modern Stack & Version Map',
  description:
    'Spring Boot 3.4+/3.5 with Spring Cloud 2025.0 release train, Gateway, Config import, Micrometer Tracing, and Jakarta',
  content: `
# Spring Cloud 2025 — Modern Stack (2026)

Spring Cloud is a **release train** of libraries that sit on top of **Spring Boot 3** for microservices: configuration, discovery, gateways, load balancing, resilience, and observability.

Prerequisites: [Spring Boot modern stack](/springboot/spring-boot-modern-stack) · [Core Java versions](/corejava/java-introduction)

---

## Recommended versions

| Component | 2026 baseline |
|-----------|----------------|
| **Java** | **17** minimum; **21** recommended |
| **Spring Boot** | **3.4.x** or **3.5.x** (\`spring-boot-starter-parent\`) |
| **Spring Cloud BOM** | **2025.0.x** (\`spring-cloud-dependencies\`) |
| **Jakarta** | Servlet, JPA, validation — no \`javax.*\` on Boot 3 |
| **Tracing** | **Micrometer Tracing** + Zipkin/OTLP — not Spring Cloud Sleuth |

Check [spring.io/projects/spring-cloud](https://spring.io/projects/spring-cloud) for the BOM that matches your Boot version (compatibility matrix).

---

## Parent POM pattern

\`\`\`xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.5</version>
</parent>

<properties>
    <java.version>21</java.version>
    <spring-cloud.version>2025.0.0</spring-cloud.version>
</properties>

<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-dependencies</artifactId>
            <version>\${spring-cloud.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
\`\`\`

---

## Starter map (what changed recently)

| Capability | Modern dependency (2025 train) | Tutorial |
|------------|-------------------------------|----------|
| Config Server | \`spring-cloud-config-server\` | [Config Server](/tutorial/spring-cloud-config-server) |
| Config Client | \`spring-cloud-starter-config\` + \`spring.config.import\` | Same |
| Eureka Server/Client | \`spring-cloud-starter-netflix-eureka-server\` / \`eureka-client\` | [Eureka](/tutorial/spring-cloud-eureka) |
| API Gateway | \`spring-cloud-starter-gateway-server-webflux\` | [Gateway](/tutorial/spring-cloud-api-gateway) |
| Load balancing | \`spring-cloud-starter-loadbalancer\` (replaces Ribbon) | [Load balancing](/tutorial/spring-cloud-load-balancing) |
| Declarative HTTP | \`spring-cloud-starter-openfeign\` | [OpenFeign](/tutorial/spring-cloud-openfeign) |
| Circuit breaker | \`spring-cloud-starter-circuitbreaker-resilience4j\` | [Resilience4j](/tutorial/spring-cloud-resilience4j) |
| Tracing | Micrometer + \`micrometer-tracing-bridge-brave\` / OTLP | [Tracing](/tutorial/spring-cloud-distributed-tracing) |

**Gateway rename:** older guides use \`spring-cloud-starter-gateway\`; the **2025** line uses \`spring-cloud-starter-gateway-server-webflux\` for the reactive gateway (see [full project](/tutorial/spring-cloud-microservices-project)).

**Do not add** \`spring-boot-starter-web\` on the gateway module — it runs on **WebFlux / Netty**.

---

## Config Client — prefer \`spring.config.import\` (not bootstrap)

Legacy pattern: \`spring-cloud-starter-bootstrap\` + \`bootstrap.properties\`.

**Modern (Boot 2.4+ / Boot 3):**

\`\`\`properties
spring.application.name=user-service
spring.config.import=optional:configserver:http://localhost:8888
\`\`\`

Use **optional:** in dev so the app still starts if Config Server is down. Bootstrap starter is only needed for older migration paths.

---

## Observability

| Old | Modern |
|-----|--------|
| Spring Cloud Sleuth | **Micrometer Tracing** |
| Zipkin via Sleuth | Zipkin or **OpenTelemetry** exporters |

See [Distributed Tracing](/tutorial/spring-cloud-distributed-tracing) and [ELK](/tutorial/spring-cloud-elk).

---

## Service discovery in production

- **Eureka** — great for learning and many JVM clusters ([Eureka](/tutorial/spring-cloud-eureka)).
- **Kubernetes** — often use native DNS/services instead of Eureka in K8s.
- **Consul / others** — supported via Spring Cloud ecosystem when required.

Pick one discovery model per environment; do not stack Eureka and K8s DNS without a clear reason.

---

## Security

Spring Boot 3 uses **Spring Security 6** and **\`jakarta.servlet.*\`** filters. Gateway security uses reactive WebFlux security for the gateway app; servlet filters for MVC microservices.

[Spring Cloud Security](/tutorial/spring-cloud-security) · [Boot Security](/springboot/spring-boot-security)

---

## Learning path (this course)

1. **This page** → [Full microservices project](/tutorial/spring-cloud-microservices-project)
2. [Config](/tutorial/spring-cloud-config-server) → [Eureka](/tutorial/spring-cloud-eureka) → [Gateway](/tutorial/spring-cloud-api-gateway)
3. [Feign](/tutorial/spring-cloud-openfeign) + [Resilience4j](/tutorial/spring-cloud-resilience4j)
4. [Tracing](/tutorial/spring-cloud-distributed-tracing) + [ELK](/tutorial/spring-cloud-elk)

---

## Practice question

**Q:** Why must the API Gateway artifact avoid \`spring-boot-starter-web\`?

**Answer:** Spring Cloud Gateway is **reactive (WebFlux/Netty)**. Servlet stack (\`spring-boot-starter-web\`) conflicts with the gateway runtime; use \`spring-cloud-starter-gateway-server-webflux\` instead.
`,
  code: `// Version check — run in any Spring Cloud microservice (Boot 3.4+ / Cloud 2025)
package com.example.cloud;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
public class CloudStackApplication {
    public static void main(String[] args) {
        SpringApplication.run(CloudStackApplication.class, args);
    }

    @RestController
    static class InfoController {
        @GetMapping("/actuator/info/stack")
        StackInfo info() {
            return new StackInfo(
                System.getProperty("java.version"),
                org.springframework.core.SpringVersion.getVersion(),
                "Import spring-cloud-dependencies 2025.0.x in parent pom"
            );
        }
        record StackInfo(String java, String springFramework, String springCloudHint) {}
    }
}`
};

export default springCloudModernStack;