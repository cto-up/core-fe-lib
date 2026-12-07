import { describe, expect, it } from "vitest";
import { parseLLMReasoning, stringifyLLMReasoning } from "./configSchemaTypes";

describe("parseLLMReasoning", () => {
  it("reads a value saved before reasoning existed as that model at its default", () => {
    expect(parseLLMReasoning("custom:spark/qwen-flash-next")).toEqual({
      llm: "custom:spark/qwen-flash-next",
      reasoning: "default",
    });
  });

  it("reads the object form", () => {
    expect(
      parseLLMReasoning(
        '{"llm":"custom:spark/qwen-flash-next","reasoning":"off"}'
      )
    ).toEqual({ llm: "custom:spark/qwen-flash-next", reasoning: "off" });
  });

  it("never throws: empty, broken JSON and odd fields fall back", () => {
    expect(parseLLMReasoning(undefined)).toEqual({
      llm: "",
      reasoning: "default",
    });
    expect(parseLLMReasoning("  ")).toEqual({ llm: "", reasoning: "default" });
    expect(parseLLMReasoning("{nope")).toEqual({
      llm: "{nope",
      reasoning: "default",
    });
    expect(parseLLMReasoning('{"llm":3,"reasoning":""}')).toEqual({
      llm: "",
      reasoning: "default",
    });
  });

  it("round-trips through stringifyLLMReasoning", () => {
    const v = { llm: "a/b", reasoning: "high" };
    expect(parseLLMReasoning(stringifyLLMReasoning(v))).toEqual(v);
  });
});
