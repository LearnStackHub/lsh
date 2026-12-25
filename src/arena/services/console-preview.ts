export interface ConsolePreview {
  lines: string[];
  status: 'ok' | 'warn';
  note: string;
}

export function simulateJava(source: string): ConsolePreview {
  const lines: string[] = [];
  const mainOut = source.match(/System\.out\.println\s*\(\s*"([^"]*)"/);
  if (mainOut) lines.push(mainOut[1]);
  const intMatch = source.match(/int\s+(\w+)\s*=\s*(\d+)/g);
  if (intMatch) lines.push(`Variables: ${intMatch.join(', ')}`);
  if (!lines.length) lines.push('(no output detected yet)');
  return { lines, status: /class\s+\w+/.test(source) ? 'ok' : 'warn', note: 'Sandbox parse preview' };
}

export function simulateJdbc(source: string): ConsolePreview {
  const unsafe = /Statement|executeQuery\s*\(\s*"/i.test(source) && /\+/.test(source);
  const param = /PreparedStatement|setString|setInt/i.test(source);
  return {
    lines: param
      ? ['Query: SELECT * FROM players WHERE id = ?', 'Rows: 3', 'status: safe (parameterized)']
      : ['Query preview only', unsafe ? 'status: unsafe string concat detected' : 'status: review SQL carefully'],
    status: param ? 'ok' : 'warn',
    note: param ? 'Parameterized JDBC pattern' : 'Prefer PreparedStatement',
  };
}

export function simulateSpring(source: string): ConsolePreview {
  const hasMapping = /@(Get|Post)Mapping/i.test(source);
  const json = hasMapping ? '{"status":"ok","service":"arena-api"}' : '{"error":"missing mapping"}';
  return {
    lines: [`HTTP 200 ${json}`],
    status: hasMapping ? 'ok' : 'warn',
    note: hasMapping ? 'REST endpoint detected' : 'Add Spring MVC mapping annotations',
  };
}

export function simulateSpringBoot(source: string): ConsolePreview {
  const boot = /@SpringBootApplication/i.test(source);
  const config = /@Configuration|application\.(properties|yml)|@Entity|@Service/i.test(source);
  const lines = boot
    ? ['Spring Boot 3.x — context started', 'Profiles: default', 'Tomcat started on port 8080']
    : config
      ? ['@Configuration bean registered', 'Property binding preview: arena.boot.enabled=true']
      : ['HTTP 200 {"application":"arena-boot","status":"draft"}'];
  return {
    lines,
    status: boot || config ? 'ok' : 'warn',
    note: boot ? 'Boot application entry' : 'Add @SpringBootApplication or Boot config',
  };
}

export function simulateSpringAi(source: string): ConsolePreview {
  const hasAi = /ChatClient|ChatModel|Prompt|UserMessage/i.test(source);
  const hasRoute = /@(Get|Post)Mapping/i.test(source);
  const lines = hasAi
    ? [
        'POST /api/ai/chat',
        'HTTP 200 {"reply":"Spring AI stub — wire ChatClient in a real app.","model":"arena-preview"}',
      ]
    : hasRoute
      ? ['HTTP 200 {"status":"ready","spring-ai":"starter endpoint"}']
      : ['HTTP 503 {"error":"add ChatClient or a mapping annotation"}'];
  return {
    lines,
    status: hasAi || hasRoute ? 'ok' : 'warn',
    note: hasAi ? 'Spring AI types detected' : 'Use ChatClient or expose an /api/ai route',
  };
}