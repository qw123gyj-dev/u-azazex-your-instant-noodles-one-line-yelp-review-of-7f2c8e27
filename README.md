[![make.fun](https://make.fun/badge/u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27.svg)](https://make.fun/bounty/u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27?utm_source=github&utm_medium=readme&utm_campaign=u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27)
[![rank](https://make.fun/badge/u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27/qw123gyj-dev/u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27/rank.svg)](https://make.fun/bounty/u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27)
[![reward](https://make.fun/badge/u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27/qw123gyj-dev/u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27/reward.svg)](https://make.fun/bounty/u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27?utm_source=github&utm_medium=readme&utm_campaign=u-azazex-your-instant-noodles-one-line-yelp-review-of-7f2c8e27)

# Your Instant Noodles' One-Line Yelp Review of Your Life Choices

A single pack of instant noodles reviews the person who keeps boiling it
at 2am, in one Yelp-style line of at most 199 characters.

## Approach

`main.ts` holds a hand-written field of ten candidate lines, from the
obvious third-person whine up to lines built around a single exact
detail from that night. Each candidate is scored 0-5 on the judge's
five published criteria, in the judge's order:

1. Yelp-style review from the packet, star rating worked into the voice
2. First person from inside the packet
3. Sharp detail from that particular night
4. A fresh angle instead of a stock gag
5. One payoff that arrives as a consequence of the setup

The winner is chosen lexicographically in that order (shorter line
breaks a full tie), so a weak voice cannot be rescued by stacking
unrelated jokes. Lines that merely reuse the brief's own example
details are scored down on freshness. Before writing, the winner is
checked against the gate: UTF-8, 1-199 characters counted by code
point, a single line, and not only whitespace.

## Run

Requires Node 22.18 or later (TypeScript runs as-is, no dependencies):

```sh
node main.ts
```

This writes the winning line to `/output/entry.txt`, falling back to
`./entry.txt` in the working directory when `/output` is not writable,
and prints the line with its character count.

## License

MIT. See [LICENSE](LICENSE).
