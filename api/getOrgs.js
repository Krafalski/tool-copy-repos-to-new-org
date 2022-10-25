import { Octokit } from "octokit";
// Get environmental variables
import * as dotenv from "dotenv";
// Configure environmental variables
dotenv.config();

// Configure Octokit, authorize user through PAT (personal access token)
// Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

import { graphql } from "@octokit/graphql";

async function listOrgs() {
  const { enterprise } = await graphql(
    `
      {
        enterprise(slug: "pursuit") {
          organizations(first: 100) {
            edges {
              node {
                id
                name
              }
            }
          }
        }
      }
    `,
    {
      headers: {
        authorization: `token ${process.env.GITHUB_PAT}`,
      },
    }
  );
  return enterprise.organizations.edges;
}

export default async function getOrgNames() {
  return await listOrgs()
    .then(
      (orgs) => orgs.map((org) => org.node.name),
      (reject) => console.log(reject)
    )
    .catch((error) => console.log(error));
}
