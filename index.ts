import { openai } from "@ai-sdk/openai";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { NodeSDK } from "@opentelemetry/sdk-node";
import {
  generateObject,
  generateText,
  Output,
  stepCountIs,
  streamObject,
} from "ai";
import { randomUUID } from "crypto";
import "dotenv/config";
import { Langfuse } from "langfuse";
import { LangfuseExporter } from "langfuse-vercel";
import { CustomerSupportInput, extractCustomerQueryText } from "./inputHandler";
import {
  terminalError,
  terminalInfo,
  terminalLog,
  terminalWarn,
} from "./logger";
import {
  debugOutputSchema,
  supportQueryClassification,
  userQueryDataExtractor,
} from "./schema.ts";
import {
  userQueryClassification as systemPromptsUserQueryClassification,
  userQueryDataExtractor as systemPromptsUserQueryDataExtractor,
  userQueryDebugger as systemPromptsUserQueryDebugger,
} from "./systemPrompts.ts";
import { fetchCallLogs, getDebuggingRules } from "./tools";

const model = openai("gpt-4.1");
const thinkingModel = openai("gpt-5");
const sdk = new NodeSDK({
  traceExporter: new LangfuseExporter(),
  instrumentations: [getNodeAutoInstrumentations()],
});

const langfuse = new Langfuse();
const parentTraceId = randomUUID();

sdk.start();

langfuse.trace({
  id: parentTraceId,
  name: "customer-support-debugging",
});

const classifyCustomerIssue = async (customerQuery: string) => {
  terminalLog(`Analyzing customer issue type with AI classification model`);

  const supportQueryClassificationResult = streamObject({
    model,
    schema: supportQueryClassification,
    messages: [
      { role: "system", content: systemPromptsUserQueryClassification },
      { role: "user", content: customerQuery },
    ],
    experimental_telemetry: {
      isEnabled: true,
      functionId: "customer-support-debugging-classifyCustomerIssue",
      recordInputs: true,
      recordOutputs: true,
      metadata: {
        userQuery: customerQuery,
        langfuseTraceId: parentTraceId,
        langfuseUpdateParent: false,
      },
    },
  });

  for await (const chunk of supportQueryClassificationResult.partialObjectStream) {
    terminalInfo(
      `Issue classified as: ${chunk?.tag} with confidence: ${chunk?.score} and reasoning: ${chunk?.reasoning}`
    );

    if (chunk?.score && chunk?.score >= 0.8 && chunk?.tag !== "other") {
      return { ...chunk };
    }
  }

  const object = await supportQueryClassificationResult.object;

  terminalInfo(
    `Finally, Issue classified as: ${object.tag} with confidence: ${object.score} and reasoning: ${object.reasoning}`
  );

  return object;
};

const extractCallRecords = async (customerQuery: string) => {
  terminalLog(`Extracting call data and timestamps from customer text`);

  const { object } = await generateObject({
    model,
    schema: userQueryDataExtractor,
    messages: [
      { role: "system", content: systemPromptsUserQueryDataExtractor },
      { role: "user", content: customerQuery },
    ],
    experimental_telemetry: {
      isEnabled: true,
      functionId: "customer-support-debugging-extractCallRecords",
      recordInputs: true,
      recordOutputs: true,
      metadata: {
        userQuery: customerQuery,
        langfuseTraceId: parentTraceId,
        langfuseUpdateParent: false,
      },
    },
  });

  terminalInfo(`Found ${object.data.length} call records to analyze`);
  terminalLog(`Extracted records: ${JSON.stringify(object.data, null, 2)}`);
  return object;
};

const analyzeCallIssue = async (
  debuggingContext: string,
  callRecordNumber: number,
  currentRecord: any
) => {
  const callId = currentRecord?.call_id || "unknown";
  terminalLog(
    `Running AI diagnosis on call record ${
      callRecordNumber + 1
    } (Call ID: ${callId})`
  );

  const { steps, text, reasoningText, experimental_output } =
    await generateText({
      model: thinkingModel,
      messages: [
        { role: "system", content: systemPromptsUserQueryDebugger },
        { role: "user", content: debuggingContext },
      ],
      stopWhen: stepCountIs(3),
      tools: {
        fetchCallLogs,
        getDebuggingRules,
      },
      experimental_output: Output.object({ schema: debugOutputSchema }),
      experimental_telemetry: {
        isEnabled: true,
        functionId: "customer-support-debugging-analyzeCallIssue",
        recordInputs: true,
        recordOutputs: true,
        metadata: {
          userQuery: debuggingContext,
          callRecordNumber,
          langfuseTraceId: parentTraceId,
          langfuseUpdateParent: false,
        },
      },
    });

  terminalInfo(
    `Call analysis finished for record ${
      callRecordNumber + 1
    } (Call ID: ${callId})`
  );
  terminalLog(`Generated response: ${text.length} characters`);

  terminalInfo(
    `Customer support response ready: ${experimental_output.customerResponse}`
  );

  terminalInfo(
    `Customer support response reasoning: ${experimental_output.internalReasoning}`
  );

  return experimental_output;
};

async function debugCustomerSupportQuery(customerInput: CustomerSupportInput) {
  try {
    terminalInfo(`Customer support debugging session started`);

    terminalLog(`Processing ${customerInput.source} input`);

    const customerQueryText = await extractCustomerQueryText(customerInput);

    const queryForAI = `
  <user_query>
  ${customerQueryText}
  </user_query>
  `;

    const issueClassification = await classifyCustomerIssue(queryForAI);

    if (issueClassification?.tag === "other") {
      terminalInfo(
        `Issue classification: ${
          issueClassification?.reasoning || "No reasoning streamed"
        }`
      );
      terminalWarn(`Issue classified as other category, skipping debugging`);
      return;
    }

    const extractedRecords = await extractCallRecords(queryForAI);

    if (extractedRecords.data.length === 0) {
      terminalWarn(`No call records found in customer query`);
      return;
    }

    const filteredRecords = extractedRecords.data.filter(
      (record) => record?.call_id
    );

    terminalInfo(
      `Starting debugging for ${filteredRecords.length} call record`
    );

    for (
      let recordIndex = 0;
      recordIndex < filteredRecords.length;
      recordIndex++
    ) {
      const currentRecord = extractedRecords.data[recordIndex];

      terminalLog(
        `Processing call record ${recordIndex + 1} of ${filteredRecords.length}`
      );

      const debuggingInput = `
    <user_query>  
    <original_user_query>${customerQueryText}</original_user_query>
    <tag>${issueClassification.tag}</tag>
    <record>${JSON.stringify(currentRecord, null, 2)}</record>
    </user_query>
       `;

      await analyzeCallIssue(debuggingInput, recordIndex, currentRecord);
    }

    terminalInfo(
      `Debugging completed for ${filteredRecords.length} call records`
    );
  } catch (error) {
    terminalError(`Debugging session failed: ${error}`);
  }
}

async function main() {
  const customerInput: CustomerSupportInput = {
    source: "threadFromPlain", //🔵 INFO: can be switched with plain threadID as well...
    content: `th_01K4VTYBPGHSN68QADK3C3DS7Z`,
  };

  await debugCustomerSupportQuery(customerInput);

  await sdk.shutdown();
}

main().catch(console.error);
