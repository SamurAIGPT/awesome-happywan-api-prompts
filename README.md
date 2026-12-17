# Awesome HappyWan API Prompts

An original prompt library and practical API notes for HappyWan 1.0 / Happy-Wan 1.0 API video workflows on MuAPI.

> **API status updated 2026-12-07:** MuAPI now serves 15 dedicated HappyWan endpoints: `happywan-*` (standard), `happywan-prime-*` and `happywan-spicy-*`, each in five modes (text-to-video, image-to-video, reference-to-video, video-edit, extend). Clips run 2-45 seconds at 480p-1080p; reference-to-video takes up to 10 images, 5 videos and 5 audio files. See the [HappyWan page](https://muapi.ai/happywan), the [HappyWan Spicy page](https://muapi.ai/happywan-spicy) and the [Python client](https://github.com/Anil-matcha/HappyWan-API) for exact request fields.

HappyWan is MuAPI's label for a set of video workflows presented alongside Wan 3.0 and HappyHorse 1.1. This guide does not make claims about the underlying model architecture. For request examples that can be checked against current schemas, see the Wan 3.0 and HappyHorse 1.1 sections below.

## Contents

- [Prompting framework](#prompting-framework)
- [Prompt library](#prompt-library)
- [Reference-guided prompts](#reference-guided-prompts)
- [HappyWan route status](#happywan-route-status)
- [Runnable sibling API examples](#runnable-sibling-api-examples)
- [Iteration tips](#iteration-tips)
- [Sources](#sources)

## Prompting framework

For a text-to-video prompt, describe the scene in this order:

```text
subject + action + setting + shot/camera + light/style + timing + sound + constraints
```

For image-to-video, the source image already establishes the visible scene. Focus the prompt on what should move, how the camera should move, and what must stay consistent. For reference-to-video, state the role of each reference in plain language. Use reference tags such as `@image1` only if the selected model's documentation says it accepts them.

Keep each shot to one main action and one camera move. Break a longer sequence into numbered beats. Avoid piling on unrelated style keywords.

## Prompt library

The prompts below are model-agnostic creative examples. Adapt the pacing and detail to the selected route and its documented duration limits.

### Cinematic stories

1. **Last ferry at blue hour**

   ```text
   A deckhand unties the last ferry of the evening as a passenger steps aboard. Begin in a wide view of the quiet harbor, track beside the passenger, then settle on the wake as the ferry pulls away. Blue-hour sky, warm cabin windows, restrained documentary mood. Water and low engine rumble only; no titles or logos.
   ```

2. **Monsoon tea stall**

   ```text
   A tea seller pours steaming chai into a small glass while rain runs off the awning of an old city stall. Hold a close view of the pour, then gently pull back to reveal scooters passing through reflected streetlights. Warm tungsten against cool rain, natural street ambience, believable hands and liquid. No readable signs or added text.
   ```

3. **Mountain rescue at dawn**

   ```text
   Two trained adult rescuers guide a tired hiker along a marked mountain trail at first light. A medium side-tracking shot follows their careful steps, then tilts to the ridge as clouds open. Pale gold sunrise, cold breath in the air, realistic pace and footing. Keep all three people visible and their clothing consistent.
   ```

4. **A quiet station reunion**

   ```text
   Two adult friends spot each other across a nearly empty railway platform and walk together for a brief embrace. Start wide, move slowly toward them, and stop at a respectful medium shot. Soft morning light, understated expressions, natural movement. Distant train ambience only; no dramatic slow motion or captions.
   ```

### Product and advertising

5. **Fragrance on dark stone**

   ```text
   A clear glass fragrance bottle stands on a dark stone plinth. A narrow beam of light travels across the bottle as the camera makes a slow, controlled quarter-orbit. Deep charcoal background, precise reflections, premium studio look. End on a steady hero frame. Preserve the bottle shape and leave the label blank; do not invent lettering.
   ```

6. **Coffee before the rush**

   ```text
   Close-up of espresso flowing into a ceramic cup; crema settles as a spoon rests beside it. Slowly pull back to reveal a quiet cafe counter in soft morning window light. Gentle steam, tactile ceramic, warm neutral color. Espresso machine hiss and cup sounds only; no music or text.
   ```

7. **Trail shoe, wet pavement**

   ```text
   A runner jogs through a city park just after rain. Begin low on the shoes meeting wet pavement, then rise into a smooth side track that keeps the runner in frame. Cool overcast light, small water splashes, realistic stride. Keep the same shoe color and design throughout; no visible brand marks.
   ```

### Nature and documentary

8. **Kingfisher dive**

   ```text
   A kingfisher waits on a reed above a still lake, dives once, then returns to the same perch with a small fish. Locked telephoto composition with the full dive visible, soft overcast morning light, subtle ripples. Natural bird and water sounds only. One bird, one dive, no extra wildlife.
   ```

9. **First light in the greenhouse**

   ```text
   Condensation beads on greenhouse glass as a gardener opens a vent and checks a row of young tomato plants. Start macro on a water droplet, then ease back to a medium view of the plants. Fresh morning light, rich greens, quiet working rhythm. Keep plant spacing and greenhouse structure consistent.
   ```

### Fashion and lifestyle

10. **Linen in the courtyard**

    ```text
    An adult model walks through a sunlit courtyard in a loose ivory linen outfit. Begin full length and track parallel as the fabric moves in a light breeze, ending on a natural turn toward the doorway. Soft editorial daylight, gentle shadows. Preserve face, hair, garment color, and fit; no wardrobe change.
    ```

11. **Ceramic artist at work**

    ```text
    An adult ceramic artist shapes a bowl on a pottery wheel, steadying the rim with both hands. Start close on the wet clay, then make a slow half-orbit to reveal the workshop. Warm side light, tactile clay texture, patient documentary pacing. Keep the bowl centered and the artist's hands anatomically natural.
    ```

### Fantasy and animation

12. **Paper boat in a rain gutter**

    ```text
    A small folded paper boat drifts through a shallow rain gutter, passes a fallen red leaf, and comes to rest beside a curb. Follow at water level in one smooth move. Handmade paper texture, gentle stop-motion charm, soft grey daylight. Preserve the same folded shape and keep the water flow believable.
    ```

13. **Lantern fox**

    ```text
    A small fox made from glowing paper lanterns walks through a quiet bamboo grove at night. The camera pans slowly with it as warm light flickers across the leaves. Whimsical handcrafted animation, deep indigo background, delicate paper seams. Keep the fox's silhouette and lantern colors consistent.
    ```

### Social and vertical video

14. **Three-step recipe opener**

    ```text
    Vertical overhead video of hands assembling a fresh vegetable wrap: spread sauce, layer crisp vegetables, roll once, and slice in half. Keep the ingredients centered and each action clearly visible. Bright window light, clean counter, quick but legible movement. No packaging, captions, or extra ingredients.
    ```

15. **Balcony travel reveal**

    ```text
    From behind, an adult traveler opens wooden balcony shutters and steps aside to reveal a quiet coastal village at sunrise. Ease around one shoulder into a wide view. Stable camera, warm natural color, distant seabirds. Leave uncluttered sky near the top for later title placement; do not add text.
    ```

### Multi-beat sequence

16. **Seed to harvest**

    ```text
    Create four clear beats in the same small garden, preserving the camera direction and natural light progression:
    1. Close-up: hands press one seed into dark soil.
    2. Match cut: a small sprout appears after rain.
    3. Medium shot: the plant grows beside the same wooden stake.
    4. Close-up: ripe tomatoes are picked and placed in a basket.
    Grounded documentary style. No time-lapse distortion, extra plants appearing, or text.
    ```

## Reference-guided prompts

Use the model's documented reference fields for media. Keep the prompt focused on the role of each image rather than assuming a special token syntax.

- **Character plus location:** “Use the portrait reference for the adult traveler's face, short curly hair, olive jacket, and canvas bag. Use the station reference for the tiled platform and cool morning light. Show the traveler walking toward the train in one medium tracking shot. Keep the outfit and platform layout consistent.”
- **Product plus material:** “Use the product reference for the backpack's exact shape, seams, color, and hardware. Use the second image only for the wet mountain setting and overcast light. Show the bag on a stone ledge as light rain collects on the fabric. Do not add a logo or change the proportions.”
- **Style only:** “Use the supplied image as a color and texture reference: dusty rose, deep teal, matte paper grain, and soft edge lighting. Create a quiet flower market at dawn. Do not reproduce the reference's people, objects, or composition.”
- **Motion reference:** “Use the supplied clip only to guide the slow camera orbit and the dancer's timing. Keep the adult dancer, costume, and dark stage from the image reference. Do not copy faces or add performers.”

## HappyWan route status

| Workflow | Standard route | Prime route | Spicy route |
| --- | --- | --- | --- |
| Text to video | `happywan-text-to-video` | `happywan-prime-text-to-video` | `happywan-spicy-text-to-video` |
| Image to video | `happywan-image-to-video` | `happywan-prime-image-to-video` | `happywan-spicy-image-to-video` |
| Reference to video | `happywan-reference-to-video` | `happywan-prime-reference-to-video` | `happywan-spicy-reference-to-video` |
| Video edit | `happywan-video-edit` | `happywan-prime-video-edit` | `happywan-spicy-video-edit` |
| Extend | `happywan-extend` | `happywan-prime-extend` | `happywan-spicy-extend` |

All three tiers share one request shape: `prompt`, `resolution` (`480p`/`720p`/`1080p`), `aspect_ratio`, `duration` (2-45 seconds, or `-1` to let the model choose), `audio`, plus `image_url` / `last_image` (image-to-video), `images_list` / `videos_list` / `audios_list` (reference-to-video), or `video_url` (edit and extend). Billing is per second: standard $0.05 / $0.10 / $0.20, Prime $0.075 / $0.15 / $0.30, Spicy $0.0575 / $0.115 / $0.23 at 480p / 720p / 1080p. Edit, extend and video references also bill the input-video seconds. Confirm current rates in the API reference before building against them.

### HappyWan Prime 4K: SDR and HDR prompts

HappyWan Prime (and HappyWan Prime Spicy) now render **4K** in **SDR** or **HDR**. Send `"resolution": "4K"` to a `happywan-prime-*` route and add `"dynamic_range": "hdr"` for HDR (default `"sdr"`; HDR is 4K only and returns a 10-bit H.265 MP4). At 4K, text-to-video and reference-to-video also accept the `UHD` (3840x2160) and `DCI` (4096x2160) `aspect_ratio` values; image-to-video should stay on `adaptive`. 4K is $0.55 / second in SDR and $0.633 / second in HDR on Prime ($0.6325 / $0.728 on Prime Spicy). Standard and Spicy stay at 480p-1080p.

```json
{"prompt": "A glass skyscraper at sunset, sun flare on the windows, deep shadows in the street below", "resolution": "4K", "dynamic_range": "hdr", "aspect_ratio": "UHD", "duration": 5}
```

HDR rewards scenes with a wide brightness range, so write the light into the prompt:

- **Specular highlights:** “A chrome motorbike on wet asphalt at night, sharp highlights on the tank and mirrors, deep blacks around it, slow push-in.”
- **Sun and shadow:** “A narrow alley at golden hour, bright sun streaking between buildings, rich detail in the shaded doorways, handheld walk-through.”
- **Neon and dark:** “A rainy neon street, saturated signs reflecting in puddles against a dark brick wall, slow dolly forward.”
- **Fine texture (works in SDR too):** “Macro shot of a weathered leather jacket, visible stitching and grain, soft window light, shallow depth of field.”


MuAPI uses an `x-api-key` header and asynchronous submit-and-poll jobs. Spicy is a separate model tier, not a moderation bypass; output must comply with MuAPI's terms.

## Runnable sibling API examples

These examples use Wan 3.0 and HappyHorse 1.1 routes. Their field names differ from the `happywan-*` routes above, so do not copy them and only swap the route name.

### Wan 3.0 text to video

```bash
curl -X POST https://api.muapi.ai/api/v1/wan3.0-text-to-video \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A quiet coastal train passes through morning mist, viewed from a steady wide shot.",
    "resolution": "720p",
    "aspect_ratio": "16:9",
    "duration": 5
  }'
```

### HappyHorse 1.1 reference to video

This route accepts 1–9 reference image URLs in `images_list`; its checked schema lists 720p/1080p, five aspect ratios, and 3–15 seconds.

```bash
curl -X POST https://api.muapi.ai/api/v1/happy-horse-1.1-reference-to-video \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Use the first reference for the adult character and the second for the harbor. The character boards the ferry in a slow medium tracking shot.",
    "images_list": [
      "https://example.com/character.jpg",
      "https://example.com/harbor.jpg"
    ],
    "resolution": "720p",
    "aspect_ratio": "16:9",
    "duration": 5
  }'
```

For either sibling route, store the returned `request_id` and poll:

```bash
curl https://api.muapi.ai/api/v1/predictions/REQUEST_ID/result \
  -H "x-api-key: YOUR_API_KEY"
```

Keep API keys in environment variables or a secret manager; never commit them. Check the current MuAPI docs for the complete response shape and any changes to model limits.

## Iteration tips

- Lead with one subject and one main action.
- Give the camera one clear move: lock off, pan, track, tilt, orbit, or push in.
- State what should remain unchanged: face, clothing, product shape, prop, or location.
- Break multi-step action into short numbered beats.
- For image-to-video, describe motion instead of repeating every visible detail in the source frame.
- For references, assign each image one job and use plain-language descriptions of those roles.
- Change one prompt element per iteration so you can tell what helped.
- Treat duration, resolution, audio, aspect ratio, seeds, and reference counts as API settings only when the selected route's schema documents them.

## Sources

- [MuAPI HappyWan page](https://muapi.ai/happywan)
- [MuAPI Wan 3.0 API](https://muapi.ai/wan-3)
- [MuAPI API quick start](https://muapi.ai/docs/quick-start)
- [Anil-matcha HappyWan API project](https://github.com/Anil-matcha/HappyWan-API)
- [MuAPI model API reference](https://muapi.ai/docs/api-reference)

## Contributing

Contributions are welcome. Submit original prompts or API details with a direct provider source. Label prompt observations separately from endpoint specifications, and include a verification date when adding route fields or limits.

## License

MIT. See [LICENSE](LICENSE).

<sub>Keywords: HappyWan 1.0 API, Happy-Wan 1.0 API, Happy Wan 1.0 API, HappyWan 1.0, Happy-Wan 1.0, HappyWan API, Happy-Wan API.</sub>
