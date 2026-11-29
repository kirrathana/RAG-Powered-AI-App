export interface PresetSnippet {
  id: string;
  name: string;
  language: string;
  description: string;
  badge: "Clean Code" | "Security" | "Performance" | "Bugs" | "Memory";
  code: string;
}

export const CODE_PRESETS: PresetSnippet[] = [
  {
    id: "python-clean-even",
    name: "1. Clean Python: Even/Odd Check",
    language: "python",
    description: "Mathematically sound, constant-time pure function with zero bugs. Tests strict clean-code detection (0 issues).",
    badge: "Clean Code",
    code: `def is_even(n: int) -> bool:
    """
    Determine whether a given integer is even.
    Returns True if n is divisible by 2, False otherwise.
    """
    return n % 2 == 0
`,
  },
  {
    id: "python-sql-injection",
    name: "2. Python: SQL Injection (CWE-89)",
    language: "python",
    description: "Contains raw SQL string interpolation, insecure MD5 hashing, and unhandled file open.",
    badge: "Security",
    code: `import sqlite3
import hashlib

def authenticate_user(username, raw_password):
    # CRITICAL: Vulnerable to SQL Injection (CWE-89)
    conn = sqlite3.connect("database.db")
    cursor = conn.cursor()
    
    query = f"SELECT id, password_hash, role FROM users WHERE username = '{username}'"
    cursor.execute(query)
    user = cursor.fetchone()
    
    # Insecure MD5 hashing without salt & timing-vulnerable comparison
    hashed_input = hashlib.md5(raw_password.encode()).hexdigest()
    
    if user and user[1] == hashed_input:
        log_login_event(username, "SUCCESS")
        return {"id": user[0], "role": user[2]}
    else:
        log_login_event(username, "FAILED")
        return None

def log_login_event(username, status):
    # Potential file handle leak: missing context manager 'with'
    f = open("audit.log", "a")
    f.write(f"User: {username} - Status: {status}\\n")
`,
  },
  {
    id: "js-prototype-pollution",
    name: "3. JavaScript: Prototype Pollution (CWE-1321)",
    language: "javascript",
    description: "Unchecked recursive object merging vulnerable to Object.prototype manipulation.",
    badge: "Security",
    code: `// Vulnerable merge function prone to Prototype Pollution (CWE-1321)
function merge(target, source) {
  for (let key in source) {
    if (typeof source[key] === 'object' && source[key] !== null) {
      if (!target[key]) target[key] = {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

const userProfile = { name: "Alice" };
const untrustedPayload = JSON.parse('{"__proto__": {"isAdmin": true}}');
merge(userProfile, untrustedPayload);
`,
  },
  {
    id: "cpp-buffer-overflow",
    name: "4. C++: Buffer Overflow (CWE-120)",
    language: "cpp",
    description: "Raw pointer mismanagement, unbounded strcpy into fixed stack buffer, and dangling pointer.",
    badge: "Memory",
    code: `#include <iostream>
#include <cstring>

class PacketProcessor {
private:
    char* buffer;
    size_t capacity;

public:
    PacketProcessor(size_t size) : capacity(size) {
        buffer = new char[size];
    }

    void processPayload(const char* rawData) {
        // CRITICAL: Unbounded string copy -> Buffer Overflow (CWE-120)
        strcpy(buffer, rawData);
        std::cout << "Processing: " << buffer << std::endl;
    }

    char* getDanglingRef() {
        char tempMsg[64] = "Temporary Packet Header";
        // CRITICAL BUG: Returning pointer to stack-allocated local array
        return tempMsg;
    }
};

int main() {
    PacketProcessor* proc = new PacketProcessor(32);
    proc->processPayload("A long string that overflows thirty-two bytes buffer immediately!");
    return 0;
}
`,
  },
  {
    id: "react-useeffect-leak",
    name: "5. React: useEffect Memory Leak",
    language: "typescript",
    description: "Missing cleanup function for window resize listener in React component lifecycle.",
    badge: "Bugs",
    code: `import React, { useState, useEffect } from "react";

export const WindowWidthTracker: React.FC = () => {
  const [windowWidth, setWindowWidth] = useState<number>(window.innerWidth);

  // BUG: Memory Leak - event listener is never cleaned up when component unmounts
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
  }, []);

  return (
    <div>
      <p>Current Window Width: {windowWidth}px</p>
    </div>
  );
};
`,
  },
  {
    id: "python-quadratic-loops",
    name: "6. Python: O(N²) Quadratic Loops",
    language: "python",
    description: "Nested loop duplicate search running in quadratic O(N*M) time instead of linear O(N+M).",
    badge: "Performance",
    code: `def find_duplicates(list1, list2):
    """
    Find duplicate elements between two collections.
    PERFORMANCE BOTTLENECK: O(N * M) quadratic comparison loop.
    """
    duplicates = []
    for item1 in list1:
        for item2 in list2:
            if item1 == item2:
                duplicates.append(item1)
    return duplicates
`,
  },
  {
    id: "sql-clean-query",
    name: "7. Clean SQL: Filtered Query",
    language: "sql",
    description: "Standard declarative SQL query with explicit column projections, WHERE filtering, and LIMIT.",
    badge: "Clean Code",
    code: `SELECT 
    id, 
    username, 
    email, 
    created_at 
FROM users 
WHERE status = 'active' 
ORDER BY created_at DESC 
LIMIT 50;
`,
  },
];
