import { Octokit } from "octokit";
// Get environmental variables
import * as dotenv from "dotenv";
// Configure environmental variables
dotenv.config();

// Configure Octokit, authorize user through PAT (personal access token)
// Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

// TODO: See `copyReposToNewOrg.js` for some suggestions as to what to change in this function.
async function forkDotGitHubToNewClassInfo(
  baseOrgURL,
  selectedClassOrg,
  templateName,
  newTemplateName
) {
  const classURL = selectedClassOrg.url;
  const className = selectedClassOrg.name;
  let status = true;
  let copiedRepo = "";

  await octokit
    .request("POST /repos/{owner}/{repo}/forks", {
      owner: baseOrgURL,
      repo: templateName,
      organization: classURL,
      name: newTemplateName,
      default_branch_only: true,
    })
    .then(
      (resolve) => {
        console.log(resolve);
        if (resolve.status === 201 || resolve.status === 202) {
          copiedRepo = newTemplateName;
          console.warn(
            `✅ Successfully copied ${newTemplateName} to ${className}`
          );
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
            newTemplateName
          );
        } else if (reject.status === 404) {
          console.error(`The repository ${reject.response.url} does not exist`);
        } else if (reject.status === 403) {
          console.error(` Must have admin rights to Repository.`);
        } else {
          console.error("Reject", reject);
        }
      }
    )
    .catch((error) => console.error("Catch", error));

  return { status, repo: copiedRepo };
}

export default forkDotGitHubToNewClassInfo;
