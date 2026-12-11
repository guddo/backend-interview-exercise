# Task 3: review a pull request

15 minutes. Read and comment. You can run anything you like.

A coding agent wrote the change on branch `agent/feature-bulk-approve` from this ticket:

> **Bulk approve.** Reviewers at large tenants spend hours approving items one at a time. Add an endpoint that approves several pending items in one request, or all of the tenant's pending items. Record each approval as a review, as the single-item endpoint does, and record that it came from a bulk action. Emit `item.approved` for each item.

CI is green.

```bash
git diff main...origin/agent/feature-bulk-approve
```

Review it as you would a colleague's pull request. For each comment, say whether it blocks the merge. Then tell us: would you merge it?
