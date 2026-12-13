---
name: character-sprites
description: Turn a humanoid character description into a 2D game prototype with transparent idle, walk, punch and jump animations, a sprite atlas, timing metadata and an interactive preview. Use when a coding agent needs animated character art for a side-view game.
---

# Character sprites

Generate a canonical character and a matching sheet of separate body parts. Local code removes the background, places joints and bakes a cutout rig into 32 transparent frames. Reusing parts preserves identity across frames and makes opposite-leg motion deterministic. Inspect the resulting motion before integrating it.

## Scope

One right-facing humanoid, eight frames each for idle, walk, punch and jump. Left-facing playback mirrors the art. Limbs are rigid cutouts without articulated elbows or knees: suitable for game prototyping, with visible foot tilt and possible sliding. This does not supply hand-drawn animation, additional camera directions, hitboxes or jump physics.

Prefer simple readable silhouettes without held weapons, wings, trailing cloth or disconnected accessories. Magenta and nearby pink/purple hues are reserved for background removal. If these colors are essential to the requested character, adapt the matte/extraction first; do not silently change their design.

## Try a saved character first

Start in `skills/character-sprites` with Node 22.23.5+, 24.22.3+ or 26.13.1+ and
FFmpeg, including ffprobe. Python 3 serves the preview. This exercise uses local
files and needs no provider account.

```sh
node scripts/rig.mjs examples/courier-fox/run.json ./fox-pack
python3 -m http.server 8080 --bind 127.0.0.1 --directory ./fox-pack
```

Open [the preview](http://127.0.0.1:8080/preview.html).

1. Choose **Walk**. If the preview starts paused, choose **Play**. Watch one foot against the ground line through a full cycle. Look for sliding or a gap under the foot.
2. Select **Frame 3**, then **Frame 7**. Selecting a frame pauses the preview and shows its filename. Watch the brown glove on the arm closest to you. It swings from in front of the fox to behind it.
3. While paused, choose **Jump poses**. Compare the crouch, lift and landing. The game supplies the height of the jump.
4. Choose **Mirror left**. The fox now looks left. The shoulder strap slopes the other way. To move the fox, focus the preview by clicking it or pressing Tab until it has an outline. Use the left and right arrows to walk and Space to attack.

Stop the server with Ctrl+C. Use a new output folder for another build.

Compare the [reference](examples/courier-fox/reference.jpg) with the
[parts](examples/courier-fox/parts.webp) from [Nano Maxi’s original run](https://subnano.ai/@nano_maxi/a-game-hero-for-24-cents-of-nano-tail-sold-separately-nanoodles-character-sprites).
The tail disappeared from the parts sheet, so it is missing in all 32 frames.
Check the torso, silhouette and costume before adjusting pivots. To try a new
drawing, [open the fox in Nanoodle](https://nanoodle.com/#field=fox-parts).

## Generate

To create new pictures, install the Nanoodle CLI (0.4 or newer) and set
`NANOGPT_API_KEY` in the environment. The description and reference go to
NanoGPT. Keep credentials and raw CLI summaries containing account details
private. Run from this skill directory with the requested description.

```sh
npx nanoodle run workflows/character-rig.noodle-graph.json \
  --input 'Character=A compact furnace knight with an ivory helmet, amber visor, navy armor, short red scarf, brass gauntlets and heavy boots. Outlined 2D platformer art. No weapon or wings.' \
  --out ./character-raw --timeout 360000 --json > run.json
node scripts/rig.mjs run.json ./character-pack
python3 -m http.server 8080 --bind 127.0.0.1 --directory ./character-pack
```

Open `http://127.0.0.1:8080/preview.html`. Any static server works. The workflow uses one text call and two image calls. The tested Muse reference and parts calls cost $0.01 each; future pricing and latency can differ. Report actual run costs and targeted retries separately. Do not start duplicate requests while an earlier request is still running.

## Inputs

| Key | Purpose |
|-----|---------|
| `Character` | Character description; defaults to the included furnace knight. |
| `Character designer` | Optional system prompt for the character prompt writer. |

## Outputs

The workflow saves `Reference.<ext>` and `Rig parts.<ext>`; their local paths are in
`outputs.Reference` and `outputs["Rig parts"]` in `run.json`. Use those reported paths,
then run the local rig to build the animation pack.

## Deliver

- `frames/`: 32 RGBA PNGs, 256×256; `idle_00`–`idle_07`, `walk_00`–`walk_07`, `attack_00`–`attack_07`, `jump_00`–`jump_07`.
- `atlas.png`: 2048×1024, eight columns and four animation rows.
- `atlas.json`: Phaser-style frame rectangles and normalized pivots. The custom `animations` entries contain ordered frame names, millisecond durations and `repeat` (-1 loop, 0 one-shot). Engine integration must read these explicitly.
- `preview.html`: playback, speed, pause, frame scrubbing, background inspection, mirrored facing, arrow-key movement and Space punch.
- `parts/` and `rig-config.json`: extracted artwork and editable proportions/joints.
- `qa.json`: mechanical checks and outstanding visual review.
- `sources/`: original reference, parts sheet and sanitized run metadata for offline reuse.

Use the manifest pivot at (128,236) within each frame. Do not center each pose by its visible bounding box. No runtime rig library is required: the output is baked PNG frames.

## Inspect and optimize

Watch each action at normal and slow speed, including the loop seam. Check shoulder/hip overlap, opposite leg phases, feet meeting the ground, a readable punch, stable character identity and alpha edges on light/dark/checker backgrounds. Mechanical checks do not establish animation quality. Record visible limitations in the handoff.

Adjust proportions and joints locally before spending on regeneration:

```sh
node scripts/rig.mjs run.json ./character-adjusted ./character-pack/rig-config.json
```

The output directory must not already exist. Each build stages its files beside the destination and publishes the complete pack with a directory rename. A failed build leaves the destination absent and removes its temporary folder; rerun from the same saved sources into a fresh destination. Concurrent builds cannot overwrite a completed pack. An interrupted process may leave a hidden temporary folder (`.<destination>-*`); remove only that abandoned folder after confirming the process has stopped. Keep the last complete pack until the new one passes review.

Edit the saved configuration: `heights` sets each part's pixel height; `pivots` sets normalized [x,y] positions within each cropped part; `joints` sets [dx,dy] offsets from the hip for near/far shoulders and hips. The same part scale is reused across all frames. The script detects blank gutters around the sheet center, removes reserved magenta including enclosed gaps, and rejects empty or clipped output. It cannot identify incorrect anatomy automatically.

To reuse saved sources without API calls, change into `character-pack/sources` and invoke the absolute path to `rig.mjs` with `run.json` and a new output directory. Relative source paths resolve from the current working directory.

If a part is missing or malformed, regenerate only the parts edit from the saved reference. Keep the successful reference; record retry cost. Start with one run and one targeted improvement unless broader experimentation is authorized. The included furnace-knight experiment validates this method for one design; other proportions require review and may need configuration changes.

## Jump integration

The eight jump poses cover anticipation, rise, apex, fall and landing; `animations.jump.phases` gives their indices. These are pose frames without a baked jump trajectory. Apply gravity to the character world position and select a pose from vertical velocity and ground contact. For a heavy game feel, the arena example uses strong downward acceleration, a short airborne window and a landing recovery. Keep the ground pivot consistent; do not derive world height from each pose silhouette. The animation lab previews the poses in place.

## Worked example: Iron Verdict

[Inspect the knight’s frames](https://nanoodle.com/examples/iron-verdict/assets/preview) · [Play the prototype](https://nanoodle.com/examples/iron-verdict/) · [Download the original code and assets](https://nanoodle.com/examples/iron-verdict/iron-verdict.zip)

Choose **Walk**, then choose frames 3 and 7. Watch the nearer gold glove change sides. In the game, the same drawings also move across the stage.

Goal: “Create a furnace knight, then build a harsh side-view arena fighter around its animations. Make jumps heavy and hits readable through hit-stop, knockback and impact effects. Include victory, defeat and restart.”

The graph generated the reference and separate parts; this skill baked the transparent frames and atlas. The coding agent then built movement, gravity, punch/heavy/slam combat, enemies, three rounds and impact effects in a browser game. It added the jump poses and tuned gameplay locally, reusing the original artwork without another API call.

Use this as an integration reference: load the atlas once, preserve its ground pivot, select jump poses from physics state, and tune impact in game code. Test victory, defeat and restart as well as animation playback. Generating the graph alone does not build a game. Rigid limbs and mirrored facing remain prototype limitations.
