# tool-copy-repos-to-new-org

## Quickstart

- `npm i`
- Go to [GitHub Tokens and generate a new Personal Access Token for this project](https://github.com/settings/tokens). Add it to the `.env` file set to the variable `GITHUB_PAT`.
- Uncomment the test code in `index.js`, and make sure you see a successful login.

> **Note**: The details for the template repository are stored in `githubDetails.yml`

## Pursuit curriculum new classroom org

### Overview of usage

Each class will be its own org. Curriculum will stay as owners and instructors will be added as owners.

Materials should be made public for student usage. It may be worthwhile to make student teams on GitHub, but not necessary right now.

> **Note**: Our ability to use tools like GitHub Actions and CircleCi is dependent on them being run on public repositories.

Once the conent is copied over, instructors will be able to modify and maintain their org for the duration of the program.

Instructors should provide feedback on templated labs, projects and assessments by going to the assignment on [pursuit-curriculum](https://github.com/pursuit-curriculum) and opening an issue (a link to the class version for more details is welcome).

Instructors should provide feedback on forked content repositories by opening an issue or pull request at [pursuit-curriculum](https://github.com/pursuit-curriculum).

Curriculum will be in charge of archiving the class once it is completed.

### Setup of new classroom org

First create a new PAT (Personal Access Token) for usage with this automation tool. Be sure to login with your account that has all the necessary permissions on `pursuit-currulum` in order to be able to complete all the needed actions.

[Follow Getting Started with the GitHub API guide](https://docs.github.com/en/rest/quickstart)

- `touch .env`
- copy content from `.env.template` and replace the placeholders with your credentials
- `node login-test.js` to confirm you are able to use the GitHub API

#### Overview

Curriculum will create a new classroom org and add instructors as owners.

Curriculum will review content, labs, projects, assessments, canvas asn the schedule and create the nessessary repositories on the new GitHub org. Curriculum will also maintain the correct permissions, naming stategies and structures to keep consistency and functionality of tools, including the student dashboard. Updates to naming conventions or permissions should be checked, to make sure no breaking changes are made.

#### Getting started

## Pursuit curriculum repository set-up

### Curriculum will create and maintain:

- Content repositories (pre-reading, lesson notes) per unit (formerly known as modules).
- Labs, projects, assessments
- Canvas template course for each unit

> **Note**: The correct permissions must be set on GitHub and Canvas to be able to develop and use the tools available.

### Creating a new template repository on Pursuit Curriculum

When creating a new repository for a lab, project or assessment. The following must be setup:

- The reference repository must be on [pursuit-curriculum](https://github.com/pursuit-curriculum) org, which is part of [Pursuit enterprise](https://github.com/enterprises/pursuit).
- The repository must be private
- The repository can be created on GitHub via the command line using the following command:

```
gh repo create pursuit-curriculum/<lab-name> --private -s . --push
```

- [gh](https://cli.github.com/manual/index) is a command line tool built and maintained by GitHub. It is availab
- `repo create` - creates a repository on github
- `pursuit-curriculum` the org (or owner) where to create the repository
- `<lab-name>` - the name of the repository to create. It should follow the naming conventions estabilshed and maintained by curriculum [ADD LINK TO CORRECT STYLE GUIDE AREA HERE]. Do not inluced `<>`. For example, if the lab name is `intro-to-css`, it should be written as `pursuit-curriculum/lab-intro-to-css`.
- `--private` set the repo to private (all repositories on `pursuit-curriculum` should be privat by default, to prevent discovery by students).
- `-s .` short for source. This is the source of the content, it can be from another GitHub repository, but in this case it is the current local repository
- `--push` push the contents of the current local repository to the newly created repository on GitHub

There should be a confirmation message that this was successful after you run this command.

Once on GitHub, there are a few more steps to complete setup:

- The repository must have topics set (gear icon near `About` area on `code` tab). Only the following options should be used. Note the lowercase kebab case:
  - `fundamentals`
  - `front-end-web-development`
  - `react`
  - `full-stack-web-development`
  - `dsa`
  - `capstone`
  - `wip`(work-in-progress)
- Settings tab should be entered
  - Set up as a template repository (General)
  - Add the following teams (Teams & Collaborators)
    - Curriculum: Admin level (all repos)
    - Technical Contributers (Includes instructors): Write level (do not inlcude for `wip` repositories)

Add the metadata about this resource to the correct yaml [INCUDE LINK TO YAML]()file.
