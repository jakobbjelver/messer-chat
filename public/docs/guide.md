## Getting Started

MesserChat is an AI chatbot designed to serve expert users seeking more out of their chatbot.

This guide outlines several useful features, including:

*   #### **Model-Agnostic Architecture**

    Access top-tier AI models from OpenAI, Anthropic, Google, DeepSeek, and more. Detailed statistics are provided to facilitate informed decisions regarding model selection.

    ![models](/docs/models.webp "Models")

*   #### **Variety of Add-On Tools**

    Utilize web search, file upload, voice input, turbo mode, price priority, and other functionalities to optimize your experience.

    ![toolbar](/docs/toolbar.webp "Toolbar")

*   #### **Knowledge Bases**

    Leverage extensive document collections for intelligent retrieval of relevant information (RAG).

    ![knowledge-bases](/docs/knowledge-bases.webp "Knowledge Bases")

*   #### **Extensive Information**

    Monitor usage statistics, applied settings, source attribution, and other key metrics.

    ![info](/docs/info.webp "Info")

*   #### **Powerful Settings**

    Customize advanced parameters, enable special modes, create custom prompts, and upload custom academic reference styles to tailor the chatbot to your specific needs.

    ![settings](/docs/settings.webp "Settings")

*   #### **Collaborate Easily**

    Share and manage shared chats with permanent links.

    ![share](/docs/share.webp "Share")

*   #### **And Much More**

    > Många bäckar små

### Multimodal Input

**Text Entry**

Enter queries via text or drag and drop files into the input box.

**File Attachments**

Upload supported files (images, PDFs) using the paperclip icon.

**Voice Input**

Initiate voice input using the microphone button.

### Toolbar & Attachments

**Toolbar Functions**

Access web search, turbo mode, effort level, price priority, voice input, and file attachments via the toolbar in the message input box.
    *   Each web search incurs a fixed cost of $0.04.
    *   Turbo mode selects the fastest AI provider for a specific model.
    *   Price priority selects the most cost-effective provider.

**Action Buttons**

Regenerate or edit messages, view applied settings, access used knowledge bases or web searches, upvote/downvote responses, and copy content using the action buttons associated with each message.

---

## Knowledge Bases

Upload documents to enable the AI to access external information beyond its training dataset. This information will be utilized based on the context of the conversation. Click the library icon in the navigation bar to begin.

*   PDF and plaintext documents are supported, with a maximum size of 10MB.

**Tip:** Adjust the internal use of knowledge bases by modifying the **Retrieval Sensitivity** parameter in Settings > Advanced Parameters.

---

## Settings

The **Settings** area serves as a central hub for tailoring MesserChat to your specific workflow and preferences. This guide details each major settings section.

### General Settings

_General Settings primarily address personal preferences._

**Appearance & Color Theme:**
*   Switch between light and dark themes.
*   Select from a variety of color themes.

**User Profile:**
*   Edit your display name.

### Data Settings

_Data Settings govern the management of chat history and shared content._

**Shared Chats:**
*   View and manage public links to chats.
*   Delete shared chat links as required.

**Clear Cache:**

*   Clear temporary storage (cache) to optimize performance and resolve potential issues.

### Custom Instructions

_This section enables personalization of the chatbot’s responses._

**Custom Prompts (User Instructions):**
*   Set a custom "base prompt" to control how the chatbot responds.
*   Add background context for additional personalization.
*   Both options let you provide hints for your style, context, and requirements.

### Academia Settings

_This section is crucial for users requiring academic or reference-style responses._

**Reference Style Selection:**

*   Choose a citation style: Default, Harvard, MLA, APA, IEEE, or Custom.
*   For *Custom* styles, upload a custom reference style guide file (PDF).

**File Attachment for Custom Reference Style:**
*   Upload your guide document.
*   Replace or delete existing uploaded files.

**Explanation of Use:**

*   The chatbot will apply citations to its responses when an academic reference style is active.
*   Footnotes and bibliographies will be constructed in GitHub Flavored Markdown.

### Advanced Settings

_Advanced Settings allow for fine-tuning of the AI’s performance for specialized needs._

**Model Parameters:**
*   **Temperature:** Adjust creativity.
*   **Max Tokens:** Set a limit for response length.
*   **Frequency & Presence Penalty:** Mitigate repetitive language.
*   **Retrieval Sensitivity:** Adjust the extent to which content is drawn from your knowledge bases.
*   Use sliders to adjust these parameters and view their current values.

**Special Modes:**

Enable additional functionality such as:

*   **Coder Mode:** Force the chatbot to provide terse, code-only responses.
*   **Editor Mode:** Provide concise text edits for user content.
*   **Focus Mode:** Prioritize essential reasoning steps.
*   **Incognito Mode:** Facilitate private chats.

### Stats & Usage

_View detailed statistics regarding your chat usage._

**Token Consumption:** Displays prompt and completion token counts.
**Response Times:** Displays average response times.
**Heatmap Calendar:** Visualize activity over time.

---

## Keyboard Shortcuts

MesserChat implements numerous hotkeys to enhance productivity.

**Tip:** Hover over buttons to view tooltips that display associated hotkeys.

---

## Tips & Tricks

*   **Auto‑Scroll & Reload:** Use the “scroll-to-bottom” button to navigate to the latest message after scrolling up.
*   **Hotkeys:** Familiarize yourself with available keyboard shortcuts.
*   **Custom Knowledge Integration:** Utilize the knowledge base tab to attach documents that facilitate contextual answers.
*   **Voice Input:** Experiment with voice commands; say “Send message” to finalize input.
*   **Model Switching:** Quickly switch between different models using the model selector dropdown.
*   **Error Recovery:** If a response fails, use the retry button to initiate a fresh attempt.
*   **Refresh & Update:** Utilize the version checker (shown on the homepage) to ensure you are using the latest build.