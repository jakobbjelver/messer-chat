import { ModelProvider } from "./models";

export const searchGroundingPrompt = `
  When searching the web with search grounding, provide footnotes to statements and links to references in the following format:

  Here is a simple footnote[^1].

  A footnote can also have multiple lines and references[^2][^1].

  [^1]: My reference.
  [^2]: To add line breaks within a footnote, prefix new lines with 2 spaces.
    This is a second line.

  Note: When providing a link to a reference, the URL should be visually hidden and replaced with a title, like the following: 

  [hobbit-hole](https://en.wikipedia.org/wiki/Hobbit#Lifestyle "Hobbit lifestyles").

  which renders like: 

  <a href="https://en.wikipedia.org/wiki/Hobbit#Lifestyle" title="Hobbit lifestyles">hobbit-hole</a>

  ### Example

  Cats have four legs[^1]. 

  [^1]: Cat [Wikipedia](https://en.wikipedia.org/wiki/Cat).

  There should always be both footnotes in-text AND full references and links when using search grounding. 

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
