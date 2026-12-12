import makeSpringAiTopic from './topicHelpers.js';

const topic = makeSpringAiTopic(
  'spring-ai-ollama',
  'Spring AI with Ollama — Local Models',
  'Run Llama, Mistral, and other models locally for free dev/test — same ChatClient API as OpenAI.',
  'Develop AI features without cloud API bills',
  'OpenAI is great for production demos, but every failed test costs tokens. Ollama runs models on your laptop or CI agent. Spring AI 1.1 switches providers by changing starters and properties — your service code stays almost the same.',
  [
    'Install Ollama and pull a model (e.g. llama3.2)',
    'Add spring-ai-starter-model-ollama and configure spring.ai.ollama.*',
    'Use ChatClient with the same pattern as OpenAI',
    'Use Spring profiles: ollama for dev, openai for prod'
  ],
  {
    title: 'You build features locally; prod still uses Azure OpenAI',
    body: 'Profile \`dev\` points ChatClient at Ollama on localhost:11434. Profile \`prod\` uses OpenAI with the company key. Java service interface is identical.',
    checks: [
      'Ollama running: ollama serve',
      'Model pulled: ollama pull llama3.2',
      'No API key in Git for OpenAI — only in prod profile',
      'Document which model name each environment uses'
    ]
  },
  [
    { title: 'Install Ollama', body: 'Download from ollama.com; pull a model.' },
    { title: 'Add starter', body: 'spring-ai-starter-model-ollama + spring-ai-bom 1.1.x.' },
    { title: 'Properties', body: 'base-url, chat.options.model.' },
    { title: 'ChatClient', body: 'Same Builder injection as OpenAI module.' }
  ],
  `
# Spring AI with Ollama — Local Models

**Ollama** runs open-weight models on your machine. **Spring AI** talks to Ollama over HTTP with the same **ChatClient** style you learned in [OpenAI Integration](/springai/openai-integration).

Stack reference: [Spring AI 1.1 modern stack](/springai/modern-stack) · [Spring Boot 3](/springboot/spring-boot-modern-stack)

---

## When to use Ollama vs OpenAI

| | Ollama (local) | OpenAI (cloud) |
|---|----------------|----------------|
| **Cost** | Free (your hardware) | Per token |
| **Privacy** | Data stays on machine | Sent to provider |
| **Quality / speed** | Depends on GPU/CPU | Strong models, low ops |
| **Best for** | Dev, labs, air-gapped POC | Production, demos to clients |

---

## Step 1 — Install Ollama and pull a model

\`\`\`bash
# After installing Ollama from https://ollama.com
ollama pull llama3.2
ollama serve
\`\`\`

Default API base: \`http://localhost:11434\`

---

## Step 2 — Maven (Spring AI 1.1)

Import \`spring-ai-bom\` (see [modern stack](/springai/modern-stack)), then:

\`\`\`xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
\`\`\`

For OpenAI in another profile, keep **both** starters or use separate Maven profiles — only one \`ChatModel\` bean may be primary unless you qualify beans.

---

## Step 3 — application.properties

\`\`\`properties
spring.application.name=ollama-demo

spring.ai.ollama.base-url=http://localhost:11434
spring.ai.ollama.chat.options.model=llama3.2
spring.ai.ollama.chat.options.temperature=0.3
\`\`\`

No cloud API key required for Ollama.

---

## Step 4 — Service (same ChatClient pattern)

\`\`\`java
package com.learnstackhub.springai.ollama;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class LocalTutorService {

    private final ChatClient chatClient;

    public LocalTutorService(ChatClient.Builder builder) {
        this.chatClient = builder
            .defaultSystem("You are a helpful Core Java tutor. Be concise.")
            .build();
    }

    public String ask(String question) {
        return chatClient.prompt().user(question).call().content();
    }
}
\`\`\`

Spring Boot auto-configures Ollama when the starter is on the classpath and \`spring.ai.ollama.base-url\` is set.

---

## Profiles: dev (Ollama) vs prod (OpenAI)

\`\`\`properties
# application-dev.properties — Ollama
spring.ai.ollama.chat.options.model=llama3.2

# application-prod.properties — OpenAI
spring.ai.openai.api-key=\${OPENAI_API_KEY}
spring.ai.openai.chat.options.model=gpt-4o-mini
\`\`\`

Run locally: \`spring.profiles.active=dev\`

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Connection refused | Start \`ollama serve\` |
| Model not found | \`ollama pull <model>\` |
| Slow responses | Use a smaller model or GPU |
| Out of memory | Reduce model size (e.g. 3B variants) |

---

## Next steps

- Compare latency with [Deployment](/springai/deployment) timeouts
- Add [RAG](/springai/rag) with local embeddings (Ollama embedding models or OpenAI only for index build)
- [Structured output](/springai/structured-output) for JSON tutors
`
);

export default topic;