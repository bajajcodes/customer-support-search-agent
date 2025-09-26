import { Axiom } from "@axiomhq/js";
import { terminalError, terminalInfo, terminalLog } from "./logger";
import { saveCallLogsToFile } from "./utils";

const axiomClient = new Axiom({
  token: process.env.AXIOM_TOKEN!,
  orgId: process.env.AXIOM_ORG_ID!,
});

/***
 *
 * The ago() function calculates time relative to when the query runs, so ago(14d) always means "14 days ago from now." This automatically handles the time calculation without needing to specify exact dates.
 *
 * (keep this comment)
 */

const getTransferCallLogs = async ({ callId }: { callId: string }) => {
  terminalLog(`Building Axiom query for call ID: ${callId}`);

  const callLogsQuery = `['logs-production']
| where callId == "${callId}"
| where not(message contains "Server Message Failed.") and not(message contains "Server Message Requested")
| where not(message has_any ("Updated Call", "EndpointingBuffer:", "Updated Org", "Voice Input Formatted", "Conversation Buffer", "[turn latency]", "Measurements:"))
| where _time >= ago(14d)
| project _time, message, hostname
| sort by _time desc
| take 50000
  `;

  terminalLog(`Axiom query: ${callLogsQuery}`);
  terminalLog(`Executing Axiom query against logs-production dataset`);

  try {
    const queryResults = await axiomClient.query(callLogsQuery, {
      noCache: true,
      format: "legacy",
    });

    terminalInfo(
      `Retrieved ${
        queryResults?.matches?.length || 0
      } log entries for call ${callId}`
    );

    saveCallLogsToFile(callId, "transfer-call-debugging", queryResults);

    return queryResults;
  } catch (error) {
    terminalError(`Axiom query failed for call ${callId}: ${error}`);
    throw error;
  }
};

const getFunctionTypeToolCallLogs = async ({ callId }: { callId: string }) => {
  terminalLog(`Building Axiom query for call ID: ${callId}`);

  const callLogsQuery = `['logs-production']
  | where callId == "${callId}"
  | where not(message contains "Server Message Failed.") and not(message contains "Server Message Requested")
  | where _time >= ago(14d)
  | project _time, message, hostname
  | sort by _time desc
  | take 50000
    `;

  terminalLog(`Axiom query: ${callLogsQuery}`);
  terminalLog(`Executing Axiom query against logs-production dataset`);

  try {
    const queryResults = await axiomClient.query(callLogsQuery, {
      noCache: true,
      format: "legacy",
    });

    terminalInfo(
      `Retrieved ${
        queryResults?.matches?.length || 0
      } log entries for call ${callId}`
    );

    saveCallLogsToFile(
      callId,
      "function-type-tool-call-debugging",
      queryResults
    );

    return queryResults;
  } catch (error) {
    terminalError(`Axiom query failed for call ${callId}: ${error}`);
    throw error;
  }
};

const getTransportTypeSipDebuggingLogs = async ({
  callId,
}: {
  callId: string;
}) => {
  terminalLog(`Building Axiom query for call ID: ${callId}`);

  const callLogsQuery = `['logs-production']
    | where callId == "${callId}"
    | where not(message contains "Server Message Failed.") and not(message contains "Server Message Requested")
    | where _time >= ago(14d)
    | project _time, message, hostname
    | sort by _time desc
    | take 50000
      `;

  terminalLog(`Axiom query: ${callLogsQuery}`);
  terminalLog(`Executing Axiom query against logs-production dataset`);

  try {
    const queryResults = await axiomClient.query(callLogsQuery, {
      noCache: true,
      format: "legacy",
    });

    terminalInfo(
      `Retrieved ${
        queryResults?.matches?.length || 0
      } log entries for call ${callId}`
    );

    saveCallLogsToFile(callId, "transport-type-sip-debugging", queryResults);

    return queryResults;
  } catch (error) {
    terminalError(`Axiom query failed for call ${callId}: ${error}`);
    throw error;
  }
};

export {
  getFunctionTypeToolCallLogs,
  getTransferCallLogs,
  getTransportTypeSipDebuggingLogs,
};
