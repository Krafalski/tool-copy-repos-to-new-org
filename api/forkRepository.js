import { Octokit } from "octokit";
// Get environmental variables
import * as dotenv from "dotenv";
// Configure environmental variables
dotenv.config();

// Configure Octokit, authorize user through PAT (personal access token)
// Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

// TODO: See `copyReposToNewOrg.js` for some suggestions as to what to change in this function.
async function forkRepoToNewClass(templateOwner, className, repoName, unit) {
  let status = true;
  let copiedRepo = "";
  await octokit
    .request("POST /repos/{owner}/{repo}/forks", {
      owner: templateOwner,
      repo: repoName,
      organization: className,
      name: repoName,
      default_branch_only: true,
    })
    .then(
      (resolve) => {
        if (resolve.status === 201 || resolve.status === 202) {
          copiedRepo = repoName;
          console.warn(`✅ Successfully copied ${repoName} to ${className}`);
        } else {
          console.warn(resolve);
        }
      },
      (reject) => {
        status = false;
        if (reject.status === 422) {
          console.error(
            '❌ Unprocessable Entity: "Could not clone: Name already exists on this account"',
            className,
            repoName
          );
        } else if (reject.status === 404) {
          console.error(`The repository ${reject.response.url} does not exist`);
        } else if (reject.status === 403) {
          console.error(` Must have admin rights to Repository.`);
          console.error(reject);
        } else {
          console.error("Reject", reject);
        }
      }
    )
    .then(() => {
      if (unit) {
        addTopic(className, repoName, unit);
      }
    })
    .catch((error) => console.error("Catch", error));

  return { status, repo: copiedRepo };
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

export default forkRepoToNewClass;
