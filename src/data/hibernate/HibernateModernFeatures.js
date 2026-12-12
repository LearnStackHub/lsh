const hibernateModernFeatures = {
  id: 'hibernate-modern-features',
  title: 'Hibernate 6.x — Jakarta & Modern Annotations',
  description:
    'What changed in Hibernate 6: Jakarta Persistence 3.x, new type-mapping annotations, encryption with @Convert, and deprecated APIs to avoid',
  content: `
# Hibernate 6.x — Latest Changes You Should Know

Modern Hibernate (6.x) builds on **Jakarta Persistence 3.x** (package \`jakarta.persistence\`). Hibernate 5 tutorials that use \`javax.persistence\`, \`session.save()\`, legacy \`@Type\`, and old dialect names like \`MySQL8Dialect\` are outdated for new projects.

This page summarizes **what is new**, **what replaced older APIs**, and how to handle **field-level encryption** the recommended way.

---

## Version & Dependencies (2024+ baseline)

Use the \`org.hibernate.orm\` coordinates and align JPA with Jakarta:

\`\`\`xml
<properties>
    <hibernate.version>6.4.4.Final</hibernate.version>
</properties>

<dependency>
    <groupId>org.hibernate.orm</groupId>
    <artifactId>hibernate-core</artifactId>
    <version>\${hibernate.version}</version>
</dependency>

<dependency>
    <groupId>jakarta.persistence</groupId>
    <artifactId>jakarta.persistence-api</artifactId>
    <version>3.1.0</version>
</dependency>
\`\`\`

**JDK:** 11 minimum; **17 or 21** recommended.

---

## Jakarta Persistence 3.x (imports)

| Old (Hibernate 5) | Modern (Hibernate 6+) |
|-------------------|-------------------------|
| \`import jakarta.persistence.*\` | \`import jakarta.persistence.*\` |
| Hibernate 5.6 + JPA 2.2 | Hibernate 6.4+ + JPA 3.1 |

Entity annotations (\`@Entity\`, \`@Table\`, \`@Id\`, relationships) are still JPA — only the **namespace** changed.

---

## Session API Changes

Hibernate 6 aligns with the JPA-style persistence API. Prefer these methods:

| Legacy (deprecated / removed) | Use in Hibernate 6+ |
|------------------------------|---------------------|
| \`session.save(entity)\` | \`session.persist(entity)\` |
| \`session.update(entity)\` | \`session.merge(entity)\` |
| \`session.saveOrUpdate(entity)\` | \`session.merge(entity)\` |
| \`session.delete(entity)\` | \`session.remove(entity)\` |

\`get()\` and \`find()\`-style access still work; dirty checking and transactions behave as before.

\`\`\`java
session.beginTransaction();
Customer customer = new Customer("Ada", "ada@example.com");
session.persist(customer);
session.getTransaction().commit();
\`\`\`

---

## Configuration Updates

### Dialect naming

Hibernate 6 simplified dialect class names:

\`\`\`xml
<property name="hibernate.dialect">org.hibernate.dialect.MySQLDialect</property>
<!-- PostgreSQL: org.hibernate.dialect.PostgreSQLDialect -->
\`\`\`

\`MySQLDialect\` and similar version-suffixed classes are **legacy**; use \`MySQLDialect\` for current MySQL Connector/J drivers.

### Schema management

\`hibernate.hbm2ddl.auto\` still works (\`validate\`, \`update\`, \`none\`, etc.). In production, prefer **\`validate\` or \`none\`** plus a migration tool (Flyway, Liquibase).

### Package scanning (annotations)

\`\`\`xml
<property name="hibernate.mapping.packages">com.example.entity</property>
\`\`\`

---

## New & Important Hibernate-Specific Annotations

These live in \`org.hibernate.annotations\` and extend JPA where the standard is not enough.

### Type mapping (replaces many \`@Type\` / \`@TypeDef\` uses)

\`\`\`java
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
public class Product {
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    private Map<String, Object> attributes;

    @JdbcTypeCode(SqlTypes.ARRAY)
    private String[] tags;
}
\`\`\`

- **\`@JdbcTypeCode\`** — maps Java types to JDBC/SQL types (JSON, arrays, enums, etc.).
- **\`@JdbcType\` / \`@JavaType\`** — lower-level customization when you implement Hibernate type descriptors.

Legacy \`@Type(type = "...")\` and \`@TypeDef\` are **deprecated**; new code should use \`@JdbcTypeCode\` or converters.

### Filtering rows (Hibernate 6.3+)

\`\`\`java
import org.hibernate.annotations.SQLRestriction;

@Entity
@SQLRestriction("deleted = false")
public class SoftDeletableUser {
    private boolean deleted;
}
\`\`\`

**\`@SQLRestriction\`** replaces the older **\`@Where\`** annotation on entities (same idea: add a SQL fragment to every query).

### Other commonly used Hibernate annotations

| Annotation | Purpose |
|------------|---------|
| \`@Formula\` | Read-only computed column from SQL expression |
| \`@NaturalId\` | Business key with caching support |
| \`@BatchSize\` | Batch-load collections / entities |
| \`@Fetch(FetchMode.SUBSELECT)\` | Control collection fetching |
| \`@Filter\` / \`@FilterDef\` | Dynamic tenant or security filters |
| \`@Cache\` | Second-level cache region hints |
| \`@ColumnTransformer\` | Custom SQL read/write expressions per column |

---

## Field-Level Encryption (latest recommended pattern)

**There is no built-in \`@Encrypted\` annotation in Hibernate core.** Encryption is a **cross-cutting concern**; the portable, interview-friendly approach is **Jakarta Persistence \`@Convert\`** with an **\`AttributeConverter\`**.

### Why \`@Convert\`?

- Works with any JPA provider (Hibernate, EclipseLink).
- Encrypts in **Java** before JDBC writes; decrypts after reads.
- Keys come from **environment / vault**, not hard-coded in entities.

\`\`\`java
import jakarta.persistence.*;
import jakarta.persistence.Convert;

@Converter
public class AesStringConverter implements AttributeConverter<String, String> {

  private final AesCipher cipher = AesCipher.fromEnv("APP_DATA_KEY");

  @Override
  public String convertToDatabaseColumn(String attribute) {
    if (attribute == null) return null;
    return cipher.encryptToBase64(attribute);
  }

  @Override
  public String convertToEntityAttribute(String dbData) {
    if (dbData == null) return null;
    return cipher.decryptFromBase64(dbData);
  }
}

@Entity
@Table(name = "patients")
public class Patient {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String name;

  @Convert(converter = AesStringConverter.class)
  @Column(name = "ssn_encrypted", length = 512)
  private String ssn; // Plain text in Java; ciphertext in DB
}
\`\`\`

**Auto-apply** the same converter to all strings of a certain type:

\`\`\`java
@Converter(autoApply = true)
public class AesStringConverter implements AttributeConverter<String, String> { /* ... */ }
\`\`\`

### Database-side encryption (\`@ColumnTransformer\`)

Some teams use DB functions (e.g. MySQL \`AES_ENCRYPT\` / \`AES_DECRYPT\`):

\`\`\`java
import org.hibernate.annotations.ColumnTransformer;

@Column(name = "pan_encrypted")
@ColumnTransformer(
    read = "AES_DECRYPT(pan_encrypted, ?)",
    write = "AES_ENCRYPT(?, 'encryption_key')"
)
private String pan;
\`\`\`

**Caveats:** key handling in SQL is awkward, **not portable** across databases, and often weaker than app-layer encryption with proper key management. Prefer \`@Convert\` unless DBAs mandate server-side crypto.

### What not to rely on for new projects

- Deprecated Hibernate \`@Type\` with custom UserType only for simple encryption (use \`AttributeConverter\` instead).
- Storing secrets in \`hibernate.cfg.xml\` or entity annotations.

---

## JSON, UUID, and Java time

Hibernate 6 maps **\`java.time\`** (\`LocalDate\`, \`LocalDateTime\`, \`Instant\`) without \`@Temporal\` (still supported for legacy \`java.util.Date\`).

For JSON columns:

\`\`\`java
@JdbcTypeCode(SqlTypes.JSON)
private Map<String, Object> metadata;
\`\`\`

---

## Quick migration checklist (5 → 6)

1. Replace \`jakarta.persistence\` → \`jakarta.persistence\`.
2. Change Maven artifact to \`org.hibernate.orm:hibernate-core\`.
3. Replace \`session.save\` / \`delete\` / \`saveOrUpdate\` with \`persist\` / \`remove\` / \`merge\`.
4. Update dialects to \`MySQLDialect\`, \`PostgreSQLDialect\`, etc.
5. Replace \`@Type\` with \`@JdbcTypeCode\` or \`@Convert\`.
6. Prefer \`@SQLRestriction\` over \`@Where\` on new code.
7. Use \`@Convert\` for **encryption** and other attribute transformations.

---

## Summary

- **Hibernate 6** = **Jakarta Persistence 3.x** + cleaner type system and stricter deprecation of old Session and \`@Type\` APIs.
- **New mapping power:** \`@JdbcTypeCode\`, \`@SQLRestriction\`, plus existing \`@Formula\`, \`@NaturalId\`, filters, and cache annotations.
- **Encryption:** use **\`@Convert\` + \`AttributeConverter\`** (not a mythical \`@Encrypted\` in core Hibernate).

---

## Test Your Knowledge

Review [Hibernate Mapping](/tutorial/hibernate-mapping) and [Session](/tutorial/hibernate-session), then take the [Hibernate MCQ Exam](/hibernate-mcq).

---

## Practice Question

**Q:** How should you encrypt a \`creditCardNumber\` field in a Hibernate 6 entity?

**Answer:** Map the column as a string (or binary) field and apply \`@Convert(converter = YourEncryptionConverter.class)\` implementing \`AttributeConverter\`. Load encryption keys from secure configuration, never from source code committed to git.
`,
  code: `// Hibernate 6.x — Jakarta imports + encryption converter
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.util.Map;

@Converter
public class AesStringConverter implements AttributeConverter<String, String> {
    @Override
    public String convertToDatabaseColumn(String attribute) {
        if (attribute == null) return null;
        return "ENC:" + attribute; // replace with real AES + Base64 in production
    }

    @Override
    public String convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return dbData.startsWith("ENC:") ? dbData.substring(4) : dbData;
    }
}

@Entity
@Table(name = "accounts")
public class Account {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String holderName;

    @Convert(converter = AesStringConverter.class)
    @Column(name = "pan_encrypted", length = 512)
    private String pan;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    private Map<String, Object> preferences;
}

// Persist with Hibernate 6 Session API
/*
Session session = sessionFactory.openSession();
session.beginTransaction();
session.persist(new Account());
session.getTransaction().commit();
session.close();
*/`
};

export default hibernateModernFeatures;