"""
Automated Test for CodeLens AI Code Reviewer Integration (AI-4 Feature).
Verifies:
1. Language validation & code length boundary checks.
2. Code review generation and markdown parsing into structured metrics, issues, and scores.
3. FastAPI endpoint `/api/code/review`.
"""

import pytest
import sys
from pathlib import Path
from fastapi.testclient import TestClient

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.main import app
from app.api.review import parse_review_markdown, generate_mock_review

client = TestClient(app)

def test_codelens_parser():
    sample_md = """# CodeLens AI Review Report

## Overall Assessment
- **Quality Score:** 55/100
- **Rating:** Fair / Needs Attention
- **Summary:** The code contains an SQL injection vulnerability.

## Detected Issues & Recommendations

### [Severity: Critical] CWE-89: SQL Injection Vulnerability
- **Category:** Security
- **Location:** Line 12
- **Explanation:** User input is formatted directly into SQL query.
- **Recommendation:** Use parameterized query.
- **Correction Snippet:**
```python
cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
```

## Security & Vulnerability Analysis
- Identified raw string interpolation in database driver.

## Performance & Algorithmic Complexity
- **Time Complexity:** O(1)
- **Space Complexity:** O(1)
- **Optimization Opportunities:** None.

## Full Refactored & Production-Ready Code
```python
def get_user(user_id):
    pass
```"""
    parsed = parse_review_markdown(sample_md, "python")
    assert parsed["metrics"].quality_score == 55
    assert parsed["metrics"].critical_count == 1
    assert len(parsed["issues"]) == 1
    assert parsed["issues"][0].severity == "Critical"
    assert parsed["issues"][0].category == "security"
    assert "Line 12" in parsed["issues"][0].line_number
    assert "cursor.execute" in parsed["issues"][0].corrected_snippet

def test_api_code_review_endpoint():
    payload = {
        "code": "def authenticate(user, password):\n    query = f\"SELECT * FROM users WHERE username='{user}'\"\n    return query",
        "language": "python",
        "focus_area": "security"
    }
    response = client.post("/api/code/review", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["language"] == "python"
    assert "metrics" in data
    assert "quality_score" in data["metrics"]
    assert len(data["issues"]) > 0
    assert "raw_markdown" in data

def test_api_code_review_validation_error():
    # Test code too short (< 5 chars)
    payload = {
        "code": "hi",
        "language": "python"
    }
    response = client.post("/api/code/review", json=payload)
    assert response.status_code == 422 or response.status_code == 400

    # Test unsupported language
    payload2 = {
        "code": "print('hello world')",
        "language": "unsupported_lang_xyz"
    }
    response2 = client.post("/api/code/review", json=payload2)
    assert response2.status_code == 400
