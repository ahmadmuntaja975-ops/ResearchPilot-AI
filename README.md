# ResearchPilot AI

Browser-based research briefs by Ahmad Muntaja Zubair. Serve this folder with any static web host or run python3 -m http.server 8000. Run node test.cjs for deterministic checks.

English question → filtered keywords → parallel requests to selected indexes → personalized TextRank per document → title deduplication and diversity reranking → numbered excerpts with links. Sparse results trigger one shorter search for queries with four or more keywords. Print the report to PDF through the browser.

No API secrets or paid model needed. Live queries leave the browser for the selected public indexes. History is local to the browser. Results depend on third-party availability and abstract coverage. Opposing vocabulary is only a review hint. Neither semantic entailment nor fact verification is performed. Samples are manually curated paraphrases linked to the original papers.
