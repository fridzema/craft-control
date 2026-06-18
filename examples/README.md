# Examples

## `craft-control.sample.html`

A complete designed report rendered from **fictional, illustrative data** for a
made-up developer — open it in a browser to see what `/synthesize` produces.

It is clearly banner-labelled as a sample and contains no real data. Your own
report is generated from your machine's analysis and is gitignored unless you
choose to commit it.

To produce your own:

```bash
make report        # mine your history + repos
```
then in Claude Code:
```
/refresh           # fill framework/ findings from the reports
/synthesize        # render docs/craft-control.html from your findings
```
