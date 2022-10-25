// Fork content from Pursuit curriculum to new classroom org via yml file

import {
  askProceed,
  confirmLogin,
  selectOrg,
  selectUnit,
  selectRepos,
} from "./ui/cli.js";
import copyReposToNewClass from "./api/copyReposToNewOrg.js";
import getReposByTopic from "./api/getReposByTopic.js";
import loginCheck from "./api/loginCheck.js";

import { loadYMLasJSON, resourceMatching } from "./helpers/helpers.js";
const githubDetails = await loadYMLasJSON("githubDetails");

async function walkthrough() {
  // Pursuit Curriculum is set as the repo to copy FROM
  const templateOwner = githubDetails.baseOrgURL;
  // Get started
  console.log("Welcome! You can use <control> + c to cancel at any time");

  // Check for correct login
  const isUserLoggedIn = await loginCheck();
  // Octokit does auth/permissions under the hood
  // The correct user and credentials must be set before proceeding
  if (!isUserLoggedIn) {
    console.log("Bye");
    // return is the express ticket out of the walkthrough function
    return;
  }

  console.log(`You're logged in as:`, isUserLoggedIn);
  // functions starting with confirm utilize inquirer
  const correctUserName = await confirmLogin(isUserLoggedIn);

  // See githubDetails.yml file for settings
  if (!correctUserName) {
    console.log("Bye");
    return;
  }

  // Continue by selecting the org to SEND copies
  console.log(`You will be copying from ${templateOwner}`);
  // functions starting with select utilize inquirer
  const selectedOrg = await selectOrg();
  const className = selectedOrg;
  if (!selectedOrg) {
    console.log("Bye");
    return;
  }

  // Now, select the unit
  const selectedUnitName = await selectUnit();
  // Give user an exit if they can't select a unit
  if (!selectedUnitName) {
    console.log("Bye");
    return;
  }
  // Get the list of available repositories for the unit
  const repoList = await getReposByTopic(templateOwner, selectedUnitName);
  // Sanity check, allow user to gut check that approximate correct number of repos is available
  console.log(`${repoList.length} repositories found for ${selectedUnitName}`);

  // Validate repo name list against yaml file from Canvas/one source of truth
  const canvasAssignments = await loadYMLasJSON(selectedUnitName);
  // Give user opportunity to review
  const matchedResources = resourceMatching(canvasAssignments, repoList);
  console.log(`The following repositories have a match on Canvas`);
  console.log(matchedResources.matches);
  console.log(`The following resources only exist on Canvas`);
  console.log(matchedResources.doesNotExistGitHub);
  console.log(`The following resources only exist on GitHub`);
  console.log(matchedResources.doesNotExistCanvas);

  const proceed = await askProceed();
  if (!proceed) {
    console.log("Bye");
    return;
  }

  // Now the user can select the repos they would like to copy over
  const selectedRepos = await selectRepos(repoList);
  console.log(`${selectedRepos.length} selected`);
  console.log(selectedRepos);

  // Confirm again
  console.log("The next step will be to copy the repositories");
  const proceedAgain = await askProceed();
  if (!proceedAgain) {
    console.log("Bye");
    return;
  }

  // grand finale - actually copy stuff over
  let success = await copyReposToNewClass(
    templateOwner,
    className,
    selectedRepos,
    selectedUnitName
  );

  console.log("You copied the following repositories", success.repos);
  if (!success.status) {
    console.log(
      "Sorry, something did not go as planned. Please recheck all the details and try again"
    );
  } else {
    console.log(`💫 You are done with the templates.💫`);
  }
  console.log(`🧵 Don't forget to fork the content repository `);
}

walkthrough();
