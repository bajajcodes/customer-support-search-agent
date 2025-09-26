const supportQueries: { content: string; expected: string }[] = [
  // {
  //   content: `
  // Create Support Ticket
  // WORKFLOW  Today at 00:52
  // Issue Type: Severity B – [Only for Minor partial outage]
  // Issue Description
  // Hi. We are experiencing an over-extenuated delay when updating the sip route destination with the transfer tool. Most of the time when creating a new tool, or updating an existing route, it can take all day before the tool works and the transfer actually works. Is this normal or are we missing something that will enable the routing table to update quicker with Vapi? Thanks!
  // Ticket created by: @Brandon Clark

  // 16 replies
  // shubham
  //   Today at 01:30
  // Hi Brandon, this doesn't happens.
  // can you display this or help me reproduce this?
  // Armando Bolaños
  //   Today at 03:06
  // Hi @shubham, let me try to explain. Here is an example: cbd247f7-5da6-4fa6-94a8-beaf549182eb. When we make changes to the SIP URI: sip:+15552444061@172.86.250.11 or the Gateway, it seems they dont work. Then later when we test, it works.  We are using basically the same form of Number@ServerIP
  // image.png

  // image.png

  // shubham
  //   Today at 03:17
  // currently you cannot transfer calls to sip/pstn destinations over web calls.
  // Armando Bolaños
  //   Today at 03:18
  // that's correct
  // Armando Bolaños
  //   Today at 03:18
  // granted this is a new tool we created but on another tool it worked
  // shubham
  //   Today at 03:19
  // over web?
  // shubham
  //   Today at 03:19
  // for web calls?
  // Armando Bolaños
  //   Today at 03:19
  // yes, SIP calls
  //     `,
  //   expected: "transfer-call-debugging",
  // },
  {
    content: `
  Dear Vapi Support,

We are in the process of implementing our call center and AI agents on your platform and have run into some issues with call transfers:

Transferring calls back to the main menu (hosted by Twilio at +1 (438) 839-0393)
Transferring calls between Vapi Assistants using the Transfer_Call_Tool
Currently, neither of these features is working. When the "Call Transfer" function is triggered, the Assistant ends the call immediately.

Here’s the flow we’re trying to achieve: our call center is hosted on Twilio, which routes calls to Vapi for different departments. If a customer selects the wrong department, they should be able to return to the Twilio intro menu so Twilio can redirect them to the correct department (and then back to Vapi if needed). Right now, this step is failing.

For reference, here’s a call log where the Assistant attempted to transfer a call back to +1 (438) 839-0393, but the call was disconnected:

Call Log ID: 2744b214-1c68-4d0e-83f8-dc5de8f2166d
Time: 9:19:16 AM
Could you please investigate this and advise us on how to resolve it?

Regards,

Hooman Beigi | IT Director

Autogard Advantage

Tel.: 416-663-9218 | Fax: 416-663-4125

Email: hooman@autogard.ca

Website: www.autogard.ca
      `,
    expected: "transfer-call-debugging",
  },

  //   {
  //     content: `H
  // Henning20h ago
  // One of our customers is facing call forwarding issues. The calls
  // a7d5f586-de2c-4106-9a1a-90a5a3b69786
  // a833bdc1-d0b8-45b2-a101-53861911eaba
  // Both ended in a call.in-progress.error-transfer-failed error. The forwarding logic worked up until now and no changes were made to the assistants, so we can rule out potential errors like malformed destination numbers etc.
  // We are using Twilio for the assistants phone number and within Console → Monitor → Calls → Error Logs no errors show up`,
  //     expected: "transfer-call-debugging",
  //   },
  //   {
  //     content: `Martin Vašíček15h ago
  // Warm Transfer Call – Ongoing Billing After Successful Transfer
  // to:support@vapi.ai
  // Hello Vapi Support,
  // I am using warm transfer functionality in Vapi. I’ve noticed that when a call is warm transferred, the billing and call duration continue to be counted even after the transfer is completed and the customer is already connected to the target agent. Is this expected behavior, or is there any way to ensure that billing for the original leg stops once the transfer is complete?
  // Thank you for your assistance.
  // --
  // S pozdravem
  // Martin Vašíček
  // Label
  // Billing
  // Techincal Issues
  // added via
  // Plain AI
  // 15h ago
  // Label
  // pay-as-you-go
  // added via
  // Workflow Rules
  // 15h ago
  // M
  // mavas.cz
  // Martin Vašíček15h ago
  // Re: Warm Transfer Call – Ongoing Billing After Successful Transfer
  // to:support@vapi.ai,cc:Vapi Eng: Support
  // ID is: 91235d60-df72-4529-8898-72150d9ae9d6
  // Here is screenshot, duration is 30 seconds, but cost is $1.82 and it says "Maximum call duration reached":
  // --
  // S pozdravem
  // Martin Vašíček
  // `,
  //     expected: "transfer-call-debugging",
  //   },
  //   {
  //     content: `Hi,
  // I’m using Vapi with n8n and a Sipgate.de trunk. Inbound works perfectly, but with outbound (even directly from Vapi) I always get the error call.in-progress.error-providerfault-outbound-sip-403-forbidden. The settings are correct (since inbound works), Sipgate says the IPs are not blocked. I’ve also recreated the BYO SIP credential, but outbound still doesn’t work and I keep getting the same error.
  // Thanks
  // Call id: 9cf4277d-a06d-4e02-a68b-a06e20e40d58
  // Timestamp: 16th Sep, around 22:30 CET`,
  //     expected: "transport-type-sip-debugging",
  //   },
  //   {
  //     content: `
  // The First Studios6h ago
  // Issue with creating a Vapi SIP Credentials in Postman
  // to:support@vapi.ai
  // Hi,
  // I've been trying to create a new SIP Credential, by making use of the API, and I made sure to replace with my correct credentials but I keep getting 403 forbidden error in Postman
  // According to your docs, here is the API I made use of:
  // curl -X POST https://api.vapi.ai/credential \
  //   -H "Content-Type: application/json" \
  //   -H "Authorization: Bearer YOUR_VAPI_PRIVATE_KEY" \
  //   -d '{
  //     "provider": "byo-sip-trunk",
  //     "name": "Telnyx Trunk",
  //     "gateways": [
  //       {
  //         "ip": "sip.telnyx.com",
  //         "inboundEnabled": false
  //       }
  //     ],
  //     "outboundAuthenticationPlan": {
  //       "authUsername": "YOUR_SIP_USERNAME",
  //       "authPassword": "YOUR_SIP_PASSWORD",
  //       "sipRegisterPlan": {
  //             "realm": "sip.telnyx.com"
  //         }
  //     }
  //   }'
  // Here's the Cloudflare Ray ID: 9804dee10fa994a8
  // Attached, is the response i got from Postman
  // I'm trying to connect the France number I purchased in Telnyx with an assistant I set up in Vapi. But so far, I haven't even been able to create this credential, which is kind of a delay for me at the moment
  // I'd appreciate your swift response in getting this error fixed, or if you can help one way or the other.
  // Best Regards.`,
  //     expected: "transport-type-sip-debugging",
  //   },
  //   {
  //     content: `
  // Denny Segura1mo ago
  // Urgent: Tool calls in workflow stopped working after July 17th
  // to:support@vapi.ai
  // Hi Team,
  // I need urgent help. Everything was working fine with my tool calls in the workflow until July 17th. After that day, they stopped functioning. We haven't made any changes on our end.
  // This is causing a major disruption to my business. Please investigate this immediately.
  // Thanks.`,
  //     expected: "function-type-tool-call-debugging",
  //   },
  //   {
  //     content: `I
  // Issues1mo ago
  // Hey Vapi team, I’m running into what looks like a schema sync issue with my custom function tool. As per the attached screenshots:
  // I’ve defined the parameters via Visual Editor (e.g., ClientName, PhoneNumber, EmailAddress) and saved the tool. But:
  // The Test Tool panel shows an empty {} in the request body
  // The Workflow Tool node does not show the “Input” mapping form
  // I’ve also...
  // Rebuilt the tool from scratch
  // Used Visual Editor (not raw JSON)
  // Tried just one field (ClientName)
  // Cleared browser cache
  // Rebuilt the workflow
  // Tested across Chrome, Safari, and Incognito
  // Any way to fix this issue?
  // (edited)`,
  //     expected: "function-type-tool-call-debugging",
  //   },
  //   {
  //     expected: "other",
  //     content: `Issue using Eleven Labs voice ID
  // to:support@vapi.ai
  // We cannot verify this email was sent from mattp@projectcommunications.co.nz
  // Hi there,
  // I have an account with Vapi. I have created a custom voice in 11 Labs and tried to use the voice ID in Vapi but received an error message. I am not sure if my Vapi account is connected with my 11 Labs account and if this is the issue. Can you please advise how I can proceed? I have ask your chat agent, Chat GPT and 11 Labs but none of the instructions have worked. I would really like to resolve this because the new voice relates to a product we are about to launch.
  // Please advise a workaround or solution.
  // Thanks
  // --
  // Matt Poland
  // Project Communications Ltd
  // Marketing Communications + Community Engagement + PR
  // 022 601 0943 | ****mattp@projectcommunications.co.nz | ****www.projectcommunications.co.nz/
  // 16 Ruru St, Eden Terrace, Auckland 1021
  // Label
  // Techincal Issues
  // Account Management
  // added via
  // Plain AI
  // 6d ago
  // Label
  // pay-as-you-go
  // added via
  // Workflow Rules
  // 6d ago`,
  //   },
];

export { supportQueries };
