// Confirm correct set up and correct credentials
// Success should look like
// Hello, <GitHub username>
// Utilize GitHub's API through Octokit
import { Octokit } from "octokit";
// Get environmental variables
import * as dotenv from "dotenv";
// Configure environmental variables
dotenv.config();

// Configure Octokit, authorize user through PAT (personal access token)
// Help setting up PAT for Octokit https://docs.github.com/en/rest/quickstart?tool=javascript
const octokit = new Octokit({ auth: `${process.env.GITHUB_PAT}` });

// Get current logged in username to confirm correct user is set up
async function getAuth() {
  const {
    data: { login },
  } = await octokit.rest.users.getAuthenticated();

  return login;
}

// Confirm successful login, so that more actions can be performed
export default async function loginCheck() {
  return await getAuth()
    .then(
      (resolve) => {
        return resolve;
      },
      (reject) => {
        console.error(
          "Bad credentials. Confirm .env file is set up correctly."
        );
        return false;
      }
    )
    .catch((error) => {
      console.error(error);
      return error;
    });
}
