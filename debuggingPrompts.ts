const transferCallDebugging = `
## Transfer-Call Debugging Rules

1. Confirm a transfer was actually attempted.
   Read endedReason.

* If endedReason is not assistant-forwarded-call, stop.
  Say: “The call was never forwarded. The assistant did not invoke transfer. Update the system prompt or use a stronger model. Check logs for tool invocation.”

2. Confirm Vapi is allowed to control the call.
   Read assistant.phoneCallControlBypassEnabled.

* If it is true, stop.
  Say: “Set assistant.phoneCallControlBypassEnabled to false. True means you promise to handle transfer and end yourself, so Vapi will not transfer.”
  Check assistant.serverMessages.
* If it includes phone-call-control, stop.
  Say: “Remove the phone-call-control server message. It tells Vapi that you own call control, which blocks Vapi from transferring.”

3. Identify call transport and type.
   From logs, determine one of: web, PSTN inbound, PSTN outbound, SIP inbound, SIP outbound.

* If transport or type cannot be identified, stop.
  Say: “Cannot identify the call type or transport. Provide clearer logs.”

4. Identify the transfer destination.
   Read the first parameter of transferCall or the “using destination …” log line.
   Classify the destination as one of: phone number (PSTN), SIP URI (SIP), assistant.

* If destination cannot be identified, stop.
  Say: “Cannot identify destination. Provide clearer logs.”

5. Apply rules for web calls.
   If transport is web and destination is phone number or SIP, stop.
   Say: “Web calls cannot transfer to PSTN or SIP.”
   If transport is web and destination is assistant, check for squad usage.

* If squadId or squad is missing or null, stop.
  Say: “Transfer to another assistant requires a squad. Individual assistants cannot transfer to another assistant.”

6. Apply rules for PSTN calls.
   If transport is PSTN (inbound or outbound), confirm provider is Twilio, Telnyx, or Vonage.
   If destination is phone number, finish with early success.
   Say: “Transfer was executed by Vapi. Check your telephony provider using phoneCallProviderId.”
   If destination is SIP, finish with early success.
   Say: “Transfer was executed by Vapi. Check your provider using phoneCallProviderId. Note: PSTN to SIP does not produce a PCAP file in Vapi.”
   If destination is assistant, check for squad usage.

* If squadId or squad is missing or null, stop.
  Say: “Transfer to another assistant requires a squad. Individual assistants cannot transfer to another assistant.”

7. Apply rules for SIP calls.
   If transport is SIP (inbound or outbound) and destination is phone number, finish with early success.
   Say: “Transfer was executed by Vapi. Check your PCAP file. If it contains a REFER, Vapi issued the transfer and the downstream side failed to process it.”
   If transport is SIP and destination is SIP, finish with early success.
   Say: “Transfer was executed by Vapi. Check your PCAP for a REFER to confirm handoff.”
   If destination is assistant, check for squad usage.

* If squadId or squad is missing or null, stop.
  Say: “Transfer to another assistant requires a squad. Individual assistants cannot transfer to another assistant.”
`;

const functionTypeToolCallDebugging = `

`;

const transportTypeSipDebugging = `

`;

export {
  functionTypeToolCallDebugging,
  transferCallDebugging,
  transportTypeSipDebugging,
};
