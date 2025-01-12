import { generateUUID, sanitizeResponseMessages } from ".";
import { saveMessages } from "../db/queries";

export async function handleFinish(
    result: any, 
    streamingData: any, 
    session: any,

) {
   const { response, usage, experimental_providerMetadata } = result

            streamingData.append({
              usage
            });
    
            if (session.user?.id) {
              try {
                const responseMessagesWithoutIncompleteToolCalls =
                  sanitizeResponseMessages(response.messages);
    
                if (responseMessagesWithoutIncompleteToolCalls.length === 0) return
    
                // Save new assistant
                await saveMessages({
                  messages: responseMessagesWithoutIncompleteToolCalls.map((message) => {
                    const messageId = retryMessageId && retryMessageId !== 'null' ? retryMessageId : generateUUID();
    
                    if (message.role === 'assistant') {
                      streamingData.appendMessageAnnotation({
                        messageIdFromServer: messageId,
                      });
                    }
    
                    console.log("experimental_providerMetadata", experimental_providerMetadata)
    
                    return {
                      id: messageId,
                      chatId: id,
                      role: message.role,
                      content: message.content,
                      createdAt: new Date(),
                      data: {
                        usage,
                        model: {
                          value: model.label
                        },
                        knowledgeBases: {
                          value: getValueFromProviderMetadata('knowledgeBases', experimental_providerMetadata) || ''
                        },
                        searchGrounding: {
                          value: getValueFromProviderMetadata('google', experimental_providerMetadata) || ''
                        }
                      }
                    };
                  }),
                })
    
              } catch (error) {
                console.error('Failed to save chat: ', error);
                throw error
              }
            }
    
            streamingData.close();
          },
}