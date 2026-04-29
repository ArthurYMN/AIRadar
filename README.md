# AIRadar

AIRadar is a Next.js dashboard for tracking AI industry news, model rankings, agent/coding tools, and open-source AI projects.

## Features

- AI news timeline from Google News RSS
- Model board with benchmark and usage signals
- Agent, coding tool, and skill resource sections
- GitHub trending and repository search for AI projects
- Hourly data revalidation in Next.js

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Cheerio
- RSS Parser
- Lucide React

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run the production server:

```bash
npm start
```

## Notes

The dashboard fetches public web sources at runtime, including Google News RSS, GitHub Trending, and GitHub repository search.
