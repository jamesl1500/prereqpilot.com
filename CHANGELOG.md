# Changelog

## Unreleased

### Added
- Roadmap builder, application tracker, science GPA, deadlines and CSV export
- Free tools, pathway pages, guides and FAQ; import of courses entered before signup
- Web manifest, `llms.txt`, structured data and an SEO audit (`docs/SEO_AUDIT.md`)

### Changed
- AI features use Claude instead of OpenAI (`ANTHROPIC_API_KEY` replaces `OPENAI_API_KEY`)
- Redesigned public and signed-in pages with shared design tokens
- Dependencies updated; `middleware.ts` replaced by `proxy.ts`
- Transcript import keeps every attempt, including failed ones; uploads limited to 4 MB

### Fixed
- Text rendering in Times New Roman
- Public pages and crawler files redirecting to login
- Empty or missing institution program pages and plan program list
- Broken links from the transcript, program browser and institution pages

### Removed
- A leftover debug route
- Invented testimonial and usage statistics

## 0.1.0

Starting version.
