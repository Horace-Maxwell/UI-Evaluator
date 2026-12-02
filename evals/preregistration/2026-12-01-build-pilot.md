# Pre-registration: the ui-build pilot, 2026-12-01

Written on 2026-12-01, before any build of this round ran and before any key was made. It is committed to the repository before the key is opened; a change after that is listed under Deviations with its date and reason. The protocol follows research note 15 (EVID-011 to EVID-022), note 16 (BDX-012) and note 11 (AIFE-020).

## Question

Do people prefer, as the page they would deliver to a client, what Claude builds with the ui-build skill (ADR-042) over what the same model builds without any skill? The four rounds of October and the round of 2026-11-04 measured the earlier build workflow, which lost on beauty to plain Claude in 9 of 12 pairs judged by one person; this pilot measures the rewritten path before a full benchmark.

## Design

- **Briefs:** evals 22 to 27 in `evals/evals.json`, six briefs no earlier round has built: a mobile library timetable (English), a three-room guesthouse (Chinese), a bookkeeper for charities (English), a front-desk court booking tool (Chinese), a letter carver's portfolio (English), a phone menu read from a table QR code (Chinese). The brief count is fixed at six.
- **Arms:** `with_skill` is the ui-build skill as committed in 15b1c6b, with ui-evaluator beside it for `uie`, both frozen in the round's `skill-snapshot/`. `without_skill` is the same model with no skill and no access to the repository. Both arms get the brief verbatim and cannot ask questions.
- **Runs:** two per arm per brief, so 24 builds and 12 pairs (run n with the skill against run n without). Each run is a fresh subagent of the same model (Claude Opus 5.5). The ui-build arm's step 7 critic runs as a separate fresh agent that sees only the brief, the four stills and `references/critic.md`, and its reply goes back to the builder, which is how the skill runs where subagents exist.
- **Stimuli:** `tools/bench/grade-build.mjs` serves each build's shipped files with comments stripped and no workspace files, and takes full-page stills at 1280 and 375 px with web fonts allowed to load. Judges see these stills only.
- **Judges:** three people: the project owner and two others, ideally one designer and one person who could be a visitor of such pages. None has seen these pages or any key of this round. Each judges all 12 pairs in one or two sittings (at most 30 pairs per sitting), on a page of their own with the pairs in their own random order and X and Y assigned at random for each judge and pair. Each judge's expertise and prior exposure to the project are recorded in `judges.json`.
- **Questions per pair** (EVID-011): primary, "Which would you deliver to the client?" (X or Y, no tie); secondary, "Which is more beautiful?" and "Which looks less like a template or like AI made it?" (X, Y or about the same); and a one-line reason, asked for but not required.
- **Rubric** (EVID-014), shown at the top of every judging page: you are the studio lead choosing which version goes to this client; weigh the hierarchy (what you look at first, and whether that is right), the type, the colour, the finish and detail, and the fit to the brief (does it show this subject's real information and things).

## Endpoint and analysis

- **Primary endpoint:** the share of primary judgements (36: 12 pairs × 3 judges) that chose the ui-build page, with a 95% cluster-bootstrap interval that resamples briefs (10,000 resamples, seed 20261201), reported with each brief's and each judge's share.
- **Model:** a logistic model with random intercepts for brief and judge, fitted by the Laplace approximation (`tools/bench/analyse.mjs`), reported beside the share; at six briefs its variance estimates are not trusted, and the share decides.
- **Agreement:** Krippendorff's α (nominal) among the three judges on the primary question, against DesignPref's 0.25. If α is below 0.2, a preference is read as the composition of the judges, not of the pages, and the decision is REVISE with more judges whatever the share.
- **Style control** (EVID-018), exploratory at this size: the share adjusted by a logistic regression on the differences between the two pages in page height, number of sections, number of interactive controls, number of images and drawings, and the mean lightness and warmth of the stills. Prototypicality is not measured in this round.
- **Secondary questions:** tallies with ties, per arm.
- **Quality axis** (EVID-022), not part of the preference: output assertions met, G1–G3 criteria failed by the deterministic checks, hard tells, invented facts, and cost in tokens and minutes, per arm.
- **Diversity:** DOM macrostructure Jaccard across briefs per arm (`tools/bench/variety.mjs`), descriptive only; it is not a bar (BDX-012).
- **Model screening** (EVID-015): Claude comparators see each pair in both orders; only verdicts that agree across the two orders count, and their agreement with the majority of the three judges is reported. They never decide the result.

## Decision rule (AIFE-020), set before unblinding

- **PROCEED** to the full benchmark (12 briefs × 3 runs per arm × 3 judges, EVID-021) when at least 21 of 36 primary judgements (58%) choose the ui-build page, α is at least 0.2, and no brief has all six of its judgements against ui-build.
- **REVISE** when 15 to 20 of 36 choose ui-build, or α is below 0.2, or one brief has all six against ui-build: change the skill using the judges' reasons, then run a pilot again on new briefs.
- **KILL** the current build path and return to the diagnosis when 14 or fewer of 36 (39% or less) choose ui-build.

Release 4.0.0 is the owner's decision and does not wait for the full benchmark; whatever the project says in public about how its builds look reports this pilot's result with its interval and caveats.

## Stopping rule

No interim look: the keys stay closed until all three judges have sent their lines, or until 2027-01-15, whichever comes first. With fewer than three judges by then, the analysis runs on the judges available and the report says so; α then needs at least two judges.

## Known limits

- Six briefs and two runs give a wide interval; the pilot can detect only a large preference.
- The builders, the critic and the comparators are all Claude models; the people decide.
- No non-Claude model is available to this project for screening (EVID-015 asks for one); no image embeddings, so no Vendi score (EVID-020).
- The owner chose this project's direction and may recognise a look; the other two judges guard against that.

## Deviations

None from the design. Details fixed while running, recorded here before any key was opened:
- The comparators ran on Claude Sonnet 5.5, not the builders' model.
- The ui-build skill was changed after the round's snapshot was taken (phase 4 lessons); the round measures the frozen snapshot of 15b1c6b.
- The judging pages are hosted with their screenshots as separate files (`judge-page.mjs --assets`), because inline they exceeded the host's 16 MB page limit.
- 2026-12-01, before any key was opened: at the owner's request, judges j2 and j3 are Gemini, not people. Each pair goes to a new temporary chat in the Gemini app with the four stills of that judge's page, the rubric, the brief and the three questions in that page's language (j2 Chinese, j3 English); the answer line becomes the judge's result line in the page's own format. The pairs and stills are taken from the blind judging pages only. Consequences, set now: the owner is the only person; α among one person and two model judges is reported but is not agreement among people, so the α condition of the decision rule is read on the owner against each model judge and is not met by the models agreeing with each other; the primary share is reported for all three and for the owner alone; and PROCEED on this round leads to the full benchmark only with human judges. Gemini also fills the non-Claude screening that EVID-015 asks for. Run the same day, keys still closed: j2 on the app's "4 Neon" model and j3 on "4 Hydrogen", both at thinking level High; all 24 answers came back in the asked format; prompts, raw answers and the conversion script are kept in the round's `gemini-judging/`.
- 2026-12-02, before any key was opened: at the owner's request, the owner's seat is also judged by Gemini, on the owner's own blind page (Chinese), in the same way as j2 and j3, on the app's "4 Hydrogen" model at thinking level High. No person judges this round. Consequences, set now and replacing those of the entry above where they differ: the round is a model-judged pilot and says so wherever it is reported; the decision rule is applied as written to the three model judges, with α among them, but its outcome is a model verdict on the pages, not people's preference; PROCEED leads to the full benchmark only with human judges, and no public claim about how people see ui-build's pages rests on this round. The owner is told the result after the keys are opened and so cannot judge this round blind afterwards.
