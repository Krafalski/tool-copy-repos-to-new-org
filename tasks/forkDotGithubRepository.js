import getDotGitHubRepo from "../api/getDotGitHubRepo.js";
import forkDotGitHubToNewClass from "../api/forkDotGitHubRepo.js";
import { askProceed, confirmForkDotGithub } from "../ui/cli.js";
////////////////////////////////////////
// Distinguish what console.logs should appear on command line
const inform = console.log;
////////////////////////////////////////

//github.com/pursuit-curriculum/template-.github

export default async function forkDotGithubRepository(
  baseOrgURL,
  selectedClassOrg,
  templateName
) {
  const classURL = selectedClassOrg.url;
  const dotGitHubRepo = await getDotGitHubRepo(baseOrgURL, templateName);
  // New API request - needs template owner, template repo, template name
  if (!dotGitHubRepo.repository.name) {
    inform("No repository found. Please check configurations");
    return;
  } else {
    inform(`${dotGitHubRepo.repository.name} found`);
  }
  // Proceed, prior to any POST or PUT action ask to proceed
  const proceedFork = await askProceed();
  if (!proceedFork) {
    inform("Ok, no fork will be created at this time");
  } else {
    await forkDotGitHubToNewClass(
      baseOrgURL,
      selectedClassOrg,
      templateName,
      ".github"
    );
  }
}
