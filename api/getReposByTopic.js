import { Octokit } from "octokit";
// Get environmental variables
import * as dotenv from "dotenv";
// Configure environmental variables
dotenv.config();

// Configure Octokit, authorize user through PAT (personal access token)
// Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

import { graphql } from "@octokit/graphql";

////////////////////////////////////////
// Distinguish what console.logs should appear on command line
const inform = console.log;
////////////////////////////////////////

// Value of Total number of repos needed for pagination
async function getTotalNumberOfRepos(org) {
  const { organization } = await graphql(
    `
      query getTotalRepos($org: String!) {
        organization(login: $org) {
          name
          repositories {
            totalCount
          }
        }
      }
    `,
    {
      org,
      headers: {
        authorization: `token ${process.env.GITHUB_PAT}`,
      },
    }
  );
  return organization.repositories.totalCount;
}

// Get next set of repos

// The org must be specified to search within that org
// The max repos that can be returned on one call is 100
// https://docs.github.com/en/rest/repos/repos#list-organization-repositories
// set reasonable default of 30
// There probably is a way to combine this function and getFirst
// But I'm not that far along with GraphQL to be able to create an optional argument
// if I don't include cursor (as a variable or value), graphQL complains
// TODO: Learn GraphQL better to merge the two queries
async function getNextRepos(org, limit = 30, cursor) {
  const { organization } = await graphql(
    `
      query getReposQuery($org: String!, $limit: Int!, $cursor: String!) {
        organization(login: $org) {
          repositories(
            first: $limit
            after: $cursor
            orderBy: { field: NAME, direction: ASC }
          ) {
            totalCount
            pageInfo {
              hasNextPage
              startCursor
              endCursor
            }
            edges {
              node {
                name
                isTemplate
                isPrivate
                isArchived
                repositoryTopics(first: 3) {
                  edges {
                    node {
                      id
                      topic {
                        name
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `,
    {
      org: org,
      limit: limit,
      cursor: cursor,
      headers: {
        authorization: `token ${process.env.GITHUB_PAT}`,
      },
    }
  );
  return {
    repositories: organization.repositories.edges,
    hasNextPage: organization.repositories.pageInfo.hasNextPage,
    startCursor: organization.repositories.pageInfo.startCursor,
    endCursor: organization.repositories.pageInfo.endCursor,
  };
}

// Get first set of repos
// set limit of 2 for testing, don't want to make too many calls during testing
async function getFirstHundredRepos(org, limit = 2) {
  const { organization } = await graphql(
    `
      query getReposQuery($org: String!, $limit: Int!) {
        organization(login: $org) {
          repositories(
            first: $limit
            orderBy: { field: NAME, direction: ASC }
          ) {
            totalCount
            pageInfo {
              hasNextPage
              startCursor
              endCursor
            }
            edges {
              node {
                name
                isTemplate
                isPrivate
                isArchived
                repositoryTopics(first: 3) {
                  edges {
                    node {
                      id
                      topic {
                        name
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `,
    {
      org: org,
      limit: limit,
      headers: {
        authorization: `token ${process.env.GITHUB_PAT}`,
      },
    }
  );
  return {
    repositories: organization.repositories.edges,
    hasNextPage: organization.repositories.pageInfo.hasNextPage,
    startCursor: organization.repositories.pageInfo.startCursor,
    endCursor: organization.repositories.pageInfo.endCursor,
  };
}

// Repository objects are overly nested, simplify
async function reshapeRepoObjects(repos) {
  // need to take each edge and pull out topics into an array, later, rather than search by one topic, search by all, includes
  // also put back lab-git to NOT have wip as a topic
  return repos.map((repo) => {
    const topics = repo.node.repositoryTopics.edges.map(
      (topic) => topic.node.topic.name
    );
    return {
      name: repo.node.name,
      topics: topics,
    };
  });
}

// This function needs a better name
// Get all the repo names by topic in the specified org is the goal
// Since there is a limit to 100 repositories, pagination must be used
// First, get the total count
// Get the first (up to) 100 repos
// If there are more add them in the while loop
// Reshape the repository objects because the values needed are deeply nested
// Filter and return just the repo name/URL
export default async function getReposByTopic(
  org,
  topic,
  isTemplate = true,
  isPrivate = true,
  includeWIP = false,
  limit = 100,
  isArchived = false
) {
  const totalCount = await getTotalNumberOfRepos(org);
  const repos = await getFirstHundredRepos(org, limit);
  let nextPage = repos.hasNextPage;
  let allRepos = [...repos.repositories];
  let cursor = repos.endCursor;
  const totalPages = Math.floor(totalCount / limit);
  let page = 1;
  while (nextPage && page <= totalPages) {
    inform(`Gathering repositories. ${page} of ${totalPages}. Please wait...`);
    const nextRepos = await getNextRepos(org, limit, cursor);
    allRepos = [...allRepos, ...nextRepos.repositories];

    nextPage = nextRepos.hasNextPage;
    cursor = nextRepos.endCursor;
    page++;
  }

  console.log("********");
  console.log(allRepos);
  // Labs, Projects and Assessments will be templates
  // Guides, and content repositories will NOT be templates
  allRepos = isTemplate
    ? allRepos.filter(({ node }) => node.isTemplate)
    : allRepos;

  // Labs, Projects and Assessments will be private
  // Guides and content repositories will NOT be private
  allRepos = isPrivate
    ? allRepos.filter(({ node }) => node.isPrivate)
    : allRepos;

  // remove archived repos from the list
  allRepos = allRepos.filter(({ node }) => !node.isArchived);
  // Reshape the data to not be so nested and only return the name
  // Filter by chosen topic
  // By default, do not include any repos marked as WIP
  // QUESTION: The optional chaining operator (?.) is neat but a bit dicey to use. Is it necessary here?
  // Yes, if a repository does not have topics, then the value is null, rather than empty array which will break
  // the code without adding more logic

  const reposReshaped = await reshapeRepoObjects(allRepos);

  return reposReshaped
    .filter((repo) => {
      return includeWIP
        ? repo.topics?.includes(topic)
        : repo.topics?.includes(topic) && !repo.topics?.includes("wip");
    })
    .map((repo) => repo.name);
}
