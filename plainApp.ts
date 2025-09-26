import { PlainClient } from "@team-plain/typescript-sdk";
import "dotenv/config";
import { terminalLog } from "./logger";

const plainClient = new PlainClient({
  apiKey: process.env.PLAIN_API_KEY!,
});

const CONVERSATION_QUERY = `
  query getThreadInfo($threadId: ID!, $first: Int = 100, $after: String) {
    thread(threadId: $threadId) {
      __typename
      id
      ref
      channel
      timelineEntries(first: $first, after: $after, filters: {isMessage: true}) {
        __typename
        pageInfo {
          __typename
          hasPreviousPage
          hasNextPage
          startCursor
          endCursor
        }
        edges {
          __typename
          cursor
          node {
            actor {
              __typename
              ... on CustomerActor {
                customer {
                  fullName
                  __typename
                }
              }
            }
            entry {
              __typename
              ... on ChatEntry {
                chatId
                text
                __typename
              }
              ... on EmailEntry {
                emailId
                from {
                  name
                }
                to {
                  name
                }
                subject
                textContent
                hasMoreTextContent
                fullMarkdownContent
                __typename
              }
              ... on DiscordMessageEntry {
                customerId
                discordMessageId
                markdownContent
                discordMessageLink
                __typename
              }
            }
          }
        }
      }
    }
  }
`;

async function getCustomerConversationHistory(threadId: string) {
  const messages: any[] = [];
  let hasNext = true;
  let cursor: string | undefined;

  while (hasNext) {
    const response = (await plainClient.rawRequest({
      query: CONVERSATION_QUERY,
      variables: {
        threadId,
        first: 100,
        after: cursor,
      },
    })) as Record<string, any>;

    if (response.error) {
      throw new Error(
        `Cannot retrieve messages from thread ${threadId}: ${
          response.error.message || "Unknown API error"
        }`
      );
    }

    const timeline = response.data?.thread?.timelineEntries;

    if (!timeline || !timeline.edges) {
      break;
    }

    const batch = timeline.edges.map((edge: any) => edge.node);
    messages.push(...batch);

    hasNext = timeline.pageInfo.hasNextPage;
    cursor = timeline.pageInfo.endCursor;
  }

  const customerMessages = messages.filter(
    (message: any) => message.actor?.__typename === "CustomerActor"
  );

  const reversed = customerMessages.reverse();

  const combined = reversed
    .map(
      (message: any) =>
        message.entry?.textContent || message.entry?.markdownContent || ""
    )
    .filter((text: string) => text.trim() !== "")
    .join("\n");

  terminalLog(
    `Found ${reversed.length} customer messages for thread ${threadId}`
  );
  terminalLog(`All messages: ${JSON.stringify(reversed, null, 2)}`);
  terminalLog(`Combined text: ${combined}`);

  return {
    messages: reversed,
    combinedText: combined,
  };
}

export { getCustomerConversationHistory };
