---
layout: page
title: Submit a Contribution
permalink: /newcomers/submit-a-contribution/
nav_exclude: true
---

{% include newcomer-steps.html current="submit" %}

## Create a branch and commit

Work on a new branch in your fork rather than directly on the default branch, which is often `main`, `master`, or `develop`:

```bash
git checkout -b fix-issue-123
git add changed-file.md
git commit -m "Describe the change"
```

Use a branch name that describes the work. Keep commits focused and easy to review. If the project uses a different workflow, such as patches sent to a mailing list, follow its contributing guide.

## Open a pull request or submit a patch

Push your branch to your fork and open a pull request against the original repository. If the project does not use GitHub pull requests, follow its contribution instructions, such as submitting a patch to a mailing list or issue tracker. In the pull request or submission description:

- Explain what problem the change solves.
- Summarise what you changed and why.
- Link the related issue, for example with `Fixes #123`.
- Mention any tests or checks you ran.

Keep the pull request small. A focused change is easier to review and more likely to be merged.

## Respond to review

Maintainers and other contributors may ask for changes. This is a normal part of open source work, not a sign that your contribution was rejected.

When you receive feedback:

- Read comments carefully and ask questions if something is unclear.
- Make the requested changes on the same branch and push again.
- Re-run tests or checks after updating your change.
- Be patient and respectful. Reviewers are often volunteers.

If a continuous integration check fails, read the log, fix the problem if you can, and ask for help if you are stuck.

## After your first contribution

Congratulations on making your first contribution. You can continue with another issue, improve documentation, help answer questions, or explore more projects on the [members page](/members/).

If you are interested in Google Summer of Code, continue to [further reading](/newcomers/further-reading/) and the [GSoC contributor guidelines](/gsoc/contributor_guidelines.html).

## Next step

Read the [further reading](/newcomers/further-reading/) resources, or go back to the [Newcomers guide](/newcomers/).
