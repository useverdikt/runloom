# Verdikt integration

These workflows are the milestone two experiment. They are not installed until they are added to `useverdikt/Verdikt`.

- `runloom-coverage.yml` collects a backend coverage map on `main`.
- `runloom-backend.yml` selects and runs backend tests on a pull request, then compares that run with the matching `ci.yml` run for the same head SHA.

The existing `ci.yml` workflow stays unchanged. These checks are not required.

## Mirror access

Origin remains the source of truth. GitHub holds a private mirror, `josephajilorecodes/runloom-ci-mirror`, solely for CI checkout.

The Verdikt repository needs:

- `RUNLOOM_MIRROR_APP_ID`
- `RUNLOOM_MIRROR_APP_PRIVATE_KEY`

The GitHub App has read-only contents access to the mirror only. The workflows pin Runloom to an exact commit SHA.

`gh` is used only inside GitHub Actions, with the workflow `GITHUB_TOKEN`, to download the coverage artifact and comment on the pull request.
