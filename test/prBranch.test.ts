import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitByBranch } from '../src/review/prBranch';
import type { PullRequestSummary } from '../src/review/provider';

const pr = (number: number, headRef: string, fromFork = false): PullRequestSummary => ({
  number,
  title: `Change ${number}`,
  author: 'octocat',
  state: 'open',
  url: `https://github.com/o/r/pull/${number}`,
  updatedAt: '2026-07-01T00:00:00Z',
  isDraft: false,
  headRef,
  fromFork,
});

const split = (prs: PullRequestSummary[], branch: string | null) => {
  const { forBranch, others } = splitByBranch(prs, branch);
  return { forBranch: forBranch.map((p) => p.number), others: others.map((p) => p.number) };
};

test("the checked-out branch's pull request is set apart, and the rest keep their order", () => {
  // The list arrives most recently updated first, so the branch's own request can sit anywhere in it.
  const list = [pr(30, 'other-work'), pr(20, 'more-work'), pr(10, 'my-feature')];
  assert.deepEqual(split(list, 'my-feature'), { forBranch: [10], others: [30, 20] });
});

test("a fork's branch of the same name is not the checked-out branch", () => {
  const list = [pr(3, 'main', true), pr(2, 'feature'), pr(1, 'main')];
  assert.deepEqual(split(list, 'main'), { forBranch: [1], others: [3, 2] });
});

test('every pull request opened from the branch is set apart, in the order they arrived', () => {
  // One branch proposed into two bases.
  const list = [pr(9, 'other-work'), pr(8, 'my-feature'), pr(7, 'more-work'), pr(6, 'my-feature')];
  assert.deepEqual(split(list, 'my-feature'), { forBranch: [8, 6], others: [9, 7] });
});

test('a branch name matches whole, not as a prefix of a longer one', () => {
  const list = [pr(2, 'feature-two'), pr(1, 'feature')];
  assert.deepEqual(split(list, 'feature'), { forBranch: [1], others: [2] });
});

test('a detached HEAD, or a branch with no pull request, sets nothing apart', () => {
  const list = [pr(3, 'other-work'), pr(2, 'more-work'), pr(1, 'my-feature')];
  assert.deepEqual(split(list, null), { forBranch: [], others: [3, 2, 1] });
  assert.deepEqual(split(list, 'unpushed'), { forBranch: [], others: [3, 2, 1] });
});
