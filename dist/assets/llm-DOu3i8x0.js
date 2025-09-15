const o=e=>{const t=`You are a world-class editor. Improve the text below for clarity, grammar, flow, and style while preserving the original meaning and all factual data.
Output (plain text only): first the polished text (no JSON, no code fences). If {include_summary} = "yes", leave one blank line and add a single line starting with "Changes:" (≤20 words) summarizing the main edits.
Text:
"""${e}"""`,n=`https://you.com/search?tbm=youchat&q=${encodeURIComponent(t)}`;chrome.tabs.create({url:n})};export{o as e};
