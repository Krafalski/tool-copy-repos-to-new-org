import { Octokit } from "octokit";
// Get environmental variables
import * as dotenv from "dotenv";
// Configure environmental variables
dotenv.config();

// Configure Octokit, authorize user through PAT (personal access token)
// Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

async function copyReposToNewClass(templateOwner, className, repoNames, unit) {
  let status = true;
  const copiedRepos = [];
  for (let repoName of repoNames) {
    // TODO: Setting a variable outside of an async operation and using the async operation to change the variable is generally a bad pattern.
    // I would instead change this so that the value returned from your promise below is what you want `status` to be.
    //  It is also generally a better practice to assume it will not work. I.e., default to `false`.
    let isPrivate = false;
    if (repoName.match(/assessment/i) || repoName.match(/project/i)) {
      isPrivate = true;
    }
    let includeAllBranches = false;
    // Don't remember why assessments have all branches?
    // if (repoName.match(/assessment/i) || repoName.match(/starter/i)) {
    if (repoName.match(/starter/i)) {
      includeAllBranches = true;
    }
    await octokit
      .request("POST /repos/{template_owner}/{template_repo}/generate", {
        template_owner: templateOwner,
        template_repo: repoName,
        owner: className,
        name: repoName,
        include_all_branches: includeAllBranches,
        private: isPrivate,
      })
      .then((resolve) => {
        if (resolve.status === 201) {
          copiedRepos.push(repoName);
          console.warn(`✅ Successfully copied ${repoName} to ${className}`);
        } else {
          console.warn(resolve);
        }
      })
      .then(() => {
        addTopic(className, repoName, unit);
      })
      .catch((reject) => {
        status = false;
        if (reject.status === 422) {
          console.error(
            '❌ Unprocessable Entity: "Could not clone: Name already exists on this account"',
            className,
            repoName
          );
        } else {
          console.error("Reject", reject);
        }
      });
  }
  return { status, repos: copiedRepos };
}

async function addTopic(className, repoName, unit) {
  await octokit
    .request("PUT /repos/{owner}/{repo}/topics", {
      owner: className,
      repo: repoName,
      names: [unit],
    })
    .then(
      (resolve) => resolve,
      (reject) => {
        console.error(
          `The topic ${unit} was not added to ${repoName} because there was a problem`
        );
        return reject;
      }
    );
}

export default copyReposToNewClass;
