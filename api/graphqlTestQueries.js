import * as dotenv from "dotenv";
dotenv.config();
import { Octokit, App } from "octokit";
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

import { graphql } from "@octokit/graphql";

import { request } from "@octokit/request";

const orgId = await request("/orgs/pursuit-curriculum");
// console.log(orgId)
// curl -H "Authorization: token <personal-access-token-here>" https://api.github.com/orgs/<org-name-here>
// const { data } = await request("/orgs/pursuit-curriculum/repos", {
//   headers: {
//     authorization: `token ${process.env.GITHUB_PAT}`,
//   },
//   type: "private",
//   // Default is 30, max is 100
//   per_page: 100
// });

// console.log(data.length)

// var schema = buildSchema(`
//   type Query {
//     hello: String
//   }
// `);

// The rootValue provides a resolver function for each API endpoint
// var rootValue = {
//   hello: () => {
//     return 'Hello world!';
//   },
// };

// Run the GraphQL query '{ hello }' and print out the response
// graphql({
//   schema,
//   source: '{ hello }',
//   rootValue
// }).then((response) => {
//   console.log(response);
// });

// `{
//     viewer {
//       repositories(isFork: false) {
//         totalCount
//       }
//     }
//   }

//   const test = await graphql(
//     `{
//         enterprise(slug: "pursuit") {
//           organizations(first: 10, query: "pursuit-curriculum") {
//             edges {
//               node {
//                 id
//                 name
//                 repositories {
//                   totalCount
//                   # edges {
//                   #   node {
//                   #     id
//                   #   }
//                   # }
//                 }
//               }
//             }
//           }
//         }
//       }`,
//     {
//       headers: {
//         authorization: `token ${process.env.GITHUB_PAT}`,
//       },
//     }
//   );
// console.log(test.enterprise.organizations.edges[1].node.repositories.totalCount)

// GraphQL Shell
//   const test = await graphql(
//     ``,
//     {
//       headers: {
//         authorization: `token ${process.env.GITHUB_PAT}`,
//       },
//     }
//   );

// GraphQL Shell
//   const test = await graphql(
//     ``,
//     {
//       headers: {
//         authorization: `token ${process.env.GITHUB_PAT}`,
//       },
//     }
//   );

// Repositories
//   const repos = await graphql(
//     `{
//   organization(login: "pursuit-curriculum") {
//     id
//     repositories (first:30){
//       edges {
//         node {
//           id
//           name
//           topic
//         }
//       }
//     }
//   }
// }`,
//     {
//       headers: {
//         authorization: `token ${process.env.GITHUB_PAT}`,
//       },
//     }
//   );

//   console.log(repos.organization.repositories.edges[0])

//   `{
//     organization(login: "pursuit-curriculum") {
//       id
//       repositories (first:30){
//         edges {
//           node {
//             id
//             name
//             object {
//               id
//             }

//           }
//         }
//       }
//     }
//   }`

// search(query: "topic:git-scraping sort:updated-desc", type: REPOSITORY, first: 100) {
const topics = await graphql(
  `
    {
      organization(login: "pursuit-curriculum") {
        id
        repositories(first: 30) {
          edges(topic: "fundamentals") {
            node {
              id
              name
              description
              isTemplate
              isPrivate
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

console.log(topics.organization.repositories.edges);

//   const introspection = await graphql(
//     `  {
//     __type(name: "Repository") {
//         name
//         kind
//         description
//         fields {
//           name

//         }
//       }
//     }`,
//     {
//       headers: {
//         authorization: `token ${process.env.GITHUB_PAT}`,
//       },
//     }
//   );

// console.log(introspection.__type.fields)

// Using search(), a user argument can be added to the query value.

// Also, the whitespace after the colon should be removed, i.e. topic: portfolio -> topic:portfolio. You will notice far more results with this change.

//   const test = await graphql(
//     `
//     {
//         search(type: REPOSITORY, query: "user:krafalski topic:fundamentals", last: 50) {
//             repos: edges {
//                 repo: node {
//                         id

//                 }
//             }
//         }
//     }`,
//     {
//       headers: {
//         authorization: `token ${process.env.GITHUB_PAT}`,
//       },
//     }
//   );
