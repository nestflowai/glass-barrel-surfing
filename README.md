# Glass Barrel

**A surfing game that runs in your browser.** Six famous waves on a computer or a phone, and nothing to install.

### [Play it here](https://nestflowai.github.io/glass-barrel-surfing/)

![Gameplay: a surfer in the barrel at sunset, then throwing spray off a turn](media/ride.gif)

Paddle out, catch the wave early, drop in and try to stay in the barrel. Judges score every ride out of 10.

## Where you can surf

![Real photos of the places you can surf](media/beaches.jpg)

These are real photos. The Mentawais one shows a wave in the same islands as Macaronis. The clip at the top is the game.

| Wave | Where | What it's like |
| --- | --- | --- |
| Pipeline | Oahu, Hawaii | Heavy, hollow left, very close to the sand |
| Teahupo'o | Tahiti | The heaviest wave of the six |
| Lower Trestles | California | A clean peak, built for turns |
| Macaronis | The Mentawais, Indonesia | Barrel off the takeoff, then a clean wall |
| Jeffreys Bay | South Africa | A long, fast right. Hold your line and it keeps going |
| Snapper Rocks | Gold Coast, Australia | A quick right over sand |

**Play Now** picks a beach, a swell and a sky for you. **Free Surf** lets you pick the beach, then a ready-made day like Big barrels or Sunset, then the surfer and the board. Press Customize to set the size, the wind, the time of day and the weather yourself. Offshore wind holds the wave up and opens the barrel. Onshore wind makes it crumble.

Want to compete? Turn on Contest under Customize in Free Surf. Three waves a heat, your best two count, and four heats wins the title.

## How to play

| On the wave | Keyboard | Xbox | PlayStation |
| --- | --- | --- | --- |
| Steer. Down for speed, up to climb | WASD or arrows | Left stick | Left stick |
| Pump for speed, tap in a rhythm | F | RT | R2 |
| Crouch, let go at the top to jump | Space | A | Cross |
| Carve hard, held in a turn | J | X | Square |
| Slow down for the barrel | C | LT | L2 |
| Hold the rail, or grab the board in the air | K | B | Circle |
| Spin in the air | Q and E | LB and RB | L1 and R1 |

| Paddling | Keyboard | Xbox | PlayStation |
| --- | --- | --- | --- |
| Paddle. Hold for easy, tap for hard | F | RT | R2 |
| Stand up as the wave lifts you | Space | A | Cross |
| Duck dive, facing the wave | Space | A | Cross |
| Look behind you | B | B, or press the right stick | Circle, or press the right stick |
| Skip ahead | J | X | Square |

V, Y or Triangle changes the camera. N and comma change the song, or right and left on the D-pad. Esc, Menu or Options pauses. G goes full screen.

### On a phone

Hold it sideways. Your left thumb steers: put it anywhere on the left side and drag. The buttons are under your right thumb, and they change with what you're doing.

| When | Buttons |
| --- | --- |
| Facing out to sea | Duck dive (hold it), Paddle, Look back, Skip |
| Facing the beach | Stand up, Paddle, Look back |
| On the wave | Jump, Speed, Hold rail, Slow |
| In the air | Grab, Spin left, Spin right |

Hold Paddle to go easy and tap it fast to go hard. One tap on Jump drives you up the wave and off the lip. Pause is at the top right, and you can change the song from there.

### Tricks and tips

**Hit the lip** by riding up hard to the top of the wave. Go fast enough and you fly off it.

**Grabs.** In the air, hold the grab button and pick a direction. On a phone, hold Grab and drag your left thumb. No direction is an Indy, up is a nose grab, down is a tail grab, left is a Stalefish, and right is a Slob, or a Mute on your back side.

**Three tips for your first wave**

1. Start paddling before the wave reaches you, and stand up as it lifts you.
2. Drop down the face first. That's where your speed comes from.
3. In the barrel, slow down to stay deep. If the foam starts catching you, pump to get out.

On a computer, it's been tested in Chrome on Windows with a keyboard and a controller. Macs and Firefox haven't been tested yet. Phone buttons are the newest part, so if something feels off, tell me which phone you're on.

## Music

Ten songs by real musicians who let anyone use them, as long as they get credit. The name comes up on screen when a song starts, and they're all in [CREDITS.md](CREDITS.md).

## Play it without the internet

Click the green **Code** button at the top, then **Download ZIP**. Unzip it, keep everything in the folder together, and open `index.html`. The downloaded copy also shows short videos of the real beaches, which the web page leaves out so it loads faster.

## How this got made

I'm not an engineer. Claude wrote the code.

It started as one sentence, and what came back looked like a toy. So I played it, told Claude what was wrong, and played the next one. The first version I could play had no speed. Then the water looked fake, so we put our wave next to photos of the real Pipeline and fixed whatever looked the most fake. This is try 37.

The code is Claude's. The surfers' faces were made with Higgsfield. For some beaches, AI set a real photo in motion. The rest of the photos and video are real, and the people who shot them are in the credits.

**The prompt is in [PROMPT.md](PROMPT.md).** It won't give you this exact game, because this one took 37 tries. It's one prompt with what we learned along the way, so you can skip the bad versions. [Here's what it gave a brand new Claude](https://nestflowai.github.io/glass-barrel-surfing/example/) on the first try, with nothing changed.

## Change it

```bash
npm install
node build.mjs
```

That builds `index.html` and the `files` folder again. The code is in `src`. It uses [three.js](https://threejs.org) to draw everything. Each beach is one entry in `src/days.js` plus its pictures, so adding your local spot is a good first change.

Found a bug, or want a wave added? [Open an issue](../../issues) and say which browser you're on.

## Credits

Photos on this page, cropped with the names added: Matt Paul Catalano (Pipeline, also the picture you see when this page is shared), Olivier Dugornay, Ifremer (Teahupo'o), Reed Naliboff (Lower Trestles), Luke Cromwell (the Mentawais), William Veitch (Jeffreys Bay) and City of Gold Coast (Snapper Rocks).

In the game: surf video on the home screen by Luke Cromwell and Daniel Torobekov. Teahupo'o photos by Olivier Dugornay (Ifremer), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), resized, one set in motion with AI. Maps contain modified Copernicus Sentinel data 2024-2026. The surfers' skin comes from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), used under the MIT License. Every photographer, song and license is in [CREDITS.md](CREDITS.md).

## License

The code is [MIT](LICENSE), so you can use it, change it and share it. The photos, video, maps, faces and songs are not part of that. Each keeps its own license, listed in [CREDITS.md](CREDITS.md).

The spots are real places. This game isn't connected to any of them, or to any surf brand or contest.
