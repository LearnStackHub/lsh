import { briefFromSteps, scaledBriefs } from './helpers';
import type { LevelQuestion } from './types';

/** Spring Boot track — 30 level questions. */
const TOPICS: readonly string[] = [
  '@SpringBootApplication entry class',
  'application.properties server.port',
  'application.yml format comment',
  '@Configuration class',
  '@Bean method definition',
  '@Service stereotype',
  '@Repository stereotype',
  '@Entity class sketch',
  'spring.jpa.hibernate.ddl-auto note',
  'DataSource property comment',
  'Profile-specific properties',
  'Actuator health endpoint note',
  'Logging level property',
  'Banner off property',
  'DevTools restart comment',
  'SpringApplication.run call',
  'CommandLineRunner bean note',
  'ApplicationRunner note',
  '@Value injection comment',
  '@ConfigurationProperties note',
  'Validation starter comment',
  'Security filter chain note',
  'OAuth2 resource server note',
  'Scheduling @EnableScheduling',
  'Cache @EnableCaching comment',
  'Async @EnableAsync comment',
  'Dockerfile layer comment',
  'Test slice @WebMvcTest note',
  'Review Boot layout',
  'Capstone Boot module',
];

const LEVEL_1 = briefFromSteps(
  'Recognize a Spring Boot application entry point.',
  [
    'Keep @SpringBootApplication on the main class.',
    'Reference spring-boot-1 in a comment.',
    'Optionally uncomment SpringApplication.run in main.',
  ],
  'Boot = one main class plus auto-configuration scanning your packages.',
);

export const SPRING_BOOT_QUESTIONS: LevelQuestion[] = scaledBriefs(
  TOPICS,
  (level, topic) => ({
    objective: `Level ${level}: ${topic}.`,
    coreSteps: [
      'Edit the Boot starter file for this level.',
      `Focus: ${topic}.`,
      'Use @SpringBootApplication, @Configuration, @Bean, @Service, @Entity, or properties syntax.',
      `Include spring-boot-${level} in a comment.`,
    ],
    hint: 'Property keys often go in application.properties in real repos.',
  }),
  { 1: LEVEL_1 },
);