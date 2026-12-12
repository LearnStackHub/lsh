const topic = {
  id: 'spring-ai-modern-stack',
  title: 'Spring AI 1.1 — Versions, Stack, and 2026 Updates',
  description:
    'Spring Boot 3.4+, Spring AI BOM 1.1.x, ChatClient, advisors, MCP, RAG, and provider starters — what changed since 1.0 GA',
  springAiHeadline: 'The version map every Spring AI developer should have in 2026',
  springAiOpener:
    'Spring AI moved fast from milestones to 1.0 GA and into 1.1.x. If your pom still pins an old BOM or Boot 2.x, copy-paste from blog posts will fail. This page is the canonical stack reference for the rest of this course.',
  springAiSummary:
    'Use Spring Boot 3.4+, Java 21, spring-ai-bom 1.1.x, model starters (OpenAI, Ollama, Anthropic, Azure), vector-store starters, MCP, and ChatClient advisors.',
  springAiOutcomes: [
    'Pick compatible Spring Boot and Spring AI BOM versions',
    'Name the correct starter for chat, embeddings, vector store, and MCP',
    'Explain ChatClient vs low-level ChatModel',
    'List post-1.0 features: advisors, tools, structured output, observability'
  ],
  springAiDesk: {
    title: 'Your team standardizes the AI platform for 2026',
    body: 'Architecture wants one BOM, one way to wire secrets, and optional on-prem Ollama for dev. Cloud OpenAI for prod. You document the stack in the wiki — this module is that document.',
    checks: [
      'Parent: spring-boot-starter-parent 3.4.x',
      'Import spring-ai-bom 1.1.x in dependencyManagement',
      'Secrets: ${OPENAI_API_KEY}, never in Git',
      'Dev profile may point ChatClient at Ollama; prod at OpenAI'
    ]
  },
  springAiFlow: [
    { title: 'Boot 3.4 + Java 21', body: 'Same baseline as Spring Boot modern stack.' },
    { title: 'spring-ai-bom', body: 'Aligns all org.springframework.ai artifacts.' },
    { title: 'Model starter', body: 'spring-ai-starter-model-openai | ollama | anthropic | azure-openai' },
    { title: 'ChatClient + advisors', body: 'RAG, logging, memory, safety — composable pipeline.' }
  ],
  content: `
# Spring AI 1.1 — Versions and modern stack (2026)

Spring AI is the Spring ecosystem library for **chat models**, **embeddings**, **vector stores**, **tools**, **RAG**, and **MCP**. It is designed for **Spring Boot 3** and **Java 17+** (teams standardize on **21** or **25 LTS** in 2026).

Prerequisites: [Spring Boot modern stack](/springboot/spring-boot-modern-stack) · [Core Java versions](/corejava/java-introduction)

---

## Recommended versions

| Component | 2026 baseline | Notes |
|-----------|---------------|--------|
| **Java** | **21** (17 minimum) | Boot 3 will not run on Java 8/11 |
| **Spring Boot** | **3.4.x** | From \`spring-boot-starter-parent\` |
| **Spring AI BOM** | **1.1.x** | Import \`spring-ai-bom\`; check [spring.io/projects/spring-ai](https://spring.io/projects/spring-ai) before production |
| **Spring Framework** | **6.2+** (via Boot) | Jakarta throughout |

Always align **Spring AI** with a **current Boot 3.4+** line. Mixing Boot 3.1 with AI 1.1 often causes dependency conflicts.

---

## Maven BOM (copy for new projects)

\`\`\`xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.5</version>
</parent>

<properties>
    <java.version>21</java.version>
    <spring-ai.version>1.1.0</spring-ai.version>
</properties>

<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>\${spring-ai.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
\`\`\`

**Spring Initializr:** at [start.spring.io](https://start.spring.io), choose Boot **3.4.x**, Java **21**, and add **Spring AI** dependencies (OpenAI, Ollama, etc.) — the generator applies the BOM for you.

---

## Starter map (what to add for each feature)

| Feature | Starter (examples) | Tutorial in this course |
|---------|-------------------|-------------------------|
| OpenAI chat / images | \`spring-ai-starter-model-openai\` | [OpenAI Integration](/springai/openai-integration) |
| Local models (dev) | \`spring-ai-starter-model-ollama\` | [Ollama local models](/springai/ollama) |
| Embeddings | same model starter + embedding props | [Embeddings](/springai/embeddings) |
| Vector store | \`spring-ai-starter-vector-store-chroma\` (or pgvector, redis, …) | [Vector DB](/springai/vector-databases) |
| RAG pipeline | vector store + \`QuestionAnswerAdvisor\` | [RAG](/springai/rag) |
| Tools / functions | \`@Tool\` + ChatClient | [Function calling](/springai/function-calling) |
| MCP tools | \`spring-ai-starter-mcp-client\` | [MCP](/springai/mcp) |
| JSON / schema output | ChatClient \`.entity()\` / converters | [Structured output](/springai/structured-output) |

Legacy artifact names from early milestones (\`spring-ai-openai-spring-boot-starter\`) are **replaced** by \`spring-ai-starter-model-*\` in 1.0+.

---

## ChatClient (central API since 1.0 GA)

\`\`\`java
@Service
public class AiChatService {
    private final ChatClient chatClient;

    public AiChatService(ChatClient.Builder builder) {
        this.chatClient = builder
            .defaultSystem("You are a concise Java tutor.")
            .build();
    }

    public String ask(String question) {
        return chatClient.prompt().user(question).call().content();
    }
}
\`\`\`

**Streaming:** \`.stream().content()\` for token-by-token responses (SSE from your controller).

**Advisors:** cross-cutting hooks — e.g. \`SimpleLoggerAdvisor\`, \`QuestionAnswerAdvisor\` (RAG), custom advisors for guardrails.

---

## What changed from Spring AI 0.8 / 1.0 M* → 1.1

1. **GA starters** — stable \`spring-ai-starter-model-*\` naming.
2. **ChatClient** is the default developer API (prefer over ad-hoc \`ChatModel\` calls).
3. **Tool calling** — \`@Tool\` annotation and ChatClient tool registration.
4. **MCP** — first-class Model Context Protocol client/server starters.
5. **Vector stores** — Chroma, PGvector, Redis, Milvus, etc. via dedicated starters.
6. **Observability** — Micrometer / tracing hooks for model latency and token usage (pair with [Actuator](/springboot/spring-boot-actuator)).
7. **Multiple providers** — swap OpenAI ↔ Ollama ↔ Azure with config, not rewrites.

---

## Models worth knowing in 2026

| Provider | Example chat model | Typical use |
|----------|-------------------|-------------|
| OpenAI | \`gpt-4o-mini\`, \`gpt-4o\` | Prod APIs, balanced cost |
| OpenAI embeddings | \`text-embedding-3-small\` | RAG indexing |
| Ollama (local) | \`llama3.2\`, \`mistral\` | Dev/test without cloud spend |
| Azure OpenAI | deployment name in Azure | Enterprise compliance |

Configure via \`spring.ai.openai.*\`, \`spring.ai.ollama.*\`, etc. — see provider docs on [docs.spring.io/spring-ai](https://docs.spring.io/spring-ai/reference/).

---

## Security and cost (non-negotiable)

- API keys in **env / vault** — \`spring.ai.openai.api-key=\${OPENAI_API_KEY}\`
- **Authenticate** AI endpoints (Spring Security) — public endpoints burn budget
- **Validate** prompt size before calling the model
- **Log** latency and token metadata — not full PII prompts

See [Spring AI Security](/springai/security) and [Deployment](/springai/deployment).

---

## Learning path (this course)

1. [Introduction](/springai/introduction) → **this page**
2. [OpenAI Integration](/springai/openai-integration)
3. [Chat models](/springai/chat-models) · [Ollama](/springai/ollama)
4. [RAG](/springai/rag) · [Tools](/springai/function-calling) · [MCP](/springai/mcp)
5. [Real-time projects](/springai/real-time-projects)

---

## Practice question

**Q:** Why import \`spring-ai-bom\` instead of pinning each Spring AI jar version manually?

**Answer:** The BOM keeps chat model clients, vector store modules, and auto-configuration on **compatible versions**, like \`spring-boot-dependencies\` does for Spring Boot.
`,
  code: `// Stack check — run in any Spring Boot 3.4 + Spring AI 1.1 app
package com.example.ai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
public class StackCheckApplication {
    public static void main(String[] args) {
        SpringApplication.run(StackCheckApplication.class, args);
    }

    @RestController
    static class VersionController {
        @GetMapping("/api/ai/stack")
        StackInfo stack() {
            return new StackInfo(
                System.getProperty("java.version"),
                org.springframework.core.SpringVersion.getVersion(),
                "Set spring-ai.version in pom — see Spring AI 1.1 modern stack tutorial"
            );
        }
        record StackInfo(String javaVersion, String springFrameworkVersion, String springAiHint) {}
    }
}`
};

export default topic;