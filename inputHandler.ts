import { getCustomerConversationHistory } from "./plainApp";
import { terminalInfo, terminalLog } from "./logger";

interface CustomerSupportInput {
  source: "threadFromPlain" | "directCustomerText";
  content: string;
}

async function extractCustomerQueryText(input: CustomerSupportInput): Promise<string> {
  if (input.source === "threadFromPlain") {
    terminalInfo(`Fetching customer messages from Plain thread: ${input.content}`);
    terminalLog(`Calling Plain API to get conversation history`);

    const threadData = await getCustomerConversationHistory(input.content);

    terminalInfo(`Found ${threadData.messages.length} customer messages in thread`);
    terminalLog(`Total customer text: ${threadData.combinedText.length} characters`);

    return threadData.combinedText;
  } else {
    terminalInfo(`Using customer text provided directly`);
    terminalLog(`Customer text length: ${input.content.length} characters`);

    return input.content;
  }
}

export { extractCustomerQueryText, CustomerSupportInput };