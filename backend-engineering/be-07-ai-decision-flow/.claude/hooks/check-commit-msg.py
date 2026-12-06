#!/usr/bin/env python3
"""PreToolUse hook: block `git commit` whose subject breaks Conventional Commits."""
import json, re, sys

cmd = json.load(sys.stdin).get("tool_input", {}).get("command", "")
if not re.search(r"\bgit\s+(?:-\S+\s+)*commit\b", cmd) or re.search(r"--amend\s*(--no-edit)?\s*$|--no-edit|-C\s|--reuse-message", cmd):
    sys.exit(0)

# First -m argument: heredoc ($(cat <<'EOF' ...)) or a quoted string.
m = re.search(r"-m\s+\"?\$\(cat\s+<<-?\s*'?(\w+)'?\s*\n(.*?)\n", cmd, re.S) \
    or re.search(r"""-m\s+(["'])(.*?)\1""", cmd, re.S) \
    or re.search(r"--message[= ](['\"])(.*?)\1", cmd, re.S)
if not m:
    sys.exit(0)  # editor/file-based message: nothing to check here
subject = m.group(m.lastindex).strip().splitlines()[0]

PATTERN = r"^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._-]+\))?!?: \S.*[^.]$"
if re.match(PATTERN, subject) and len(subject) <= 72:
    sys.exit(0)

print(
    f"Blocked: commit subject {subject!r} violates the commit guideline in AGENTS.md.\n"
    "Use `<type>(<scope>)?: <subject>`; type in feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert; "
    "imperative, no trailing period, <=72 chars. Example: feat(flow): add decision edge labels",
    file=sys.stderr,
)
sys.exit(2)
