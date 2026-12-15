---
layout: page
title: Set Up the Project
permalink: /newcomers/set-up/
nav_exclude: true
---

{% include newcomer-steps.html current="setup" %}

## Prepare your tools

Before you work on an issue, make sure you have the basics ready:

- An account on the project's hosting platform, which is usually [GitHub](https://github.com/).
- Git installed on your computer. If you are new to git, the [Pro Git book](https://git-scm.com/book/en/v2) and the [GitHub getting started guides](https://docs.github.com/en/get-started) are useful starting points.
- A text editor or IDE that you are comfortable using.

## Set up the project

Every project is different, so follow the instructions in its repository rather than a single universal guide.

1. Fork the repository on GitHub if the project uses GitHub, or follow the project's hosting workflow otherwise.
2. Clone your fork or the repository to your computer.
3. Read the `README` and any `CONTRIBUTING` or developer documentation.
4. Install the dependencies using the method described by the project.
5. Run the test suite or a small example to check that your setup works.

Some projects are written in Python, while others use Julia, C, C++, or other languages and tools. You do not need to know everything in advance. Follow the project documentation and ask for help if a step is unclear.

## Check that your setup works

If the tests or examples run, you are ready to look for a task. If something fails, keep the error message and ask in the project's chat channel or mailing list, on the [OpenAstronomy Matrix room](https://matrix.to/#/#openastronomy:matrix.org), or on the [OpenAstronomy Discourse](https://community.openastronomy.org). Include your operating system, the command you ran, and the full error output.

Do not worry if your first setup attempt fails. Maintainers and other contributors can often spot the problem quickly when they see the error.

## Next step

Continue to [find a task](/newcomers/solve-a-task/), or go back to the [Newcomers guide](/newcomers/).
