import json
import os
import urllib.error
import urllib.request
from pathlib import Path

url = os.environ.get("EVAL_URL", "http://127.0.0.1:8001/classify")
cases = Path(__file__).resolve().parents[2] / "evals" / "cases.json"
KEY_FIELD = "status"  # the decision the job card exists to make


def classify(payload: dict) -> tuple[int, dict]:
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=150) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as exc:
        try:
            return exc.code, json.load(exc)
        except (ValueError, UnicodeDecodeError):
            return exc.code, {"detail": str(exc.reason)}


def main() -> None:
    results = []
    for case in json.loads(cases.read_text(encoding="utf-8")):
        code, actual = classify(case["input"])
        expected = case["expected"]
        exact = code == 200 and actual == expected
        key_ok = code == 200 and actual.get(KEY_FIELD) == expected.get(KEY_FIELD)
        results.append((case["id"], exact, key_ok, expected, actual, code))

    total = len(results)
    exact = sum(r[1] for r in results)
    key_hits = sum(r[2] for r in results)
    print(f"{total} cases | {exact} exact matches | {KEY_FIELD}: {key_hits}/{total} ({key_hits / total:.0%})")

    failed = [r for r in results if not r[1]]
    if failed:
        print(f"\n{len(failed)} failed:")
        for case_id, _, _, expected, actual, code in failed:
            print(f"- {case_id} (HTTP {code}): expected {json.dumps(expected)}, got {json.dumps(actual)}")


if __name__ == "__main__":
    main()
