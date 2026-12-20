# ProofPetal · Certificate verification

[Live app](https://vamshi-proofpetal.vercel.app) · [M.R. Vamshi](https://github.com/rvmrv)

Issue a certificate from a file or sample text, check its fingerprint and revoke it.

## How it works

[Contract](projects/cert-check/CertCheck.sol) · [Tests](tests/contract.test.mjs) · [Interface](web/ui.mjs)

The build compiles Solidity 0.8.39 for Cancun. EthereumJS VM executes the bytecode in a fresh browser session. Ethers v6 encodes calls and decodes events and reverts. The activity panel reports execution gas, excluding network fees.

## Run locally

With Node 24, npm and Python 3 installed, run

    npm ci
    npm test
    python -m http.server 8080 --directory dist --bind 127.0.0.1

Open http://127.0.0.1:8080. Tests rebuild the client. Deploy dist as a static site with the supplied security headers.

## Scope

The local issuer is simulated. A matching digest alone cannot verify a real issuer. Roles are simulated, with no wallet or external network. State clears on reload. Use sample data only. Independent AI-assisted portfolio work without a third-party audit. Do not use for real funds or protected records.

## Practical walkthrough

Issue the sample, edit one letter and verify. Restore the original and revoke it. File contents stay on this device. Verification checks the exact bytes against the current local registry. It cannot establish a real issuer’s identity. Export the event log as JSON before resetting the session.

## Continuous checks

[Verification runs](https://github.com/rvmrv/vamshi-proofpetal/actions/workflows/verify.yml) test this repository on changes and check the public deployment daily.
