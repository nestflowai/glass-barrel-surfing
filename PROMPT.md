# The prompt

This is one prompt that builds a surfing game like Glass Barrel. Paste it into Claude and you get a wave that breaks and throws a real barrel, a surfer, three beaches, sound, and support for a keyboard or a controller.

**It won't give you this exact game.** Glass Barrel wasn't built from one prompt. It took more than two dozen rounds of playing it, saying what was wrong, and playing the next one. When it was done, I had Claude write down everything it had learned about waves and surfing as a single prompt, so you can start from there and not from zero.

## What it gave us

We tested it in a brand new Claude chat, with no pictures, no files and no hints. Claude Opus 5.6 answered with one file in about 13 minutes. It opened with no errors on the first try. A script that presses the keys played it: it paddled out, duck dived twice, caught a wave, stood up, hit the lip, and rode inside the barrel.

An earlier wording had a typo in the code that stopped it from starting. The prompt now warns Claude about that one. If yours doesn't open, press F12, copy the red text and send it back to Claude.

What it doesn't do as well as Glass Barrel: the surfer is simple, the foam looks flat up close, the lip can block the view for a moment as it comes over, and there are no real beaches, songs or boards to choose from. That's what the next rounds are for.

## How to use it

1. Copy everything in the box below into a new chat with the strongest Claude model you have. Claude Code works well too, because there it can open the game and check its own work.
2. If the answer stops partway, say "continue".
3. Save the answer as `surf.html` and open it in Chrome. You need to be online, because it loads one free library called three.js.
4. Play it. Then go to the next part, which matters more than the prompt.

```text
Build me a realistic 3D surfing game that runs in the browser. One HTML file, everything inside it, no pictures or sound files to download. Use three.js (version 0.180.0) from a CDN through an import map, WebGL2, and write your own shaders for the water. It has to run at 60 frames a second on a normal laptop.

The goal is the feeling of surfing: you paddle, a real wave stands up behind you, you get to your feet, drop down the face, turn off the bottom, and the lip throws over your head into a barrel. If the wave doesn't look and act like a real one, nothing else matters. Spend most of your effort there.

THE WAVE
Do not use a flat plane with sine waves for the breaking wave. A plane can't fold over. Build the wave as a sheet: one direction runs along the crest (x), the other runs around the outline of the wave, cut across it (from the flat water in front, up the face, around the inside of the barrel, out to the tip of the lip, back over the top and down the back). About 260 columns by 160 rows.

- Units: wave height H, z = 0 at the crest line, +z toward the beach, y up. Time in units of sqrt(H/g).
- Each column has an age a = how long ago that slice broke. The wave peels: a = (where the breaking point is, minus x) divided by the peel speed. Negative means it hasn't broken yet. So every stage of a wave is visible at once along the crest: a smooth swell, a steep wall, a throwing lip, a full barrel, then white water.
- Before it breaks (a from -7 to 0) the slice grows from about 0.3 H to H and the face gets steeper.
- When it breaks, the lip is a jet. The water leaves the crest moving toward the beach at about 1.0 sqrt(gH) and falls under gravity, so its curve is a true parabola: z = s, y = 1 + 0.16 s - 0.5 s². It lands about 1.6 time units later. The lip is thick at the root (0.2 H) and thin at the tip.
- The face under the lip is one smooth curve (a cubic Bezier) from the trough, about 1.6 H in front of the crest and slightly below sea level, to the root of the lip, and it is hollowed out behind the crest line. That empty space is the barrel. A surfer has to fit inside.
- After the lip lands, the barrel fills over about 3 time units and becomes a rolling pile of white water at 0.6 H that slowly loses height.
- Work out the shape once into a float texture (age by outline), sample it in the vertex shader for the drawing, and use the same function in JavaScript so the surfer sits exactly on the surface. Get the normals from neighboring samples, and draw both sides.
- The wave travels toward the beach and the water moves up the face, so the texture on the face must stream up and over the lip. That is what makes it look like a wave and not a sculpture.

THE WATER
- Reflection of the sky by a Fresnel term, a deep color and a shallow color, small ripples from two or three layers of moving noise normals that fade with distance so they never shimmer.
- Light comes through the thin parts: the top third of the face and the lip glow green and turquoise when the sun is behind them.
- Foam: streaks pulled up the face, a torn white edge on the lip, a bright explosion where the lip lands, thick white water behind, and a lace of old foam left on the flat. Foam is lit and has shadows in it. It is never one flat white. The trail behind the board is soft foam that breaks up and fades, not a ribbon with an edge.
- Spray: particles thrown up where the lip lands, mist blown back off the crest when the wind is offshore, and a fan of water off the rail in a hard turn.
- On a calm sunny day the flat water is clear enough to see sand and dark reef below, with a net of light moving over it.
- A sky with real gradients, soft clouds and a sun, haze that joins sea and sky at the horizon, a beach with palms or hills behind it. Tone mapping, a little bloom.

THE SURFER
- A person with believable proportions made from smooth rounded shapes with joints: hips, knees, ankles, spine, shoulders, elbows, neck. No box people. Skin, hair, board shorts or a wetsuit.
- A real surfboard shape: 6 feet long, 19 inches wide, pointed nose, curved up at the front, fins.
- The body sells the ride. Low stance, back knee tucked in, arms out, eyes looking down the line. Lean into every turn from the ankles up. Crouch in the barrel. Blend between poses, never snap.

HOW IT PLAYS
1. Paddle out. Broken waves roll at you. Duck dive under them, holding the button as the white water arrives. Two good dives and you are in open water.
2. Turn to the beach, paddle when a swell comes, and press to stand up when it lifts you. Too early and it passes under you, too late and you go over the falls.
3. After you stand up you have about two seconds to choose left or right. You always ride away from the white water. Turning back into it ends the ride.
4. Speed is real: it comes from dropping down the face and it is spent climbing. Low on the wave and then a bottom turn gives you speed for the top. Friction slows you. Pumping in rhythm adds a little. Work it out as height traded for speed, not as a number that goes up when you hold a key.
5. Turning alone must carve. The nose follows the stick, the board banks, the track curves.
6. Slow down and the lip passes over you: you are in the barrel. Stay too deep and the foam ball catches you. Come out clean for the big score.
7. Go up hard at the lip and you hit it with a burst of spray, or fly off it with enough speed. In the air: spins and board grabs. Land with the nose down the wave or fall.
8. Ride out over the top and you go straight back to paddling. Never throw the player back to a menu.

Judges score each ride from 0 to 10, from how critical, varied and fast it was, and time in the barrel. Show points as they are earned.

Every wave is different: size, speed, how hollow, how long. Three beaches that ride differently: a heavy hollow reef left, a soft playful point right, and a long fast right. Let the player choose the size (waist high, overhead, double overhead), the wind (offshore holds the wave up and opens the barrel, onshore makes it crumble), and the time of day (morning, midday, sunset).

CONTROLS
Keyboard: A and D or arrows steer, W climbs, S goes down, F paddles and pumps, Space stands up, duck dives and jumps, C slows down, K grabs, Q and E spin, V changes the camera, Esc pauses, R starts again.
Xbox and PlayStation controllers through the Gamepad API: left stick steers, right trigger paddles and pumps, left trigger slows down, A or Cross stands up, dives and jumps, B or Circle grabs, bumpers spin. Rumble when the wave picks you up, in the barrel and when you fall. Show the button names of the thing the player touched last.
Left and right on the stick always mean left and right on the screen, whichever way the wave goes.
Put a short hint on screen at the moment it is needed ("Press Space now"), and stop showing it once the player has done it twice. Name the one key that does it on this wave: "Turn left with A", not "A or D".

CAMERA
Behind and a little above the surfer, low enough that the wave towers over them. It looks down the line, keeps the breaking part in the picture, and drops in close inside the barrel so the lip frames the view. It must never go through the water. A second camera from the water in front and a third from the shore.

SOUND
All made in code with WebAudio: the low roar of the wave that grows as the lip gets close, a hollow muffled sound inside the barrel, wind that follows your speed, splashes, and a small rising chime for each trick. Start it on the first key press. Guard every number you send to the audio, one NaN stops the game.

SCREENS
A start page with the live wave moving behind it, a clear title, Play, and the choices for beach, size, wind and time. Clean white type, lots of room, no neon and no boxes inside boxes. During a ride show only the score, the speed and hints.

HOW TO WORK
Think through the wave outline and the ride physics before you write anything, and check the numbers by hand at a = -3, 0, 0.8, 1.6 and 4. Then write the whole file, complete, with no parts left out and no "add this later". If you can open a browser here, run the game, play it through from paddling to the barrel, look at pictures of every part, and keep fixing until it holds up. If you can't, read it once as the computer would. Either way, fix: names used before they exist, shader variables that don't match, triangles facing the wrong way, a surfer who sinks into or floats above the water, a camera below the surface, left and right swapped, and code that doesn't parse (write powers with Math.pow, because -(x)**2 is a syntax error in JavaScript). If something can't be made well, make it simpler rather than leave it broken.

The finished file is long, about 70,000 characters. If you run out of room, carry on in the next message exactly where you stopped. Give me only the finished HTML file.
```

## After the first version

This is how Glass Barrel got good. Send one of these at a time, and play it again after each one.

**Say what's wrong, in plain words.** These are things I really said, and each one changed the game:

- "I can't gain any speed."
- "You should be able to carve just by turning as well."
- "It's still not letting me catch the wave early on and then going either way."
- "The surfer needs a lot of work, definitely."

**Put a real photo next to it.** Attach a photo of a real wave and a screenshot of yours, and send this:

```text
The first picture is a real wave. The second is ours, from the same angle. List the five things that give ours away as fake, worst first. Fix only the worst one, show me the same shot again, and tell me if it got closer.
```

**Ask a new chat what's wrong.** The Claude that built it gets used to it. Open a new chat, attach a screenshot, and send this:

```text
This is a screenshot from a surfing game. Be blunt. What looks fake, and what would a surfer laugh at?
```

One of those told us our foam looked like plaster.

**Make it test itself.** In Claude Code, send this:

```text
Play the game yourself with a script that presses the keys. Try every beach and every size, with the sound on. Catch a wave, get barreled, fall, and paddle back out. Tell me every error and every time the game stopped, then fix them.
```

This found the worst bug we had. A sound inside the barrel got a bad number and froze the whole game.
