import { trace, SpanStatusCode } from "@opentelemetry/api";

const tracer = trace.getTracer("everything-mcp-server", "1.0.0");

export async function withToolSpan<T>(
  toolName: string,
  fn: () => Promise<T>
): Promise<T> {
  return tracer.startActiveSpan(`tools/call ${toolName}`, async (span) => {
    span.setAttribute("mcp.method.name", "tools/call");
    span.setAttribute("gen_ai.tool.name", toolName);
    span.setAttribute("gen_ai.operation.name", "execute_tool");
    try {
      const result = await fn();
      span.end();
      return result;
    } catch (err) {
      const error = err as Error;
      span.recordException(error);
      span.setStatus({ code: SpanStatusCode.ERROR, message: error.message });
      span.setAttribute("error.type", error.constructor.name);
      span.end();
      throw err;
    }
  });
}
