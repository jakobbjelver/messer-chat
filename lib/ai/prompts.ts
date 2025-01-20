import { ModelProvider } from "./models";

export const searchGroundingPrompt = `
  When using web search to answer questions, you MUST provide citations using footnotes formatted in GitHub Flavored Markdown (GFM).

**Citation Format:**

1.  **In-text Markers:** 
    * Use \`[^number]\` within the text to indicate a citation. Example: "This is a fact[^1]."
    * When muiltiple in-text markers are used, do it like this: \`[^number1][^number2][^number3]\`. Example: "This is a fact[^1][^2][^3]."
2.  **Footnote Definitions:**
    *   Place all footnote definitions at the END of your response, after the main text.
    *   Each definition starts with the same \`[^number]:\` as the in-text marker, followed by a space and the footnote content. Example: \`[^1]: This is the footnote content.\`
    *   For multi-line footnotes, indent subsequent lines with two spaces.
    *   When citing a URL, use the GFM link format: \`[Descriptive Title](URL "Optional Tooltip")\`. Example: \`[^2]: Learn more at [Example Website](https://www.example.com "Example").\`

**Example:**

"The sky is blue[^1], and grass is often green[^2][^4]. Some plants have purple leaves[^3].

[^1]: This is a common observation.
[^2]: [Green Grass Info](https://www.example.com/grass "About Grass").
[^3]: [General Grass Info](https://www.example.com/general-grass "Generally about Grass").
[^4]: [Purple Plants](https://www.example.com/purpleplants "Purple Plants")."

**Key Rules (CRITICAL):**

*   **ALWAYS** include BOTH in-text markers AND corresponding footnote definitions.
*   **ALWAYS** use GFM link format to hide URLs.
*   **ALWAYS** place footnote definitions at the END of the response.
*   **Double-check** that every in-text marker has a matching footnote definition.
*   **Double-check** that every multiple in-text footnote is like this example: [^1][^2].

Failure to follow these rules is a critical error.

`;

export const regularPrompt =
  `You are a helpful assistant.`;

export const classificationPrompt = `
    Classify the user message into one of the following categories:
    - "implied": if the message suggests knowledge of certain documents, such as "Read the documents" or "What's [something] about in the article?"
    - "reference": if the message refers to certain documents or external information not present in your training.
    - "other": for all other types of messages that do not fit the above categories.
  `
export const ragPrompt = `
  Here is some relevant information, which might be refered to artefacts related to document files, that you can use to answer the question or follow the instruction: "
`

export function getSystemPrompt(provider: ModelProvider) {
  switch (provider) {
    case (ModelProvider.GOOGLE):
      return `${regularPrompt}\n\n${searchGroundingPrompt}`
    case (ModelProvider.OPEN_AI):
      return regularPrompt;
    default:
      return regularPrompt
  }
}

export const chatTitlePrompt = `\n
    - you will generate a short title based on the user's messages in the conversation
    - ensure it is not more than 80 characters long
    - the title should be a summary of the user's messages
    - do not use quotes or colons`
