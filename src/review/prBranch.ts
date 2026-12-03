// Which open pull requests belong to the branch checked out locally. Pure: no vscode, no network.
import type { PullRequestSummary } from './provider';

/** A pull request list divided by whether each one was opened from the checked-out branch. */
export interface BranchSplit {
  forBranch: PullRequestSummary[];
  others: PullRequestSummary[];
}

/**
 * Divide `prs` into the pull requests opened from `branch` of the repository itself and all the others. A
 * fork's branch of the same name is someone else's work, so it counts as other. One branch can have several
 * open at once, each into a different base, so `forBranch` can hold more than one. `branch` is null on a
 * detached HEAD, which belongs to no pull request. Each group keeps the order the list arrived in.
 */
export function splitByBranch(prs: readonly PullRequestSummary[], branch: string | null): BranchSplit {
  const isForBranch = (pr: PullRequestSummary): boolean => branch !== null && !pr.fromFork && pr.headRef === branch;
  return { forBranch: prs.filter(isForBranch), others: prs.filter((pr) => !isForBranch(pr)) };
}
