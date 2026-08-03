// A self-contained prompt the user can hand to any AI assistant (Claude,
// ChatGPT, …). It embeds the whole share-link recipe inline so the assistant
// never has to fetch or browse this site — pasting a bare URL fails because
// assistants often won't visit a github.io link at all. The user pastes this,
// adds what they want on the last line, and gets a link back to open here.
export const APP_URL = 'https://bryanhirsch.github.io/meals-and-groceries/'

export const AI_PROMPT = `You're helping me fill a grocery-list web app. You can't open or control the app — just give me a share LINK that I'll click to load the list.

Build the link:
1. Start with: ${APP_URL}#list=
2. Write the list as plain text:
   • Section header = a line ending in a colon, e.g. "Produce:"
   • Item = its own line: Name | quantity | note  (quantity and note optional — "Eggs" or "Eggs | 1 dozen" both work)
   • Blank line between sections
3. URL-encode that whole list text and put it right after #list= (space → %20, line break → %0A, | → %7C, : → %3A)
4. Optional: add &title=...&range=... (URL-encoded) for a heading + dates

Reply with the finished link as one clickable URL, nothing else.

What I want on the list: `
