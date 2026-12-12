import makeSpringAiTopic from './topicHelpers.js';

const topic = makeSpringAiTopic(
  'spring-ai-structured-output',
  'Spring AI Structured Output — JSON and Records',
  'Return typed DTOs from ChatClient instead of parsing free-form text — Spring AI 1.1 pattern.',
  'Stop regex-parsing LLM answers in your service layer',
  'Your portal needs JSON: score, missingSkills[], summary. If you ask for "JSON only" in prose, models still wrap text in markdown. Spring AI can map responses to Java records/classes using structured output converters.',
  [
    'Define a Java record for the API response shape',
    'Use ChatClient.entity(MyDto.class) or equivalent converter',
    'Keep temperature low for structured extraction',
    'Validate the result before returning to the client'
  ],
  {
    title: 'HR portal expects ResumeReviewResponse JSON, not a paragraph',
    body: 'The model fills a typed object; your controller returns it as JSON with Spring MVC. Frontend binds fields without fragile string parsing.',
    checks: [
      'Use low temperature (0.1–0.2)',
      'Limit input size (resume text max chars)',
      'Fallback if conversion fails — do not 500 to user',
      'Never expose raw model JSON with internal fields'
    ]
  },
  [
    { title: 'Define shape', body: 'Java record matching API contract.' },
    { title: 'Prompt', body: 'System + user with clear field definitions.' },
    { title: 'entity()', body: 'ChatClient maps to type.' },
    { title: 'Validate', body: 'Bean Validation on result if needed.' }
  ],
  `
# Spring AI Structured Output

Free-text answers are fine for chat bubbles. **Business APIs** need **predictable JSON** — scores, lists, enums. Spring AI 1.1 + **ChatClient** supports mapping model output to **Java types** (records, POJOs).

Related: [Prompt engineering](/springai/prompt-engineering) · [OpenAI integration](/springai/openai-integration) · [Modern stack](/springai/modern-stack)

---

## Why not manual JSON parsing?

\`\`\`java
// Fragile — breaks when the model adds markdown or extra text
String raw = chatClient.prompt().user(prompt).call().content();
ObjectMapper mapper = new ObjectMapper();
ReviewDto dto = mapper.readValue(raw, ReviewDto.class); // often fails
\`\`\`

Structured output APIs ask the model to conform to a **schema**; Spring AI wires converters so you get a **typed** result.

---

## Response record (API contract)

\`\`\`java
package com.learnstackhub.springai.dto;

import java.util.List;

public record ResumeReviewResponse(
    String targetRole,
    int scoreOutOfTen,
    List<String> missingSkills,
    String summary
) {}
\`\`\`

---

## Service with ChatClient.entity()

\`\`\`java
package com.learnstackhub.springai.resume;

import com.learnstackhub.springai.dto.ResumeReviewResponse;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class ResumeReviewService {

    private final ChatClient chatClient;

    public ResumeReviewService(ChatClient.Builder builder) {
        this.chatClient = builder
            .defaultSystem("""
                You analyze resumes for Java fresher roles.
                Respond using the required structured format only.
                """)
            .build();
    }

    public ResumeReviewResponse review(String resumeText, String targetRole) {
        String userMessage = """
            Target role: %s
            Resume:
            %s
            """.formatted(targetRole, resumeText);

        return chatClient.prompt()
            .user(userMessage)
            .call()
            .entity(ResumeReviewResponse.class);
    }
}
\`\`\`

**Note:** Exact converter behavior depends on Spring AI 1.1.x and the active model provider's structured-output support. If \`.entity()\` is unavailable for a provider, use documented \`BeanOutputConverter\` / JSON schema options in the [official reference](https://docs.spring.io/spring-ai/reference/).

---

## Controller

\`\`\`java
@RestController
@RequestMapping("/api/resume")
public class ResumeReviewController {

    private final ResumeReviewService reviewService;

    public ResumeReviewController(ResumeReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/review")
    public ResumeReviewResponse review(@RequestBody ResumeReviewRequest request) {
        return reviewService.review(request.resumeText(), request.targetRole());
    }

    public record ResumeReviewRequest(String resumeText, String targetRole) {}
}
\`\`\`

---

## Configuration tips

\`\`\`properties
spring.ai.openai.api-key=\${OPENAI_API_KEY}
spring.ai.openai.chat.options.model=gpt-4o-mini
spring.ai.openai.chat.options.temperature=0.15
spring.ai.openai.chat.options.max-tokens=800
\`\`\`

Low **temperature** reduces creative formatting that breaks parsers.

---

## Failure handling

Wrap conversion in try/catch or use optional fallbacks:

- Return \`422 Unprocessable Entity\` if the resume is too long or empty
- Return a friendly message if structured conversion fails — log the raw response **only** in dev

Pair with [Exception handling](/springboot/spring-boot-exception-handling) patterns.

---

## Interview one-liner

> Structured output turns the LLM into a **typed function** — you define the Java shape, Spring AI handles schema-oriented generation instead of brittle string parsing.
`
);

export default topic;