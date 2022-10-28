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
    let isPrivate = false;
    if (repoName.match(/assessment/i) || repoName.match(/project/i)) {
      isPrivate = true;
    }
    await octokit
      .request("POST /repos/{template_owner}/{template_repo}/generate", {
        template_owner: templateOwner,
        template_repo: repoName,
        owner: className,
        name: repoName,
        include_all_branches: false,
        private: isPrivate,
      })
      .then(
        (resolve) => {
          if (resolve.status === 201) {
            copiedRepos.push(repoName);
            console.log(`✅ Succesfully copied ${repoName} to ${className}`);
          } else {
            console.log(resolve);
          }
        },
        (reject) => {
          status = false;
          if (reject.status === 422) {
            console.log(
              '❌ Unprocessable Entity: "Could not clone: Name already exists on this account"',
              className,
              repoName
            );
          } else {
            console.log("Reject", reject);
          }
        }
      )
      .then(() => {
        addTopic(className, repoName, unit);
      })
      .catch((error) => console.log("Catch", error));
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
        console.log(
          `The topic ${unit} was not added to ${repoName} because there was a problem`
        );
        return reject;
      }
    );
}

export default copyReposToNewClass;
