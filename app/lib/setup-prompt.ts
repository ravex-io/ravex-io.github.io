import { siteUrl } from "./shared";

/**
 * The prompt people paste into a coding agent to add Ravex to their app. It is shown by
 * `<SetupPrompt />` and expanded in the Markdown version of each page that has it.
 * Keep it in step with `@ravex/init` and the public API, and free of ``` fences.
 * The README of ravex-io/ravex has a copy: update it too.
 */
export const setupPrompt = `Add Ravex real-time chat to this app.

Ravex has two packages: @ravex/server attaches a chat engine to a Node.js HTTP server, and @ravex/client connects to it from the frontend. Read the documentation at ${siteUrl}/llms-full.txt before you write code, and don't guess at APIs.

1. Look at the project first. Find where the HTTP server starts, how users log in (session cookie, JWT or something else), and where the frontend lives. If the project already uses a Ravex version below 0.2, upgrade it first.

2. In the directory of the backend's package.json, run the command that fits the app (in a pnpm project, use "pnpm dlx" instead of "npx --yes"):
   - Most Node.js servers: npx --yes @ravex/init --apply
   - Backend and frontend in separate packages: npx --yes @ravex/init --server-only --apply in the backend, then npx --yes @ravex/init --client-only in the frontend.
   - Next.js, a serverless platform, or an app that already uses Socket.IO: npx --yes @ravex/init, then run Ravex as a separate Node.js process that calls attachRavex(3001, { authenticate }). Add a package.json script for it. It doesn't load the framework's .env files, so pass them with --env-file, and run it with tsx if it imports TypeScript.
   The initializer installs the packages and writes setup files in ravex/. With --apply it also attaches Ravex to the server.
   - If it exits with code 1, it prints the reason. When it couldn't find or edit the server, nothing was changed: try again with --entry <file>, or run it without --apply and call attachRavex yourself.
   - If it exits with code 0, follow any notes it prints. A Fastify app needs an explicit host in app.listen: use "127.0.0.1" if it had none.
   - Don't edit or reformat the generated files in ravex/, except authenticate.mjs.

3. If ravex/demo.mjs exists, run: node ravex/demo.mjs
   It must print "Bob received: Hello Bob!".

4. Write the authenticate function. The generated ravex/authenticate.mjs rejects every connection until you do. In a TypeScript backend, write it in the app's own source instead, import it where attachRavex is called, and delete the unused ravex/authenticate.mjs and ravex/authenticate.d.mts.
   - Reuse the app's existing login check. Read a token from handshake.auth.token, or a session cookie from handshake.headers.cookie. With cookies, also reject a handshake.headers.origin that is missing or isn't where the app's frontend is served.
   - In a separate process, framework helpers such as cookies() from next/headers don't work. Call the function that verifies the token or session directly.
   - Return { id, username } for a signed-in user, with id as a non-empty string, and null for anyone else.
   - Never trust user details sent by the client, and don't use insecureTrustClientUser.
   - If the app has no login, stop and ask me how to identify users.

5. If there is a frontend, connect it with createRavexClient({ url, getToken }) from ravex/client.mjs.
   - Connect after the user signs in, not when a module loads, and call client.disconnect() when they sign out. A rejected client doesn't retry, and an open connection keeps acting as the same user.
   - Take the url from the frontend's configuration, or use location.origin when the same server serves the page. With cookies, pass getToken: () => "".
   - Log connection failures with client.rawSocket.on("connect_error", ...), because nothing else reports them.
   - If the frontend has no bundler, follow "Without a bundler" in the documentation.

6. Get room ids from createRoom. The server generates them, so a made-up id such as "general" fails. If it isn't clear which rooms the app needs, create them only in your test and ask me at the end.

7. Test the real app, not only the demo: two signed-in users exchange a message in a room, and a connection without a valid login is rejected. With cookie login, a Node.js test must send the cookie and origin itself; see "Testing from Node.js" in the documentation. Then run the project's own checks.

Follow the project's conventions and keep the change small. Don't build a chat UI unless I ask for one. When you're done, tell me what you changed, how you tested it, and what is left. Also tell me that rooms are lost when the server restarts, that messages aren't stored without a persistence adapter, and that signing out doesn't close chat connections open in other tabs or devices unless the server does it.
`;
