import { Octokit } from "octokit";
// Get environmental variables
import * as dotenv from "dotenv";
// Configure environmental variables
dotenv.config();

// Configure Octokit, authorize user through PAT (personal access token)
// Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

import { graphql } from "@octokit/graphql";

// TODO: Is there a reason this needs to use GraphQL?
// I chose to go with graphQL queries because they call a smaller amount of data (no content)
// It is the only way to get total repo count elsewhere
// So queries are graphQL
// Actions like POST/PUT are REST
async function getDotGitHubRepo(organizationName, templateName) {
  const { organization } = await graphql(
    `
      query getRepo($templateName: String!, $organizationName: String!) {
        organization(login: $organizationName) {
          name
          repository(name: $templateName) {
            id
            name
            isPrivate
            isTemplate
          }
        }
      }
    `,
    {
      organizationName: organizationName,
      templateName: templateName,
      headers: {
        authorization: `token ${process.env.GITHUB_PAT}`,
      },
    }
  );
  return organization;
}

export default getDotGitHubRepo;
