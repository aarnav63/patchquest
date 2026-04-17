# PatchQuest -
An intentionally vulnerable web app showcasing the OWASP Top 10 2025 Vulnerabilties

# How it works:
Each commit introduces a vulnerability - and the following commit shows how to fix that particular vulnerability


# The setup: 
A project management backend including team creation with an owner, and projects creation.


The client side will be added in the future for easy demonstration.


## Commit 1: BAC Vulnerability: 3bfac0d

Vulnerabilities:

1. IDOR on Team Membership:
    An attacker can send a POST request to /teams/{teamId}/add-member with any teamId and any userId.
    They can add themselves or any user to any team, even if they are not the owner or a member.
    Example: Add themselves to a private team or add someone to a team without consent.
    Broken Access Control on Team Modification

2. Any authenticated user can modify any team’s membership.
    There are no checks to ensure only the team owner or authorized members can add users.
    Example: Remove or add users to teams they do not control (if such endpoints exist).
    IDOR and Broken Access Control on Project Access

3. Any authenticated user can access any project by guessing or enumerating projectId values.

    The GET /teams/{teamId}/projects/{projectId} endpoint does not check if the user is a member of the team or has rights to the project.
    Example: View confidential project details of other teams.
    IDOR and Broken Access Control on Project Creation

Any authenticated user can create a project in any team by specifying any teamId in the POST /teams/{teamId}/projects endpoint.
Example: Create spam or malicious projects in teams they do not belong to.


## Fixed BAC and IDOR : 

1. IDOR on Team Membership: 
Added team ownership check
Validated teamId and userId
Verified that the user being added actually exists:

if (team.owner.toString() !== req.user.id) {
  return res.status(403).json({ message: "Not authorized" });
}


2. Fix: Broken Access Control on Team Modification
Fix Implemented:
Added strict authorization check based on ownership
Only the team owner is allowed to modify membership


3. Fix: IDOR and Broken Access Control on Project Access
Validated teamId and projectId
Verified that the team exists
Ensured the requesting user is:
either the team owner
or a member of the team
Ensured the project belongs to the specified team


4. Fix: IDOR and Broken Access Control on Project Creation:
Validated teamId
Verified that the team exists
Restricted project creation to team owner only

Tested everything using Postman: used different jwt headers(non owner) and successfully got the not authorized message


## 2: Security Misconfig: 3bfac0d(this same commit is vulnerable):

Vulnerabilities: 

1. Error leakage:
    res.status(500).json({ message: err.message });

    this line exposes internal errors (DB)
    can help the attacker understand the structure of the backend


2. Missing security Headers: 

    vulnerable to clickjacking, XSS

3. Hardcoded JWT Secret

    anyone with the secret code can forge auth tokens (jwt)


## Fixing Security Misconfig: ( 0c5ed7d)

1. Implementing a generic error response code like:

// Global error handler to prevent error leakage
app.use((err, req, res, next) => {
  // Log the real error details to the server console
  console.error(err);
  // Send only a generic error message to the client
  res.status(500).json({ message: "Internal server error" });
});

2. Fixing the headers using helmet :
npm install helmet

import helmet from "helmet";

app.use(helmet());

3. using a .env for storing the jwt secret token


## 3. Cryptographic Failure: (32ec8aa)

1. Replaced the Bcrypt hashing by MD5(old practice, although some legacy systems still use it)  

Registered a new user with this : user D
and a vulnerable password: password123

Now imagine a scenario whrere the attacker gets a hold of the password hash

--> hash: 482c811da5d5b4bc6d497ffa98491e38

easily cracked through any tool


## fixing Cryptographic Failure:

1. Switching to bcrypt, which is more computer intensive and harder to crack, and also inlcuding salting, which further reduces the probability of the password getting compromised during brute forces.

## 4. Software Supply Chain Failure:(868e2b2)

1. Taking inspiration from the recent axios compromise, i made a custom package named axios-fake, which upon installation steals your env file and sends it to the attacker.

## Fixing Supply Chain Failure: (8118917)

1. **Disable Automatic Scripts (`ignore-scripts`)**: We configure `npm` to never automatically run background scripts (`preinstall`, `postinstall`) embedded in third-party packages. By adding `.npmrc` with `ignore-scripts=true`, we neutralize the malicious payload execution entirely.
2. **Active Monitoring & Whitelisting (`@lavamoat/allow-scripts`)**: Simply ignoring scripts can break legitimate packages. Instead, we can use an allow-list tool like LavaMoat. If a new, unapproved package tries to run a script, the installation instantly fails and throws a loud warning, making the developer immediately aware of the attempt.


The fix: 

I have implemented the .npmrc file with the ignore-scripts=true which prevents the auto execution of any scripts.

and then also installed lavamoat and configured it to allow scripts for only the packages that are required.

after running npx @lavamoat/allow-scripts, 
it crashed the execution and showed the following error:

npx @lavamoat/allow-scripts

@lavamoat/allow-scripts has detected dependencies without configuration. explicit configuration required.
run "allow-scripts auto" to automatically populate the configuration.    

packages missing configuration:
- axios-fake [2 location(s)]

The .npmrc prevented the malicious steal.js payload from executing.
& 
The allow-scripts tool actively detected the attacker package trying to do unauthorized actions and alerted the team!
 
 now we can uninstall the following package: npm uninstall axios-fake



## 🧪 Broken Access Control (BAC) Postman Testing Guide
If you want to test the vulnerable version of this application (before the authorization checks were implemented), you can use Postman to interact with the following endpoints. 
**Prerequisites:** 
You need two users registered and logged in to simulate the attack.
1. `User A` (The Victim) - Owner of `Team 1`.
2. `User B` (The Attacker) - An ordinary user with no connections to `Team 1`.
Grab the JWT tokens for both users to use as `Bearer Auth` in Postman.
### 1. The "Add Member" Vulnerability (Privilege Escalation)
In the vulnerable version, any authenticated user can add themselves to any team.
* **Endpoint:** `POST /api/teams/:teamId/add-member`
* **Auth:** Bearer Token -> Use `User B`'s token.
* **Params:** Replace `:teamId` with `User A`'s team ID.
* **Body (JSON):**
  ```json
  {
      "userId": "<User_B_ID>" 
  }

  and the similar vulnerabilties listed can also be tested using postman.
