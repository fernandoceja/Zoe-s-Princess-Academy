# Walking beyond the trail

## What I played on production before editing

I started on [play.zoebonanza.com](https://play.zoebonanza.com/starlight-quest/) in Chromium with touch emulation. The [540×958 plaza](liveplay.jpg) and [958×540 view](livewide.jpg) both drew Zoe and the buildings. I couldn't reproduce the black oval. These are browser screenshots at varying pixel densities, including a lower-density session for software rendering. They aren't captures from a Duo.

The [tutorial](livestart.jpg) mentioned the joystick and taught dragging. I [tapped empty ground](livetaps.jpg) in two places and couldn't tell whether the game had heard me. I dragged the lower-left crown south, away from Belle, then held A, D, W and S to try both directions on each axis. The [Rapunzel prompt and Belle arrow](livesouth.jpg) felt like two people giving opposite directions. I pushed [west near the meadow](liveedge.jpg) and against the edge west of the Library. I saw the edge warning there. By the time I took [this screenshot](livewall.jpg), the text had faded and a castle roof had swallowed Zoe. I didn't finish Belle's quest or reproduce the exact post-completion sequence.

I [paused](livepause.jpg), resumed, used the map and flew to Whispering Library. The [map fit at 540×958](livemap.jpg), but at [360×640](liveshortmap.jpg) I had no clue how many more lands I could reach. The bouncing talk target was hard to hit consistently. I opened [Belle's dialogue](livetalk.jpg). Looking at [p _ n](liveq1.jpg), I could justify both “pan” and “pen” without audio. I picked [u](livewrong.jpg), retried with [e](liveanswer.jpg) and got a star. I tapped outside [question two](livestuck.jpg) and stayed stuck until I found [Back to world under Pause](livequestpause.jpg). I saw no counter overlap in that question capture. I flew back, collected gems and reloaded on the same origin. [One star and seven gems](livebank.jpg) were [still there](livereload.jpg).

## Changes and limits

* The old path and clearing projection could reverse held input and then stop it. One meadow now allows crossing the grass. The same perimeter drives collision and one [instanced row of daisies](finaldaisy.jpg). On approach Zoe hears “The flowers mark the edge. Walk along them!” Outward speed eases over two seconds' worth of distance. Along-edge and inward input stay available. The castle shrinks when it would block the player.
* Drag to walk. A crown demonstrates it. Short taps get a ring and missed taps get a reminder. Deferring interactions until release prevents starting a conversation by beginning a drag. The arrow and sparkle trail share the local destination. An explicit map walk remains active on departure.
* [Steady, centered prompts](finalbelle.jpg), a separate top strip for [Later and Pause](finallater.jpg), [More lands](newmap.jpg) to reach the [last row](newmore.jpg), and pictures or [captions](finalquestion.jpg) for listening practice. Test words stay hidden. Existing daily gems now appear on narrow screens. Same-day saves already worked here. A failed storage write now warns the family. A different browser, preview origin or new day can show different gems.
* The canvas follows its container. Initialization, shader, empty buffer, draw and context failures have a [retry screen](newlost.jpg). I forced unavailable WebGL and lost a running context. Both showed recovery. A valid GPU buffer silently composited black still needs device evidence. No per-frame pixel reads. [Local portrait](newportrait.jpg) and [landscape](newwide.jpg) show the built game.
* The production assembler excludes this hidden review directory. No changes to quest data, rewards, wardrobe, voice assets, save schema, hosting or workflows.

## Fernando's Duo check · about 105 seconds

1. **0–15 s** Start in portrait, rotate and return. Check for Zoe, buildings, star count and daily gems.
2. **15–40 s** Tap grass, drag the crown away from Belle, then walk sideways. Follow the daisies, listen for the explanation and turn back.
3. **40–60 s** Open the map, scroll to the last row, then fly to the Library. Check for one destination and a steady talk button.
4. **60–90 s** Mute, talk, choose Later, re-enter, answer a question and pause. Resume and leave via Later.
5. **90–105 s** Collect a gem and reload in the same tab. Compare both counters. If the world goes dark, capture the orientation, browser version, quality setting and any retry screen.
