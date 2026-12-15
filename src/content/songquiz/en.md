# SongQuiz
You paste a link to a Spotify playlist, invite your friends, and everyone hears a clip and tries to guess the song or the artist. I started it in 2021, with Svelte, Node.js, and Socket.io to keep the rooms in real time.

![A round of SongQuiz: four songs to choose from, and Levyks in last place](songquiz-ingame.webp)

## Is the code pretty?
No. But I was just starting out, and it was a really fun project to build. It's how I learned Svelte. In my defense, it was 2021, before AI: every hack in there was lovingly made by hand.

I liked the idea so much that I kept rewriting the game to try new things: TypeScript, Elixir, Kotlin, and even a Flutter app.

![The final results, with Levyks still in last place](songquiz-results.webp)

And before you point it out: yes, I'm in last place in both pictures. In my own game.

## Can I play it?
Sadly, Spotify ended our fun. In late 2024, it deprecated the exact part of its API that the game relied on: the 30-second song clips. Without them the game stopped working, and I gave up on the rewrites.

The code is still up. View it at your own risk: [Levyks/SongQuiz](https://github.com/Levyks/SongQuiz)
