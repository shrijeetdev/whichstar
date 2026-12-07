<a href="https://shrijeetdev.github.io/whichstar/"><img src="og.png" alt="You've been giving stars away. Find out which one you are." width="100%"></a>

# Which star are you?

Type a GitHub username. Get the type of star that account is.

**[Find your star](https://shrijeetdev.github.io/whichstar/)**. No login.

| | |
|---|---|
| ![torvalds is a Black hole](docs/torvalds.svg) | ![antirez is a Supernova](docs/antirez.svg) |
| ![gaearon is a Blue supergiant](docs/gaearon.svg) | ![octocat is a Neutron star](docs/octocat.svg) |

## How it decides

Astronomers sort stars on two axes. So does this.

| In the sky | On GitHub |
|---|---|
| Temperature | Public events per day, last 30 days |
| Brightness | Stars received plus followers |

Then age and silence do the rest. Quiet for a year with a big following? Neutron star. One repo holding 80% of your stars? Pulsar. There are 16 types, and every rule is in [`src/engine.js`](src/engine.js).

Only public activity counts. Plenty of red dwarfs are secretly blue.

## Put your star on your profile

1. **[Join the sky](https://github.com/shrijeetdev/whichstar/issues/new?title=Add+my+star&body=Just+press+Create.+Your+card+will+be+ready+in+a+few+minutes.)**. Press Create and a bot makes your card
2. Paste the line it gives you into your README

That's it. The card updates itself.

<details>
<summary>Prefer to run it yourself?</summary>

It updates daily, so it changes when you do. In your profile repo, save this as `.github/workflows/star.yml` and run it once from the Actions tab:

```yaml
name: My star
on:
  schedule: [{ cron: '31 3 * * *' }]
  workflow_dispatch:
permissions:
  contents: write
jobs:
  star:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: shrijeetdev/whichstar@main
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add star.svg
          git diff --cached --quiet || (git commit -m "Update my star" && git push)
```

Then add this to your README:

```md
[![My GitHub star](./star.svg)](https://shrijeetdev.github.io/whichstar/?u=YOUR-USERNAME)
```

</details>

## Give your profile a living sky

Visitors open an issue and become a star in your README. Every seven people form a constellation, and older ones drift into the Milky Way. [See mine, and join it](https://github.com/shrijeetdev).

Copy [this workflow](sky/workflow.yml) into your profile repo, make sure Issues are on, run it once, and link `sky/sky.svg` to `https://github.com/YOU/YOU/issues/new?title=Add+my+star`.

Nothing a visitor types reaches a shell, a file path or the SVG. Only the exact issue title and the author's username are read, and both are checked. Anyone can leave by opening an issue titled "Remove my star".

## Under the hood

- No framework, no build step, no dependencies
- One WebGL shader draws all 16 types. The black hole traces light through curved space, so the disc you see above it is really behind it
- Your browser talks to the GitHub API directly, and GitHub Actions makes the cards. There is no server
- `node --test` runs the tests

## Ideas wanted

Binary stars for pair programmers? Magnetars? Open an issue with the rule and the one-liner.

MIT. Made by [Shrijeet Singh](https://github.com/shrijeetdev). Typeface: Jost (OFL).
