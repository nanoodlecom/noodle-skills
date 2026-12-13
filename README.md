# noodle-skills

Give an agent one of eleven ready-made [Nanoodle](https://nanoodle.com/)
workflows. Each folder contains a guide (`SKILL.md`) and an editable
workflow file. The guide tells the agent what to ask for, how to run the
file and what to check in the result.

**Start for free.** [Compare the knight’s poses](https://nanoodle.com/examples/iron-verdict/assets/preview)
in your browser or [make the courier fox walk](skills/character-sprites/SKILL.md#try-a-saved-character-first)
from saved pictures. Try **Walk** and compare frames 3 and 7. Which way
does the nearer glove swing?

You can open and inspect the workflows without a key. A run that calls
models sends inputs to providers and uses your NanoGPT balance. Review
the text, files and prices first.

## Try a poster

Run this command in the root of this repository. The first use of
`npx` may download the Nanoodle command-line tool.

```sh
npx nanoodle inspect skills/poster-generator/workflows/poster.noodle-graph.json
```

Find `Idea` in the inputs and `Poster` in the outputs. The middle step
turns the idea into instructions for the image model. [Open the guide](skills/poster-generator/SKILL.md)
to see the command and examples. To check a poster, look at the location,
time of day and the spelling of any signs.

## Choose a skill

| Task | Input to change | Result to check |
| --- | --- | --- |
| [Design a poster](skills/poster-generator/) | `Idea` | Check the subject, lighting and any lettering in `Poster`. |
| [Restyle a photo](skills/photo-restyler/) | `Photo` and `Style` | Compare the face and composition in `Restyled` with the original. |
| [Write and sing a jingle](skills/jingle-maker/) | `Brief` | Listen to `Jingle` for the exact hook. Measure the actual duration. |
| [Narrate a poem](skills/narrated-poem/) | `Picture` | Listen for details in `Narration` that are actually visible. |
| [Make a short video](skills/video-teaser/) | `Tagline` | Check the movement and last frame in `Teaser`. |
| [Animate a character](skills/character-sprites/) | `Character` | Inspect the parts and joints in the generated animation atlas. |
| [Draft alt text](skills/alt-text-writer/) | `Image` | Compare `Alt text` with the visible text and objects. |
| [Review a screenshot](skills/visual-judge/) | `Screenshot` and `Spec` | Confirm any differences in `Verdict` yourself. |
| [Mock up an interface](skills/ui-mockup/) | `Feature` | Check the controls and labels in `Mockup`. |
| [Describe a pull request](skills/pr-describer/) | `Diff` | Verify each claim in `Final PR body` against the code. |
| [Make a social card](skills/og-card-maker/) | `Post` | Check the crop and spelling in `Hero` and the caption in `AltText`. |

The individual guides give price examples. The CLI reports the cost providers
return for a run. A missing price can leave the total incomplete.

## Install

The commands below use a checkout of this repository. You can use the
workflows directly or copy a skill folder into your agent’s skills directory.
For example, to make the poster skill available to Claude Code for your
user account, run these commands from the repository root.

```sh
mkdir -p ~/.claude/skills
cp -R skills/poster-generator ~/.claude/skills/
```

For a single project, copy that same folder into `.claude/skills/` in
the project. Keep `SKILL.md` and its `workflows/` folder together. Copy
the whole directory again to pick up a newer version.

- Use Node.js 22.23.5 or later in the 22 series, 24.22.3 or later in the 24 series, or 26.13.1 and up.
- Set `NANOGPT_API_KEY` in the environment for model calls. The CLI also accepts a private file with `--env-file`. Keep credentials out of prompts and workflow files.
- To build local character poses, the [character guide](skills/character-sprites/SKILL.md) also uses FFmpeg, ffprobe and a local web server.

To let an agent design its own workflows, see [nanoodle-skill](https://github.com/nanoodlecom/nanoodle-skill).
For an agent that uses MCP, see [nanoodle-mcp](https://github.com/nanoodlecom/nanoodle-mcp).

## Try one from this repo

From the repository root, inspect a jingle without spending credit.

```sh
npx nanoodle inspect skills/jingle-maker/workflows/jingle.noodle-graph.json
```

To generate the poster from the earlier exercise, set your API key and
run the following **paid** command from the same directory.

```sh
npx nanoodle run skills/poster-generator/workflows/poster.noodle-graph.json \
  --input "Idea=a synthwave night market on the moon" \
  --out ./poster-out
```

Open the image in `poster-out`. Can you see both the market and the lunar setting?

## Recovering a run

Check the CLI exit status and the summary’s `errors` before using outputs. A graph with
parallel branches can save one output while another fails. Keep successful media and the
run summary in a separate directory for each attempt.

A timeout or interrupted connection after a paid request does not establish that the
remote job failed or stopped. Check its status before submitting again; another CLI run
starts fresh and can bill again. Avoid automatic whole-workflow retries. For character
sprites, retry extraction locally from saved sources into a fresh output directory before
considering another paid generation.

The repository’s [state machine audit](docs/state-machine-audit.md) describes dependency,
playback, persistence, concurrency and recovery transitions, including test boundaries.

## Design your own

1. Connect the steps in the [editor](https://nanoodle.com/) and name the inputs and results. Choose **Save** to download the JSON.
2. Put the file in `your-skill/workflows/`.
3. Run `npx nanoodle inspect` followed by the path to the file. Copy the input and output names into your guide.
4. Write the exact run command in `SKILL.md`. Give the reader a way to judge success.

A step with a single exposed input uses the step name for that input. For
example, when a wire supplies the main prompt to a step named `Poet`, its
only editable input can be the system prompt. Use the name that inspect
shows, such as `--input "Poet=Write in couplets"`. Leaving the step unnamed
keeps the default input label.

One step can have an input and a result called `Verdict`. The input sets
the role of the reviewer. The result contains the review. See the
[worked example](skills/visual-judge/SKILL.md) and the
[guide to writing skills](https://github.com/nanoodlecom/nanoodle-js/blob/main/docs/agent-skills.md).

## Tests

```sh
npm ci
npm test
```

After installation, the tests run offline. They inspect all eleven workflows,
compare the input and output tables with the files and exercise the model
commands against a local server with simulated replies. They cover steps
that reuse a name for both an input and a result. With FFmpeg and ffprobe
installed, the courier example also builds all 32 poses from saved artwork.
Set `REQUIRE_FFMPEG=1` to fail the test if those tools are missing.

The lockfile installs Nanoodle 0.8.0. The [weekly compatibility check](.github/workflows/latest-executor.yml)
runs the same tests against the latest published package. Check which
version you have with `npx nanoodle --version` if the names differ.

## Limitations

- Model IDs and availability can change. If a model has been retired, pick a replacement in the editor and save the file again. For a single run, use `--set` with the step ID and model, such as `--set "n3.model=MODEL_ID"`.
- Image details, writing and timing vary between runs. Check the result before sharing it. Music and video can take several minutes.
- A new run can incur another charge. Check whether an earlier job finished before trying again.

## Character sprites

The [character workflow](skills/character-sprites/SKILL.md) makes a reference
picture and a sheet of separate parts. A local tool uses those parts to
make eight poses each for standing, walking, attacking and jumping.
[Iron Verdict](https://nanoodle.com/examples/iron-verdict/) shows what a
coding agent built with them. The game code supplies movement, timing
and the three rounds.

## License

[MIT](LICENSE).
