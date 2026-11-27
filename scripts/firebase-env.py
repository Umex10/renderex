"""Builds the Firebase environment variables for Vercel from your two Firebase downloads.

Usage: python3 scripts/firebase-env.py path/to/serviceAccountKey.json
Then paste the web app's firebaseConfig block and press Enter on an empty line.
The result is written to ~/renderex-firebase.env. Delete that file after importing it.
"""
import json, os, re, sys

if len(sys.argv) != 2:
    sys.exit(__doc__)
with open(os.path.expanduser(sys.argv[1])) as f:
    account = json.load(f)

print("Paste the firebaseConfig block, then press Enter on an empty line:")
lines = []
while True:
    try:
        line = input()
    except EOFError:
        break
    if not line.strip() and any("appId" in l for l in lines):
        break
    lines.append(line)
block = "\n".join(lines)

def value(name):
    match = re.search(name + r'["\']?\s*:\s*["\']([^"\']+)["\']', block)
    if not match:
        sys.exit(f"'{name}' is missing in the pasted block, nothing was written.")
    return match.group(1)

env = {
    "NEXT_PUBLIC_FIREBASE_API_KEY": value("apiKey"),
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN": value("authDomain"),
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID": value("projectId"),
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET": value("storageBucket"),
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID": value("messagingSenderId"),
    "NEXT_PUBLIC_FIREBASE_APP_ID": value("appId"),
    "FIREBASE_PROJECT_ID": account["project_id"],
    "FIREBASE_CLIENT_EMAIL": account["client_email"],
    "FIREBASE_PRIVATE_KEY": account["private_key"].replace("\n", "\\n"),
}
if env["NEXT_PUBLIC_FIREBASE_PROJECT_ID"] != env["FIREBASE_PROJECT_ID"]:
    sys.exit("The service account and the web config belong to different projects.")

target = os.path.expanduser("~/renderex-firebase.env")
fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as out:
    out.writelines(f'{key}="{val}"\n' for key, val in env.items())
print(f"Wrote {len(env)} variables to {target}")
