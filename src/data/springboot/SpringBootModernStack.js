const springBootModernStack = {
  id: 'spring-boot-modern-stack',
  title: 'Spring Boot 3.x & Spring Framework 6 — Modern Stack',
  description:
    'Java 17+, Jakarta EE, Spring Boot 3.4+, Spring Framework 6, Hibernate 6, and what changed from Spring Boot 2 / javax',
  content: `
# Spring Boot 3.x & Spring Framework 6 — What to Use in 2026

New backend projects should standardize on **Spring Boot 3.x** on top of **Spring Framework 6.x**, with **Java 17 minimum** ( **21** or **25 LTS** recommended) and the **Jakarta EE** namespace (\`jakarta.*\`), not legacy \`javax.*\`.

---

## Version map (2026)

| Layer | Modern line | Legacy (maintenance only) |
|-------|-------------|---------------------------|
| **Java** | **17+** required; **21 / 25 LTS** recommended | Java 8/11 with Spring Boot 2.x |
| **Spring Boot** | **3.4.x** or newer **3.x** from [start.spring.io](https://start.spring.io) | Spring Boot **2.7** (end of OSS support) |
| **Spring Framework** | **6.2+** (pulled in by Boot 3.4+) | Spring **5.3** |
| **Jakarta Servlet / JPA** | \`jakarta.servlet\`, \`jakarta.persistence\` | \`javax.servlet\`, \`javax.persistence\` |
| **JPA / Hibernate** | **Hibernate ORM 6.x** via \`spring-boot-starter-data-jpa\` | Hibernate 5 with Boot 2 |
| **Spring Security** | Security 6.x (lambda DSL, no \`WebSecurityConfigurerAdapter\`) | Old adapter style |

Pick the **latest stable 3.x** on Initializr unless your company pins a specific release.

---

## Maven parent (typical new project)

\`\`\`xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.4</version>
</parent>

<properties>
    <java.version>21</java.version>
</properties>
\`\`\`

Starters stay the same names — only the ecosystem underneath is Jakarta-based:

\`\`\`xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
\`\`\`

---

## Major changes from Spring Boot 2 → 3

1. **Baseline Java 17** — Boot 3 will not run on Java 8/11.
2. **javax → jakarta** — imports in your code and in third-party libs must be Jakarta-compatible.
3. **Spring Framework 6** — native AOT hooks, refined observability, removed deprecated APIs from the 5.x era.
4. **Spring Security 6** — configure with a \`SecurityFilterChain\` \`@Bean\`, not deprecated \`WebSecurityConfigurerAdapter\`.
5. **Hibernate 6** — dialect names (\`MySQLDialect\`), \`jakarta.persistence\`, Session \`persist\` / \`merge\` / \`remove\`. See [Hibernate 6 modern features](/tutorial/hibernate-modern-features).
6. **Property renames** — some Boot 2 properties were renamed or removed; use the [Spring Boot 3 migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide) when upgrading old code.

---

## Servlet and validation imports

| Concern | Spring Boot 3 import |
|---------|----------------------|
| REST / MVC | \`org.springframework.web.bind.annotation.*\` (unchanged package) |
| JPA entities | \`jakarta.persistence.*\` |
| Bean Validation | \`jakarta.validation.constraints.*\` + \`@Valid\` |
| Servlet API (if used) | \`jakarta.servlet.http.*\` |

---

## Spring Framework-only tutorials vs Spring Boot

This site's **[Spring Framework](/spring/spring-introduction)** lessons teach IoC, MVC, and XML/annotation config — concepts that still apply. Some **sample POMs** (for example the classic MVC + JSP project) intentionally show **Spring 5 + javax** for historical context.

**For production-style apps in 2026:** start with **[Spring Boot Introduction](/springboot/spring-boot-introduction)** and **[Project Setup](/springboot/spring-boot-project-setup)** instead of wiring a WAR by hand.

---

## Virtual threads (Java 21+)

With Java 21+, Spring Boot 3.2+ can enable **virtual threads** for servlet stack or \`@Async\` workloads:

\`\`\`properties
spring.threads.virtual.enabled=true
\`\`\`

Requires a **21+** JVM and awareness of pinning/native code limits — enable when profiling shows thread exhaustion, not by default on day one.

---

## Learning path alignment

1. [Core Java — versions](/corejava/java-introduction) (JDK 21/25)
2. [Spring Framework basics](/spring/spring-introduction) (IoC/DI concepts)
3. **This page** — stack expectations
4. [Spring Boot setup](/springboot/spring-boot-project-setup) → [REST API](/springboot/spring-boot-rest-api) → [JPA](/springboot/spring-boot-jpa)
5. [Hibernate 6](/tutorial/hibernate-modern-features) under the hood of JPA

---

## Practice question

**Q:** Why will a Spring Boot 2 tutorial fail if you copy-paste \`javax.persistence.Entity\` into a Boot 3 project?

**Answer:** Boot 3 uses **Jakarta Persistence 3.x**; the entity annotation is \`jakarta.persistence.Entity\`. The \`javax\` types are not on the classpath unless you add unsupported bridges — fix imports and dependencies instead.
`,
  code: `// Spring Boot 3.x — typical entry point + Jakarta validation on a DTO

package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@SpringBootApplication
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}

record CreateUserRequest(
    @NotBlank String name,
    @Email String email
) {}

@RestController
@RequestMapping("/api/users")
class UserController {
    @PostMapping
    String create(@Valid @RequestBody CreateUserRequest request) {
        return "Created: " + request.name();
    }
}`
};

export default springBootModernStack;