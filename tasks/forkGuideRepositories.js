import getReposByTopic from "../api/getReposByTopic.js";
import forkRepoToNewClass from "../api/forkRepository.js";
import { askProceed, confirmForkDotGithub, selectRepos } from "../ui/cli.js";
////////////////////////////////////////
// Distinguish what console.logs should appear on command line
const inform = console.log;
////////////////////////////////////////

export default async function forkGuideRepositories(
  baseOrgURL,
  selectedClassOrg,
  templateName
) {
  const guideRepos = await getReposByTopic(baseOrgURL, "guide", false);

  // New API request - needs template owner, template repo, template name
  if (!guideRepos.length === 0) {
    inform("No repositories found. Please check configurations");
    return;
  } else {
    inform(`${guideRepos.length} found`);
  }

  // let user choose from the list, checkbox
  const selectedRepos = await selectRepos(guideRepos);

  // Proceed, prior to any POST or PUT action ask to proceed
  const proceedFork = await askProceed();
  if (!proceedFork) {
    inform("Ok, no fork will be created at this time");
  } else {
    for (let repoName of selectedRepos) {
      await forkRepoToNewClass(baseOrgURL, selectedClassOrg.url, repoName);
    }
  }
}
