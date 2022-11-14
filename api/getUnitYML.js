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
    const buffer = Buffer.from(result.data.content, "base64").toString("ascii");
    const canvasAssignments = await loadYAMLasJSON(buffer);
    console.log("Canvas config.yaml found");
    return canvasAssignments;
  } else {
    console.log(
      `No config.yaml found in the chosen content repository: ${repo}`
    );
    return [];
  }
}

// // Proof of concept that file is accessible
// // Very flaky query

// import { Octokit } from "octokit";
// // Get environmental variables
// import * as dotenv from "dotenv";
// // Configure environmental variables
// dotenv.config();

// // Configure Octokit, authorize user through PAT (personal access token)
// // Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
// const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

// // THIS IS A FRAGILE QUERY
// // REST API is much cleaner and easier
// import { graphql } from "@octokit/graphql";
// async function getUnitYML() {
//   const file = await graphql(
//     `
//       {
//         repository(name: "tool-course-creation", owner: "pursuit-curriculum") {
//           id
//           name
//           object(expression: "HEAD:") {
//             ... on Tree {
//               id
//               entries {
//                 name
//                 object {
//                   ... on Tree {
//                     id
//                     entries {
//                       name
//                       object {
//                         ... on Tree {
//                           id
//                           entries {
//                             name
//                             object {
//                               ... on Blob {
//                                 id
//                                 text
//                               }
//                             }
//                           }
//                         }
//                       }
//                     }
//                   }
//                 }
//               }
//             }
//           }
//         }
//       }
//     `,
//     {
//       headers: {
//         authorization: `token ${process.env.GITHUB_PAT}`,
//       },
//     }
//   );
//   return file.repository.object.entries[2].object.entries[1].object.entries[0];
// }

// async function reshapeUnitYML() {
//   return await getUnitYML().then(
//     (resolve) => resolve.object.text,
//     (reject) => console.error(reject)
//   );
// }

// export default reshapeUnitYML;
