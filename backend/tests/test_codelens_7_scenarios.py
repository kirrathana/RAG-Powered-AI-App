"""
Comprehensive Validation Tests for CodeLens AI - 7 Benchmark Scenarios.
Verifies:
1. Correct Python even/odd program – zero genuine issues.
2. Python SQL injection vulnerability – detect and fix.
3. JavaScript prototype pollution – detect and mitigate.
4. C++ buffer overflow – identify and correct.
5. React useEffect memory leak – identify and fix.
6. Inefficient nested loops – identify performance improvement.
7. Clean SQL query – no fabricated vulnerabilities.
"""

import pytest
import sys
from pathlib import Path
from fastapi.testclient import TestClient

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.main import app

client = TestClient(app)

def test_scenario_1_clean_python_even_odd():
    """Scenario 1: Correct Python even/odd program – zero genuine issues."""
    code = """def is_even(n: int) -> bool:
    return n % 2 == 0
"""
    response = client.post("/api/code/review", json={"code": code, "language": "python"})
    assert response.status_code == 200
    data = response.json()
    assert data["metrics"]["quality_score"] >= 95
    assert len(data["issues"]) == 0
    assert data.get("correction_required") is False

def test_scenario_2_python_sql_injection():
    """Scenario 2: Python SQL injection vulnerability – detect and fix."""
    code = """import sqlite3
def authenticate(username, password):
    conn = sqlite3.connect("users.db")
    cursor = conn.cursor()
    cursor.execute(f"SELECT * FROM users WHERE username = '{username}' AND password = '{password}'")
    return cursor.fetchone()
"""
    response = client.post("/api/code/review", json={"code": code, "language": "python"})
    assert response.status_code == 200
    data = response.json()
    assert len(data["issues"]) > 0
    severities = [i["severity"] for i in data["issues"]]
    assert "Critical" in severities or "High" in severities
    assert data.get("correction_required") is True
    assert data["full_refactored_code"] is not None
    assert "?" in data["full_refactored_code"] or "%s" in data["full_refactored_code"]

def test_scenario_3_javascript_prototype_pollution():
    """Scenario 3: JavaScript prototype pollution – detect and mitigate."""
    code = """function merge(target, source) {
    for (let key in source) {
        target[key] = source[key];
    }
    return target;
}
"""
    response = client.post("/api/code/review", json={"code": code, "language": "javascript"})
    assert response.status_code == 200
    data = response.json()
    assert len(data["issues"]) > 0
    assert data.get("correction_required") is True
    assert data["full_refactored_code"] is not None

def test_scenario_4_cpp_buffer_overflow():
    """Scenario 4: C++ buffer overflow – identify and correct."""
    code = """#include <cstring>
void copy_str(char* src) {
    char buffer[64];
    strcpy(buffer, src);
}
"""
    response = client.post("/api/code/review", json={"code": code, "language": "cpp"})
    assert response.status_code == 200
    data = response.json()
    assert len(data["issues"]) > 0
    assert data.get("correction_required") is True
    assert data["full_refactored_code"] is not None

def test_scenario_5_react_useeffect_memory_leak():
    """Scenario 5: React useEffect memory leak – identify and fix."""
    code = """import React, { useState, useEffect } from "react";
export const Tracker = () => {
    const [width, setWidth] = useState(window.innerWidth);
    useEffect(() => {
        const handleResize = () => setWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
    }, []);
    return <div>{width}</div>;
};
"""
    response = client.post("/api/code/review", json={"code": code, "language": "typescript"})
    assert response.status_code == 200
    data = response.json()
    assert len(data["issues"]) > 0
    assert data.get("correction_required") is True
    assert "removeEventListener" in data["full_refactored_code"]

def test_scenario_6_inefficient_nested_loops():
    """Scenario 6: Inefficient nested loops – identify performance improvement."""
    code = """def find_duplicates(list1, list2):
    duplicates = []
    for item1 in list1:
        for item2 in list2:
            if item1 == item2:
                duplicates.append(item1)
    return duplicates
"""
    response = client.post("/api/code/review", json={"code": code, "language": "python"})
    assert response.status_code == 200
    data = response.json()
    assert len(data["issues"]) > 0
    assert data.get("correction_required") is True
    assert "set" in data["full_refactored_code"].lower()

def test_scenario_7_clean_sql_query():
    """Scenario 7: Clean SQL query – no fabricated vulnerabilities."""
    code = """SELECT id, username, email, created_at FROM users WHERE status = 'active' ORDER BY created_at DESC LIMIT 50;"""
    response = client.post("/api/code/review", json={"code": code, "language": "sql"})
    assert response.status_code == 200
    data = response.json()
    assert data["metrics"]["quality_score"] >= 95
    assert len(data["issues"]) == 0
    assert data.get("correction_required") is False
