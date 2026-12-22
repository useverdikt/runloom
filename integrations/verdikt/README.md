# Verdikt integration

These workflows are the milestone two experiment. They are not installed until they are added to `useverdikt/Verdikt`.

- `runloom-coverage.yml` collects a backend coverage map on `main`.
- `runloom-backend.yml` selects and runs backend tests on a pull request, then compares that run with the matching `ci.yml` run for the same head SHA.

The existing `ci.yml` workflow stays unchanged. These checks are not required.

## Mirror access

| Location | Purpose |
| --- | --- |
| Origin `josephajilore/Runloom` | Source of truth. Runloom is developed here. |
| GitHub `useverdikt/Runloom` | Private mirror for CI checkout only. |
| GitHub `useverdikt/Verdikt` | Runs the experiment. |

The mirror is updated only by `scripts/sync-github-mirror.sh`. That script pushes Origin `main` and the commit being pinned. It refuses to continue if GitHub `main` contains a commit that Origin `main` does not contain.

The Verdikt repository needs:

- `RUNLOOM_MIRROR_APP_ID`
- `RUNLOOM_MIRROR_APP_PRIVATE_KEY`

The GitHub App is installed on `useverdikt/Runloom` only, with read-only Contents permission. The workflows pin Runloom to an exact commit SHA.

`gh` is used only inside GitHub Actions, with the workflow `GITHUB_TOKEN`, to download the coverage artifact and comment on the pull request.
