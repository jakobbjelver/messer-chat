export const blocksPrompt = ``;

export const regularPrompt =
  `You are a helpful assistant.`;

export const systemPrompt = `${regularPrompt}\n\n${blocksPrompt}`;

export const classificationPrompt = `
    Classify the user message into one of the following categories:
    - "implied": if the message suggests knowledge of certain documents, such as "Read the documents" or "What's [something] about in the article?"
    - "reference": if the message refers to certain documents or external information not present in your training.
    - "other": for all other types of messages that do not fit the above categories.
  `
export const ragPrompt = `
  Here is some relevant information, which might be refered to artefacts related to document files, that you can use to answer the question or follow the instruction: "
`
