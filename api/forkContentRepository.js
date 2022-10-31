import { Octokit } from "octokit";
// Get environmental variables
import * as dotenv from "dotenv";
// Configure environmental variables
dotenv.config();

// Configure Octokit, authorize user through PAT (personal access token)
// Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

async function forkContentRepoToNewClass(
  templateOwner,
  className,
  repoName,
  unit
) {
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
          console.log(`✅ Succesfully copied ${repoName} to ${className}`);
        } else {
          console.log(resolve);
        }
      },
      (reject) => {
        status = false;
        if (reject.status === 422) {
          console.log(
            reject,
            '❌ Unprocessable Entity: "Could not clone: Name already exists on this account"',
            className,
            repoName
          );
        } else if (reject.status === 404) {
          console.log(`The repository ${reject.response.url} does not exist`);
        } else if (reject.status === 403) {
          console.log(` Must have admin rights to Repository.`);
        } else {
          console.log("Reject", reject);
        }
      }
    )
    .then(() => {
      addTopic(className, repoName, unit);
    })
    .catch((error) => console.log("Catch", error));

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
        console.log(
          `The topic ${unit} was not added to ${repoName} because there was a problem`
        );
        return reject;
      }
    );
}

export default forkContentRepoToNewClass;
