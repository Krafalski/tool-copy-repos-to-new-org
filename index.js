////////////////////////////////////////
// Hard-coded values
////////////////////////////////////////
// Where repositories will be copied from:
const enterprise = "pursuit";
const baseOrgURL = "pursuit-curriculum";
const baseOrgName = "Pursuit Curriculum";
// The names must match the repository topics set in aformentioned GitHub repositories exactly
const units = [
  "fundamentals",
  "front-end-web-development",
  "react",
  "full-stack-web-development",
  "dsa",
  "capstone",
];
////////////////////////////////////////
// End Hard-coded values
////////////////////////////////////////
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
import getOrgNames from "./api/getOrgs.js";

import { loadYMLasJSON, resourceMatching } from "./helpers/helpers.js";

async function walkthrough() {
  // Pursuit Curriculum is set as the repo to copy FROM
  // This variable is created to help make code more readable
  const templateOwner = baseOrgURL;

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

  if (!correctUserName) {
    console.log("Bye");
    return;
  }

  // Continue by selecting the org to SEND copies
  console.log(`You will be copying from ${templateOwner}`);
  // functions starting with select utilize inquirer
  let orgs = await getOrgNames(enterprise);
  const selectedOrg = await selectOrg(baseOrgName, orgs);
  const className = selectedOrg;
  if (!selectedOrg) {
    console.log("Bye");
    return;
  }

  // Now, select the unit
  const selectedUnitName = await selectUnit(units);
  // Give user an exit if they can't select a unit
  if (!selectedUnitName) {
    console.log("Bye");
    return;
  }
  // Get the list of available repositories for the unit
  const repoList = await getReposByTopic(templateOwner, selectedUnitName);
  // Sanity check, allow user to gut check that approximate correct number of repos is available
  console.log(`${repoList.length} repositories found for ${selectedUnitName}`);
  if (repoList.length === 0) {
    console.log("There was a problem retrieving the repositories");
    return;
  }

  // Validate repo name list against yaml file from Canvas/one source of truth
  const canvasAssignments = await loadYMLasJSON(selectedUnitName);
  if (canvasAssignments.length === 0) {
    console.log("No assignments found. Check configurations");
    return;
  }
  // Give user opportunity to review
  // canvasAssignments is an array of objects coming from the yml file
  const matchedResources = resourceMatching(canvasAssignments, repoList);
  console.log(
    "Use the following information to make sure the correct things exist and are named properly to ensure correct links and resources are copied"
  );
  console.log(
    `The following repositories have a matching assignment on Canvas. (YAY)`
  );
  console.log(matchedResources.matches);
  console.log(
    `The following Canvas assignemts from the yml file have an activity type of repository, but do not have a matching repository (Maybe,Uh-oh)`
  );
  console.log(matchedResources.doesNotExistGitHub);
  console.log(`The following resources only exist on GitHub (Might be OK)`);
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
