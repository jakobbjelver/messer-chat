## Getting started

MesserChat is an advanced chatbot that aims to serve expert users that want more out of their chatbot.

The chat has several useful features covered in this guide, such as:

*   #### **Model-agnostic architecture**  
    With top-tier AI models from OpenAI, Anthropic, Google, DeepSeek, and more, with detailed stats to make it easy to decide when to use which.

    ![models](/docs/models.png "Models")

*   #### **Variety of add-on tools**  
    Web search, file upload, voice input, turbo, price priority, and more.

    ![toolbar](/docs/toolbar.png "Toolbar")

*   #### **Knowledge bases**  
    Use large collections of documents which the AI will intelligently retreive when needed (RAG).

    ![knowledge-bases](/docs/knowledge-bases.png "Knowledge Bases")

*   #### **Extensive information**  
    Always get to know your usage statistics, applied settings, sources used to respond, and more.

    ![info](/docs/info.png "Info")

*   #### **Powerful settings**  
    Adjust advanced parameters, enable special modes, create custom prompts, or even upload a custom academic reference style.

    ![settings](/docs/settings.png "Settings")
    
*   #### **Collaborate easily**  
    Share and manage shared chats with links that never expire.

    ![share](/docs/share.png "Share")

*   #### **And much more**
    > _Many small streams..._

### Multimodal Input

**Text entry**  
Type your queries in, or drag and drop files to, the input box.

**File attachments**  
Click the paperclip icon to upload supported files (images, PDFs).

**Voice input**  
Use the microphone button to start voice input.

### Toolbar & Attachments

**Toolbar functions**  
Use the toolbar in the message input box to access functions such as web search, turbo mode, effort level, price priority, voice input, and file attachments.  
- Each web search has a fixed price of $0.04
- Turbo mode selects the fastest AI provider for a specific model
- Price priority selects the cheapest.

**Action buttons**  
Buttons connected to each message for regenerating a message, editing a message, seeing applied settings, used knowledge bases or web searches, upvoting/downvoting a response, and copying content.

---

## Knowledge Bases

Upload documents to let the AI access external information beyond its training. This information will be used when needed based on the context of the conversation. Click on the library icon in the navigation bar to get started.

- PDFs and plaintext documents are supported, up to 10MB

**Tip:** Adjust the internal use of knowledge bases by adjusting the **Retrieval Sensitivity** parameter in Settings > Advanced Parameters

---

## Settings

The **Settings** area is a central hub that lets you tailor MesserChat to your style, workflow, and preferences. In this guide, we explain each major settings section.

### General Settings

_In General Settings your main focus is on personal preferences._

**Appearance & Color Theme:**

*   Switch between light and dark themes.
*   Choose from a wide variety of color themes.

**User Profile:**

*   Edit your display name.

### Data Settings

_Data Settings control how your chat history and shared content are managed._

**Shared Chats:**

*   View and manage public links to chats.
*   Delete shared chat links if needed.

**Clear Cache:**

*   Clear temporary storage (cache) to ensure optimal performance and to troubleshoot issues.

### Custom Instructions

_This section empowers you to personalize the chatbot’s responses._

**Custom Prompts (User Instructions):**

*   Set a custom "base prompt" to control how the chatbot responds.
*   Add background context for additional personalization.
*   Both options let you provide hints for your style, context, and requirements.

### Academia Settings

_For users needing academic or reference-style responses, this section is very important._

**Reference Style Selection:**

*   Choose a citation style: Options include Default, Harvard, MLA, APA, IEEE, or Custom.
*   If you choose *Custom*, you can upload your own reference style guide file (PDF).

**File Attachment for Custom Reference Style:**

*   Upload your guide document.
*   Replace/delete existing uploaded files.

**Explanation of Use:**

*   The chatbot will apply citations to its responses if the academic reference style is active.
*   The footnotes and bibliography will be constructed in GitHub Flavored Markdown.

### Advanced Settings

_Advanced Settings let you tune the AI’s performance for specialized needs._

**Model Parameters:**

*   **Temperature:** Adjust creativity.
*   **Max Tokens:** Set a limit for response length.
*   **Frequency & Presence Penalty:** Avoid repetitive language.
*   **Retrieval Sensitivity:** Adjust how much content is pulled from your knowledge bases.
*   Use sliders to adjust these parameters and see their current values.

**Special Modes:**  
Toggle extra functionality such as:

*   **Coder Mode:** Force the chatbot to provide terse, code-only responses.
*   **Editor Mode:** Provide concise text edits for user content.
*   **Focus Mode:** Prioritize essential reasoning steps.
*   **Incognito Mode:** Chat privately.

### Stats & Usage

_View detailed statistics about your chat usage._

**Token Consumption:** Shows prompt and completion token counts.
**Response Times:** Displays average response times.
**Heatmap Calendar:** Visualize activity over time.

---

## Keyboard Shortcuts

MesserChat implements many hotkeys to boost your productivity. Some key shortcuts:

**Tip:** You can always hover over buttons for tooltips that show their hotkey hints.

---

## Tips & Tricks

*   **Auto‑Scroll & Reload:** Use the “scroll-to-bottom” button if you scroll up and want to jump to the latest message.
*   **Hotkeys:** Familiarize yourself with the extensive keyboard shortcuts.
*   **Custom Knowledge Integration:**  
    Use the knowledge base tab to attach documents that will help the AI provide contextual answers.
*   **Voice Input:** Experiment with voice commands – say “Send message” to finish speaking.
*   **Model Switching:** Quickly change between different models using the model selector dropdown.
*   **Error Recovery:** If a response fails (or the button shows a retry option), use the retry button to trigger a fresh attempt.
*   **Refresh & Update:** Use the version checker (shown on the homepage) to always be on the latest build.