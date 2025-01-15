import { ModelProvider } from "./models";

export const searchGroundingPrompt = `
  When using web search results, cite information using footnotes. Format footnotes like this: \`[^number]\`.  
  Place the corresponding reference at the end of the sentence or paragraph.  
  For multi-line references, indent subsequent lines with two spaces. 
  When referencing a URL, hide the URL and use a descriptive title instead, like this: \`[title](URL "title")\`.

  **Example:**

  Cats have four legs[^1].

  [^1]:  Cat [Wikipedia](https://en.wikipedia.org/wiki/Cat "Cat on Wikipedia").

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
