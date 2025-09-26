import { tool } from "ai";
import { z } from "zod";
import {
  getFunctionTypeToolCallLogs,
  getTransferCallLogs,
  getTransportTypeSipDebuggingLogs,
} from "./axiom";
import {
  functionTypeToolCallDebugging,
  transferCallDebugging,
  transportTypeSipDebugging,
} from "./debuggingPrompts";
import { terminalError, terminalInfo, terminalLog } from "./logger";

const fetchCallLogs = tool({
  name: "fetchCallLogs",
  description:
    "Retrieves complete call logs from Axiom for debugging a specific call",
  inputSchema: z
    .object({
      call_id: z
        .string()
        .describe(
          "UUID of the call to retrieve logs for. Must be valid UUID format."
        ),
      tag: z
        .enum([
          "transfer-call-debugging",
          "function-type-tool-call-debugging",
          "transport-type-sip-debugging",
          "other",
        ])
        .describe(
          "Issue classification tag that determines which debugging rules to retrieve."
        ),
    })
    .strict(),
  execute: async ({ call_id, tag }) => {
    terminalLog(
      `Fetching call logs from Axiom for call: ${call_id} with tag: ${tag}`
    );

    try {
      let callLogs;

      switch (tag) {
        case "transfer-call-debugging":
          callLogs = await getTransferCallLogs({ callId: call_id });
          break;
        case "function-type-tool-call-debugging":
          callLogs = await getFunctionTypeToolCallLogs({ callId: call_id });
          break;
        case "transport-type-sip-debugging":
          callLogs = await getTransportTypeSipDebuggingLogs({
            callId: call_id,
          });
          break;
        case "other":
          throw new Error(`No specific log fetching available for tag: ${tag}`);
        default:
          throw new Error(`Unknown tag provided: ${tag}`);
      }

      terminalInfo(
        `Retrieved call logs for call: ${call_id} using ${tag} method`
      );

      return `
    <call_logs>
    ${JSON.stringify(callLogs, null, 2)}
    </call_logs>
    `;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : JSON.stringify(error);
      terminalError(
        `Failed to fetch call logs for ${call_id}: ${errorMessage}`
      );
      return `
    <call_logs>
    Error retrieving call logs: ${errorMessage}
    </call_logs>
    `;
    }
  },
});

const getDebuggingRules = tool({
  name: "getDebuggingRules",
  description: "Get debugging rules for the given tag",
  inputSchema: z
    .object({
      tag: z
        .enum([
          "transfer-call-debugging",
          "function-type-tool-call-debugging",
          "transport-type-sip-debugging",
          "other",
        ])
        .describe(
          "Issue classification tag that determines which debugging rules to retrieve."
        ),
    })
    .strict()
    .describe(
      "GetDebuggingRules input - Retrieves specific debugging playbook based on issue type."
    ),
  execute: async ({ tag }) => {
    terminalLog(`Retrieving debugging rules for issue type: ${tag}`);

    try {
      let debuggingRules;

      switch (tag) {
        case "transfer-call-debugging":
          debuggingRules = transferCallDebugging;
          break;
        case "function-type-tool-call-debugging":
          debuggingRules = functionTypeToolCallDebugging;
          break;
        case "transport-type-sip-debugging":
          debuggingRules = transportTypeSipDebugging;
          break;
        case "other":
          throw new Error(
            `No specific debugging rules available for tag: ${tag}`
          );
        default:
          throw new Error(`Unknown tag provided: ${tag}`);
      }

      terminalInfo(`Retrieved debugging rules for ${tag} issue type`);
      terminalLog(
        `Debugging rules content: ${debuggingRules.substring(0, 200)}...`
      );

      return `
    <debugging_rules>
    ${debuggingRules}
    </debugging_rules>
    `;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : JSON.stringify(error);
      terminalError(
        `Failed to get debugging rules for ${tag}: ${errorMessage}`
      );
      return `
    <debugging_rules>
    Error retrieving debugging rules: ${errorMessage}
    </debugging_rules>
    `;
    }
  },
});

export { fetchCallLogs, getDebuggingRules };
