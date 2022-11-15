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
async function getContentRepo(organizationName, topic) {
  const unitName = `unit-${topic}`;
  const { organization } = await graphql(
    `
      query getRepo($unitName: String!, $organizationName: String!) {
        organization(login: $organizationName) {
          name
          repository(name: $unitName) {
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
      unitName: unitName,
      headers: {
        authorization: `token ${process.env.GITHUB_PAT}`,
      },
    }
  );
  return organization;
}

export default getContentRepo;
