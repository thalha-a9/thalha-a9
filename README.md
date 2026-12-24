<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/man-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="assets/man-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/man-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/man-light.svg">
  <img src="assets/man-light.svg" alt="man thalha. NAME: Thalha Ahmed, thalha-a9 on GitHub. Security researcher. Builds OSINT tools and measures how often they are wrong. Contributes to open source to help keep everyone safe." width="100%">
</picture>

<p><b>RESEARCH</b></p>
<dl><dd>

**Question.** When a tool says an account exists, how do you know it does?

**Method.** Ask the site again, and ask it for three usernames that can't exist at the same time. A site that says yes to those says yes to everybody, so its answer is thrown away.

**Test 1: accounts that can't exist.** Six made-up names, so every account a tool reports is wrong. Helix was run on 22 December 2026, the others on 5 and 6 December.

| Tool | Sites asked per name | False accounts, 6 names | Time per name |
|:--|--:|--:|--:|
| **Helix** 7.0.0 | 23,492 | **0** | 244 s |
| Blackbird | 691 | 1 | 39 s |
| Consensus 0.4.13 | 9,390 checks | 43 | 970 s |
| Sherlock 0.16.2 | 481 | 44 | 16 s |
| Maigret 0.6.7 | 15,661 | 200 | 231 s |

**Test 2: accounts that do exist.** The 383 sites that Helix, Sherlock and Maigret all cover, 22 December 2026. The same spot is the same site in all three. At least one tool could find the real account on 254 of them.

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/fig-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="assets/fig-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/fig-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/fig-light.svg">
  <img src="assets/fig-light.svg" alt="Three grids of 383 sites, one mark per site. Helix found 206 of 254 real accounts and said yes to no made-up name. Sherlock found 228, and said yes to a made-up name on 16 sites. Maigret found 217, and 1." width="100%">
</picture>

**What it costs.** Helix finds fewer real accounts than the other two: 81%, against 90% for Sherlock and 85% for Maigret. That is the price of not reporting what it can't check.

**Limits.** One cloud server, and sites answer a home connection differently. Six names is a small sample. Helix also skips the sites that fail its daily check, so part of its zero comes from not asking them.

**Run it again.** Method and raw output: [made-up names](https://github.com/thalha-a9/helix/tree/main/bench/results/2026-12-05_false_positives), [Helix 7.0.0 on the same names](https://github.com/thalha-a9/helix/tree/main/bench/results/2026-12-22_false_positives_7.0.0), [real accounts](https://github.com/thalha-a9/helix/tree/main/bench/results/2026-12-22_real_accounts).

</dd></dl>

<p><b>OPEN SOURCE</b></p>
<dl><dd>

I contribute to open source projects and help fix the bugs that put people at risk. A lot of software depends on them, so one fix there helps keep everyone safe.

</dd></dl>

<p><b>PROJECTS</b></p>
<dl><dd>

**[helix](https://github.com/thalha-a9/helix)**(1)<br>
Username and email OSINT. Give it a name and it asks about 23,000 sites whether that account exists: the Sherlock, WhatsMyName and Maigret lists, plus about 3,500 Mastodon, Misskey, Lemmy and PeerTube servers. Every account it finds gets checked again on the same site with three usernames that can't exist, one of them the same length as yours. If the site says yes to those as well, the hit is thrown away. Whatever survives is sorted by person: which accounts look like the same one, why, and what speaks against it.

Every site is tested once a day against a real account and a made-up name, and the results are public on the [status page](https://thalha-a9.github.io/helix/). A site that breaks learns a new rule if it can, and switches itself off if it can't. It can also show you your own footprint (`--me`), watch a name over time (`--watch`), and seal what it found so nobody can edit it later.

```
pipx install helix-osint
helix-osint someone
```

On [PyPI](https://pypi.org/project/helix-osint/) and [Docker](https://github.com/thalha-a9/helix/pkgs/container/helix), and in review for BlackArch.

**[barely-redacted](https://github.com/thalha-a9/barely-redacted)**(1)<br>
People hide words in a PDF by drawing a black box over them, and often the words are still in the file. Drop a PDF in and watch the boxes come off. It finds words under boxes and images, white text, layers that are switched off, and older versions still saved inside. Then it makes a copy that is safe to send, and gives it to you only if it finds no text in it at all.

It is one HTML file, and your PDF stays on your device. [Try it](https://thalha-a9.github.io/barely-redacted/).

**[git-mistake](https://github.com/thalha-a9/git-mistake)**(1)<br>
For the bad day in git: a detached HEAD, a reset you regret, commits that look gone. You say what went wrong, it finds the way back through the reflog, tells you what it's about to run, and keeps away from anything that would make it worse.

</dd></dl>

<p><b>EXAMPLES</b></p>
<dl><dd>

Helix on a username nobody has ever used, so any account it reports would be a false positive. This is a real run from 22 December 2026 with Helix 7.0.0.

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/run-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="assets/run-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/run-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/run-light.svg">
  <img src="assets/run-light.svg" alt="A real Helix 7.0.0 run: a made-up username checked on 23,492 sites, 21,455 answered, 0 accounts found, 230.2 seconds." width="100%">
</picture>

It was one of six made-up names that day, and none of them came back with an account. The raw output of all six is [in the repository](https://github.com/thalha-a9/helix/tree/main/bench/results/2026-12-22_false_positives_7.0.0).

</dd></dl>

<p><b>OPTIONS</b></p>
<dl><dd>

**--osint**<br>
Finding people and accounts from public sources, and proving each finding holds up.

**--network**<br>
Traffic and protocol analysis, what a host exposes to the world, hardening reviews.

**--pentest**<br>
Recon, enumeration, exploitation, privilege escalation. Only with written permission and an agreed scope, and everything found goes back to whoever owns the system.

**--automate**<br>
Jobs that run on a schedule or on an event, are safe to retry, and stay quiet unless something breaks.

</dd></dl>

<p><b>NOTES</b></p>
<dl><dd>

My tools run on your own machine. No account to make, no telemetry, and no one else's server seeing who you look up.

If a result can't be verified, it doesn't get printed.

If I do something twice, it becomes a script. If I do it every week, it becomes a tool.

</dd></dl>

<p><b>BUGS</b></p>
<dl><dd>

If Helix shows you an account that isn't real, that's a bug and I want to see it: [report a false positive](https://github.com/thalha-a9/helix/issues/new?template=false_positive.yml).

</dd></dl>

<p><b>SEE ALSO</b></p>
<dl><dd>

[helix](https://github.com/thalha-a9/helix)(1), [barely-redacted](https://github.com/thalha-a9/barely-redacted)(1), [git-mistake](https://github.com/thalha-a9/git-mistake)(1), [Helix OSINT Labs](https://helix-osint.hashnode.dev) for the write-ups behind the tools.

</dd></dl>

<p><b>AUTHOR</b></p>
<dl><dd>

Thalha Ahmed. Happy to talk about OSINT tooling, security work, or any of the projects; reach me here on GitHub or through the blog.

</dd></dl>

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/end-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="assets/end-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/end-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/end-light.svg">
  <img src="assets/end-light.svg" alt="thalha-a9, December 2026, THALHA(1). END" width="100%">
</picture>
