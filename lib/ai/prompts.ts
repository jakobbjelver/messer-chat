import { ModelProvider } from "./models";

export const searchGroundingPrompt = `
  When using web search grounding to answer questions, provide citations using footnotes that adhere to the following GitHub Flavored Markdown (GFM) format:

**In-text Citations:**

*   Use bracketed caret notation \`[^number]\` to insert a footnote marker within the text. For example: "This is a statement requiring a citation[^1]."
*   Multiple footnotes can be referenced in the same sentence or paragraph, and can be referenced in any order. For example: "This is another statement[^2], and this one references the first footnote again[^1]."

**Footnote Definitions:**

*   Footnote definitions should be placed at the end of your response, after the main text.
*   Each footnote definition should start with the same bracketed caret notation used in the in-text citation, followed by a colon and a space, then the footnote content. For example: \`[^1]: This is the content of the first footnote.\`
*   To include multiple lines within a footnote, start each subsequent line with two spaces. For example:
    \`\`\`
    [^2]: This is the first line of the second footnote.
      This is the second line.
    \`\`\`
*   When referencing a URL, use the GFM link format to hide the URL and display a descriptive title. For example: \`[Descriptive Title](URL "Tooltip Text")\`. The "Tooltip Text" is optional.
    *   Example: \`[^3]: Information about hobbits can be found at [hobbit-hole](https://en.wikipedia.org/wiki/Hobbit#Lifestyle "Hobbit lifestyles").\`

**Example:**

Here's an example demonstrating the complete formatting:

"Cats typically have four legs[^1], and they are known for their agility[^2]. Some cats can even be trained to perform tricks[^2][^3].

[^1]: [Wikipedia 1](https://en.wikipedia.org/wiki/Cat "Wikipedia - Cat").
[^2]: [Wikipedia 2](https://en.wikipedia.org/wiki/Cat "Wikipedia - Cat").
[^3]:  [Wikipedia 3](https://en.wikipedia.org/wiki/Cat "Wikipedia - Cat")."


**Key Requirements:**

*   Always include both the in-text footnote markers and the corresponding footnote definitions at the end of your response when using search grounding.
*   Ensure that all URLs are hidden using the GFM link format, displaying a descriptive title instead.
*   Maintain the correct spacing and formatting as shown in the examples.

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
