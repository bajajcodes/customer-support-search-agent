import { z } from "zod";

const supportQueryClassification = z
  .object({
    tag: z
      .enum([
        "transfer-call-debugging",
        "function-type-tool-call-debugging",
        "transport-type-sip-debugging",
        "other",
      ])
      .describe("Matched label tag or 'other' if no match above threshold"),

    score: z
      .number()
      .min(0)
      .max(1)
      .describe(
        "Similarity score between query and selected label (0-1 scale)"
      ),

    reasoning: z
      .string()
      .min(1)
      .describe("Step-by-step explanation of classification decision"),
  })
  .strict()
  .describe(
    "QueryClassification - Classification result for user support query"
  );

const userQueryDataExtractor = z
  .object({
    data: z
      .array(
        z
          .object({
            call_id: z
              .union([z.string(), z.null()])
              .describe("Call identifier"),

            occurrence_timestamp: z
              .union([z.string(), z.number(), z.null()])
              .describe("Timestamp when the issue occurred"),

            expected_response: z
              .union([z.string(), z.null()])
              .describe("Expected system response"),

            actual_response: z
              .union([z.string(), z.null()])
              .describe("Actual system response"),

            reasoning: z
              .string()
              .describe(
                "Reworded query + Step-by-step explanation of extraction logic"
              ),
          })
          .strict()
      )
      .describe("Array of extracted data items"),
  })
  .strict()
  .describe(
    "UserQueryDataExtractor - Object containing array of extracted data from user queries"
  );

const userQueryDebugger = z
  .object({
    message: z
      .string()
      .min(1)
      .max(500)
      .describe(
        "User-facing response generated following writing_key_elements. Either validation failure message, TODO placeholder, or fixed hint message."
      ),
    reasoning: z
      .string()
      .min(1)
      .max(1000)
      .describe(
        "Validation checks performed and decision path. Must show: which fields checked, which present/missing, why decision made."
      ),
  })
  .strict()
  .describe(
    "UserQueryDebugger output containing validation result message and reasoning. Single record validation against tag-specific requirements."
  );

const debugOutputSchema = z
  .object({
    internalReasoning: z
      .string()
      .min(1)
      .describe(
        "Raw paragraph documenting your debugging process: what you understood from user query, " +
          "which debugging rules you applied to the call logs, what you found, and why actual differs from expected."
      ),

    customerResponse: z
      .string()
      .min(1)
      .describe(
        "Plain English explanation for the user: current problem (actual vs expected), " +
          "why it's happening (root causes), and how to fix it (actionable steps)."
      ),
  })
  .strict()
  .describe(
    "Two-part debugging output: internalReasoning documents your analysis process, " +
      "customerResponse explains the issue and solution to the user."
  );

export {
  debugOutputSchema,
  supportQueryClassification,
  userQueryDataExtractor,
  userQueryDebugger,
};
