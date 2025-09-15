export const enhanceTextWithLLM = (text) => {
  // const prompt = `Please enhance the following text by improving its clarity, grammar, and style. Make it more engaging and professional. Here is the text: "${text}"`;
  const prompt = `You are a world-class editor. Improve the text below for clarity, grammar, flow, and style while preserving the original meaning and all factual data.\nOutput (plain text only): first the polished text (no JSON, no code fences). If {include_summary} = "yes", leave one blank line and add a single line starting with "Changes:" (≤20 words) summarizing the main edits.\nText:\n"""${text}"""`;

  const encodedPrompt = encodeURIComponent(prompt);
  const url = `https://you.com/search?tbm=youchat&q=${encodedPrompt}`;
  chrome.tabs.create({ url });
};