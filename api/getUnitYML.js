import { Octokit } from "octokit";
// Get environmental variables
import * as dotenv from "dotenv";
// Configure environmental variables
dotenv.config();

// Configure Octokit, authorize user through PAT (personal access token)
// Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

import { loadYAMLasJSON } from "../helpers/helpers.js";

export default async function getConfigByUnit(owner, repo, path) {
  const result = await octokit
    .request("GET /repos/{owner}/{repo}/contents/{path}", {
      owner: owner,
      repo: `unit-${repo}`,
      path: path,
    })
    .catch((error) => {
      if (error.status === 404) {
        console.error(`The repository ${error.response.url} does not exist`);
      } else {
        console.error(error);
      }
    });
  if (result) {
    console.log("Canvas config.yaml found");
    const buffer = Buffer.from(result.data.content, "base64").toString("ascii");
    let canvasAssignments = await loadYAMLasJSON(buffer);
    if (canvasAssignments.reason) {
      return [];
    } else {
      return canvasAssignments;
    }
  } else {
    console.log(
      `No config.yaml found in the chosen content repository: ${repo}`
    );
    return [];
  }
}
